export interface ConversationMessage {
  id: string;
  senderId: string;
  senderFirstName: string;
  senderRole: string;
  content: string;
  sentAt: string;
}

export interface WebSocketMessage {
  type: 'MESSAGE' | 'STATUS_UPDATE';
  payload: any;
}
