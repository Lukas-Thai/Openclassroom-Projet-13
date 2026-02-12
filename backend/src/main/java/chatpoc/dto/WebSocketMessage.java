package chatpoc.dto;

public class WebSocketMessage {
    private String type; // "MESSAGE" or "STATUS_UPDATE"
    private Object payload;

    public WebSocketMessage() {}

    public WebSocketMessage(String type, Object payload) {
        this.type = type;
        this.payload = payload;
    }

    public static WebSocketMessage message(ConversationMessageResponse msg) {
        return new WebSocketMessage("MESSAGE", msg);
    }

    public static WebSocketMessage statusUpdate(ConversationResponse conv) {
        return new WebSocketMessage("STATUS_UPDATE", conv);
    }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public Object getPayload() { return payload; }
    public void setPayload(Object payload) { this.payload = payload; }
}
