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
  selector: 'app-customer-chat',
  standalone: true,
  imports: [CommonModule, MessagePanelComponent],
  templateUrl: './customer-chat.component.html',
  styleUrls: ['./customer-chat.component.scss']
})
export class CustomerChatComponent implements OnInit, OnDestroy {
  conversations: Conversation[] = [];
  selectedConversation: Conversation | null = null;
  messages: ConversationMessage[] = [];
  private conversationSub: Subscription | null = null;

  constructor(
    public sessionService: SessionService,
    private conversationService: ConversationService,
    private wsService: WebSocketService
  ) {}

  ngOnInit(): void {
    this.wsService.connect();
    this.wsService.waitForConnection().then(() => {
      this.loadConversations();
    });
  }

  ngOnDestroy(): void {
    this.conversationSub?.unsubscribe();
  }

  loadConversations(): void {
    this.conversationService.getAll().subscribe({
      next: (conversations) => {
        this.conversations = conversations;
      }
    });
  }

  createConversation(): void {
    this.conversationService.create().subscribe({
      next: (conversation) => {
        this.conversations.unshift(conversation);
        this.selectConversation(conversation);
      }
    });
  }

  selectConversation(conversation: Conversation): void {
    this.conversationSub?.unsubscribe();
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

        this.subscribeToConversation(conversation.id);
      }
    });
  }

  private subscribeToConversation(conversationId: string): void {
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

  getStatusLabel(status: string): string {
    switch (status) {
      case 'WAITING': return 'En attente';
      case 'ACTIVE': return 'Active';
      case 'CLOSED': return 'Fermee';
      default: return status;
    }
  }
}
