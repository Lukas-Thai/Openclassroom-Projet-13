package chatpoc.helper;

import chatpoc.dto.ConversationMessageResponse;
import chatpoc.dto.ConversationResponse;
import chatpoc.dto.UserResponse;
import chatpoc.model.Conversation;
import chatpoc.model.ConversationMessage;
import chatpoc.model.User;

public class InfoBuilder {

    public static UserResponse userInfoBuilder(User user) {
        UserResponse response = new UserResponse();
        response.setId(user.getId());
        response.setEmail(user.getEmail());
        response.setFirstName(user.getFirstName());
        response.setLastName(user.getLastName());
        response.setRole(user.getRole().name());
        response.setCreatedAt(user.getCreatedAt());
        return response;
    }

    public static ConversationResponse conversationInfoBuilder(Conversation conv) {
        ConversationResponse response = new ConversationResponse();
        response.setId(conv.getId());
        response.setConversationNumber(conv.getConversationNumber());
        response.setUserId(conv.getUser().getId());
        response.setUserFirstName(conv.getUser().getFirstName());
        if (conv.getAgent() != null) {
            response.setAgentId(conv.getAgent().getId());
            response.setAgentFirstName(conv.getAgent().getFirstName());
        }
        response.setStatus(conv.getStatus().name());
        response.setStartedAt(conv.getStartedAt());
        response.setEndedAt(conv.getEndedAt());
        return response;
    }

    public static ConversationMessageResponse messageInfoBuilder(ConversationMessage msg) {
        ConversationMessageResponse response = new ConversationMessageResponse();
        response.setId(msg.getId());
        response.setSenderId(msg.getSender().getId());
        response.setSenderFirstName(msg.getSender().getFirstName());
        response.setSenderRole(msg.getSender().getRole().name());
        response.setContent(msg.getContent());
        response.setSentAt(msg.getSentAt());
        return response;
    }
}
