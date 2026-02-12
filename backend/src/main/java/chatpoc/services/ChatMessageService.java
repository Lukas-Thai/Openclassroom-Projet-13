package chatpoc.services;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import chatpoc.dto.ConversationMessageResponse;
import chatpoc.helper.InfoBuilder;
import chatpoc.model.Conversation;
import chatpoc.model.ConversationMessage;
import chatpoc.model.ConversationMessageRepository;
import chatpoc.model.User;

@Service
public class ChatMessageService {

    @Autowired
    private ConversationMessageRepository messageRepository;

    public ConversationMessage saveMessage(Conversation conversation, User sender, String content) {
        ConversationMessage message = new ConversationMessage();
        message.setConversation(conversation);
        message.setSender(sender);
        message.setContent(content);
        return messageRepository.save(message);
    }

    public List<ConversationMessageResponse> getMessages(Conversation conversation) {
        return messageRepository.findByConversationOrderBySentAtAsc(conversation)
                .stream()
                .map(InfoBuilder::messageInfoBuilder)
                .collect(Collectors.toList());
    }
}
