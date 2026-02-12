package chatpoc.services;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import chatpoc.model.Conversation;
import chatpoc.model.ConversationRepository;
import chatpoc.model.ConversationStatus;
import chatpoc.model.User;

@Service
public class ConversationService {

    @Autowired
    private ConversationRepository conversationRepository;

    public Conversation createConversation(User customer) {
        Conversation conv = new Conversation();
        conv.setUser(customer);
        conv.setStatus(ConversationStatus.WAITING);
        conv.setConversationNumber("CONV-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        return conversationRepository.save(conv);
    }

    public Conversation assignAgent(UUID conversationId, User agent) {
        Conversation conv = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new RuntimeException("Conversation not found"));

        if (conv.getStatus() != ConversationStatus.WAITING) {
            throw new RuntimeException("Conversation is not in WAITING status");
        }

        conv.setAgent(agent);
        conv.setStatus(ConversationStatus.ACTIVE);
        return conversationRepository.save(conv);
    }

    public Conversation closeConversation(UUID conversationId) {
        Conversation conv = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new RuntimeException("Conversation not found"));

        if (conv.getStatus() == ConversationStatus.CLOSED) {
            throw new RuntimeException("Conversation is already closed");
        }

        conv.setStatus(ConversationStatus.CLOSED);
        conv.setEndedAt(LocalDateTime.now());
        return conversationRepository.save(conv);
    }

    public Optional<Conversation> getConversationById(UUID id) {
        return conversationRepository.findById(id);
    }

    public List<Conversation> getConversationsForUser(User user) {
        return conversationRepository.findByUserOrderByStartedAtDesc(user);
    }

    public List<Conversation> getAllConversations() {
        return conversationRepository.findAllByOrderByStartedAtDesc();
    }
}
