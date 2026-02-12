package chatpoc.dto;

import java.time.LocalDateTime;
import java.util.UUID;

public class ConversationResponse {
    private UUID id;
    private String conversationNumber;
    private UUID userId;
    private String userFirstName;
    private UUID agentId;
    private String agentFirstName;
    private String status;
    private LocalDateTime startedAt;
    private LocalDateTime endedAt;

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public String getConversationNumber() { return conversationNumber; }
    public void setConversationNumber(String conversationNumber) { this.conversationNumber = conversationNumber; }

    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }

    public String getUserFirstName() { return userFirstName; }
    public void setUserFirstName(String userFirstName) { this.userFirstName = userFirstName; }

    public UUID getAgentId() { return agentId; }
    public void setAgentId(UUID agentId) { this.agentId = agentId; }

    public String getAgentFirstName() { return agentFirstName; }
    public void setAgentFirstName(String agentFirstName) { this.agentFirstName = agentFirstName; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDateTime getStartedAt() { return startedAt; }
    public void setStartedAt(LocalDateTime startedAt) { this.startedAt = startedAt; }

    public LocalDateTime getEndedAt() { return endedAt; }
    public void setEndedAt(LocalDateTime endedAt) { this.endedAt = endedAt; }
}
