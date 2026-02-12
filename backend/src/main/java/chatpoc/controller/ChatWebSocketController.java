package chatpoc.controller;

import java.security.Principal;
import java.util.Map;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import chatpoc.dto.ConversationMessageResponse;
import chatpoc.dto.ConversationResponse;
import chatpoc.dto.SendMessageRequest;
import chatpoc.dto.WebSocketMessage;
import chatpoc.helper.InfoBuilder;
import chatpoc.model.Conversation;
import chatpoc.model.ConversationMessage;
import chatpoc.model.ConversationStatus;
import chatpoc.model.User;
import chatpoc.model.UserRole;
import chatpoc.services.ChatMessageService;
import chatpoc.services.ConversationService;
import chatpoc.services.UserService;

@Controller
public class ChatWebSocketController {

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Autowired
    private UserService userService;

    @Autowired
    private ConversationService conversationService;

    @Autowired
    private ChatMessageService chatMessageService;

    @MessageMapping("/chat.sendMessage")
    public void sendMessage(@Payload SendMessageRequest request, Principal principal) {
        if (principal == null) return;

        User sender = userService.findByEmail(principal.getName()).orElse(null);
        if (sender == null) return;

        UUID conversationId = UUID.fromString(request.getConversationId());
        Conversation conversation = conversationService.getConversationById(conversationId).orElse(null);
        if (conversation == null) return;

        // Only allow messages in ACTIVE conversations
        if (conversation.getStatus() != ConversationStatus.ACTIVE) return;

        // Validate that sender is part of the conversation
        boolean isCustomer = conversation.getUser().getId().equals(sender.getId());
        boolean isAgent = conversation.getAgent() != null && conversation.getAgent().getId().equals(sender.getId());
        if (!isCustomer && !isAgent) return;

        ConversationMessage saved = chatMessageService.saveMessage(conversation, sender, request.getContent());
        ConversationMessageResponse messageResponse = InfoBuilder.messageInfoBuilder(saved);

        messagingTemplate.convertAndSend(
                "/topic/conversation/" + conversationId,
                WebSocketMessage.message(messageResponse)
        );
    }

    @MessageMapping("/chat.joinConversation")
    public void joinConversation(@Payload Map<String, String> payload, Principal principal) {
        if (principal == null) return;

        User agent = userService.findByEmail(principal.getName()).orElse(null);
        if (agent == null || agent.getRole() != UserRole.SUPPORT) return;

        UUID conversationId = UUID.fromString(payload.get("conversationId"));

        try {
            Conversation conversation = conversationService.assignAgent(conversationId, agent);
            ConversationResponse response = InfoBuilder.conversationInfoBuilder(conversation);

            // Notify the conversation channel
            messagingTemplate.convertAndSend(
                    "/topic/conversation/" + conversationId,
                    WebSocketMessage.statusUpdate(response)
            );

            // Notify the conversations list (for agent dashboard)
            messagingTemplate.convertAndSend("/topic/conversations", response);
        } catch (RuntimeException e) {
            // Conversation not in WAITING status or not found
        }
    }

    @MessageMapping("/chat.closeConversation")
    public void closeConversation(@Payload Map<String, String> payload, Principal principal) {
        if (principal == null) return;

        User user = userService.findByEmail(principal.getName()).orElse(null);
        if (user == null) return;

        UUID conversationId = UUID.fromString(payload.get("conversationId"));

        try {
            Conversation conversation = conversationService.closeConversation(conversationId);
            ConversationResponse response = InfoBuilder.conversationInfoBuilder(conversation);

            // Notify the conversation channel
            messagingTemplate.convertAndSend(
                    "/topic/conversation/" + conversationId,
                    WebSocketMessage.statusUpdate(response)
            );

            // Notify the conversations list
            messagingTemplate.convertAndSend("/topic/conversations", response);
        } catch (RuntimeException e) {
            // Already closed or not found
        }
    }
}
