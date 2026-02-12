export interface Conversation {
  id: string;
  conversationNumber: string;
  userId: string;
  userFirstName: string;
  agentId: string | null;
  agentFirstName: string | null;
  status: 'WAITING' | 'ACTIVE' | 'CLOSED';
  startedAt: string;
  endedAt: string | null;
}
