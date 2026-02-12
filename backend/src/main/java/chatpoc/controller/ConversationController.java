package chatpoc.controller;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import chatpoc.dto.ConversationMessageResponse;
import chatpoc.dto.ConversationResponse;
import chatpoc.dto.WebSocketMessage;
import chatpoc.helper.InfoBuilder;
import chatpoc.model.Conversation;
import chatpoc.model.User;
import chatpoc.model.UserRole;
import chatpoc.services.ChatMessageService;
import chatpoc.services.ConversationService;
import chatpoc.services.UserService;

@RestController
@RequestMapping("/api/conversations")
public class ConversationController {

    @Autowired
    private ConversationService conversationService;

    @Autowired
    private ChatMessageService chatMessageService;

    @Autowired
    private UserService userService;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @PostMapping
    public ResponseEntity<?> createConversation(Authentication auth) {
        User user = userService.findByEmail(auth.getName()).orElse(null);
        if (user == null || user.getRole() != UserRole.CUSTOMER) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Seuls les clients peuvent creer des conversations"));
        }

        Conversation conversation = conversationService.createConversation(user);
        ConversationResponse response = InfoBuilder.conversationInfoBuilder(conversation);

        // Notify support agents via WebSocket
        messagingTemplate.convertAndSend("/topic/conversations", response);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<ConversationResponse>> getConversations(Authentication auth) {
        User user = userService.findByEmail(auth.getName()).orElse(null);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        List<Conversation> conversations;
        if (user.getRole() == UserRole.SUPPORT) {
            conversations = conversationService.getAllConversations();
        } else {
            conversations = conversationService.getConversationsForUser(user);
        }

        List<ConversationResponse> responses = conversations.stream()
                .map(InfoBuilder::conversationInfoBuilder)
                .collect(Collectors.toList());

        return ResponseEntity.ok(responses);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getConversation(@PathVariable UUID id, Authentication auth) {
        User user = userService.findByEmail(auth.getName()).orElse(null);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        Conversation conversation = conversationService.getConversationById(id).orElse(null);
        if (conversation == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Conversation non trouvee"));
        }

        // Check access: customer can only see own conversations, support can see all
        if (user.getRole() == UserRole.CUSTOMER && !conversation.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        ConversationResponse convResponse = InfoBuilder.conversationInfoBuilder(conversation);
        List<ConversationMessageResponse> messages = chatMessageService.getMessages(conversation);

        return ResponseEntity.ok(Map.of("conversation", convResponse, "messages", messages));
    }

    @PutMapping("/{id}/close")
    public ResponseEntity<?> closeConversation(@PathVariable UUID id, Authentication auth) {
        User user = userService.findByEmail(auth.getName()).orElse(null);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        Conversation conversation = conversationService.getConversationById(id).orElse(null);
        if (conversation == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Conversation non trouvee"));
        }

        try {
            Conversation closed = conversationService.closeConversation(id);
            ConversationResponse response = InfoBuilder.conversationInfoBuilder(closed);

            // Notify both parties via WebSocket
            messagingTemplate.convertAndSend("/topic/conversation/" + id,
                    WebSocketMessage.statusUpdate(response));
            messagingTemplate.convertAndSend("/topic/conversations", response);

            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", e.getMessage()));
        }
    }
}
