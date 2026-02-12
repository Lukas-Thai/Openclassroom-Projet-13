import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { Conversation } from '../../../interfaces/conversation.interface';
import { ConversationMessage, WebSocketMessage } from '../../../interfaces/message.interface';
import { SessionService } from '../../../services/session.service';
import { ConversationService } from '../../../services/conversation.service';
import { WebSocketService } from '../../../services/websocket.service';
import { MessagePanelComponent } from '../shared/message-panel/message-panel.component';

@Component({
  selector: 'app-support-dashboard',
  standalone: true,
  imports: [CommonModule, MessagePanelComponent],
  templateUrl: './support-dashboard.component.html',
  styleUrls: ['./support-dashboard.component.scss']
})
export class SupportDashboardComponent implements OnInit, OnDestroy {
  conversations: Conversation[] = [];
  selectedConversation: Conversation | null = null;
  messages: ConversationMessage[] = [];
  private conversationSub: Subscription | null = null;
  private listSub: Subscription | null = null;

  constructor(
    public sessionService: SessionService,
    private conversationService: ConversationService,
    private wsService: WebSocketService
  ) {}

  ngOnInit(): void {
    this.wsService.connect();
    this.wsService.waitForConnection().then(() => {
      this.loadConversations();
      this.subscribeToConversationList();
    });
  }

  ngOnDestroy(): void {
    this.conversationSub?.unsubscribe();
    this.listSub?.unsubscribe();
  }

  loadConversations(): void {
    this.conversationService.getAll().subscribe({
      next: (conversations) => {
        this.conversations = this.sortConversations(conversations);
      }
    });
  }

  private subscribeToConversationList(): void {
    this.listSub = this.wsService.subscribeToConversationList().subscribe({
      next: (updatedConv: Conversation) => {
        const idx = this.conversations.findIndex(c => c.id === updatedConv.id);
        if (idx >= 0) {
          this.conversations[idx] = updatedConv;
        } else {
          this.conversations.unshift(updatedConv);
        }
        this.conversations = this.sortConversations([...this.conversations]);

        // Update selected conversation if it's the same one
        if (this.selectedConversation?.id === updatedConv.id) {
          this.selectedConversation = updatedConv;
        }
      }
    });
  }

  selectConversation(conversation: Conversation): void {
    this.conversationSub?.unsubscribe();

    // If WAITING, agent joins the conversation
    if (conversation.status === 'WAITING') {
      this.wsService.joinConversation(conversation.id);
    }

    this.selectedConversation = conversation;
    this.messages = [];

    this.conversationService.getById(conversation.id).subscribe({
      next: (detail) => {
        this.selectedConversation = detail.conversation;
        this.messages = detail.messages;

        // Update in list
        const idx = this.conversations.findIndex(c => c.id === conversation.id);
        if (idx >= 0) {
          this.conversations[idx] = detail.conversation;
        }

        this.subscribeToConversationMessages(conversation.id);
      }
    });
  }

  private subscribeToConversationMessages(conversationId: string): void {
    this.conversationSub = this.wsService.subscribeToConversation(conversationId).subscribe({
      next: (wsMessage: WebSocketMessage) => {
        if (wsMessage.type === 'MESSAGE') {
          this.messages = [...this.messages, wsMessage.payload as ConversationMessage];
        } else if (wsMessage.type === 'STATUS_UPDATE') {
          const updatedConv = wsMessage.payload as Conversation;
          this.selectedConversation = updatedConv;
          const idx = this.conversations.findIndex(c => c.id === updatedConv.id);
          if (idx >= 0) {
            this.conversations[idx] = updatedConv;
          }
        }
      }
    });
  }

  onMessageSent(content: string): void {
    if (this.selectedConversation) {
      this.wsService.sendMessage(this.selectedConversation.id, content);
    }
  }

  closeConversation(): void {
    if (this.selectedConversation) {
      this.wsService.closeConversation(this.selectedConversation.id);
    }
  }

  private sortConversations(conversations: Conversation[]): Conversation[] {
    const order: Record<string, number> = { WAITING: 0, ACTIVE: 1, CLOSED: 2 };
    return conversations.sort((a, b) => {
      const diff = order[a.status] - order[b.status];
      if (diff !== 0) return diff;
      return new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime();
    });
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'WAITING': return 'En attente';
      case 'ACTIVE': return 'Active';
      case 'CLOSED': return 'Fermee';
      default: return status;
    }
  }
}
