import { Component, Input, Output, EventEmitter, ElementRef, ViewChild, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ConversationMessage } from '../../../../interfaces/message.interface';

@Component({
  selector: 'app-message-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './message-panel.component.html',
  styleUrls: ['./message-panel.component.scss']
})
export class MessagePanelComponent implements AfterViewChecked {
  @Input() messages: ConversationMessage[] = [];
  @Input() currentUserId = '';
  @Input() conversationStatus = '';
  @Output() messageSent = new EventEmitter<string>();

  @ViewChild('scrollContainer') private scrollContainer!: ElementRef;

  newMessage = '';
  private shouldScroll = true;

  ngAfterViewChecked(): void {
    if (this.shouldScroll) {
      this.scrollToBottom();
    }
  }

  sendMessage(): void {
    const content = this.newMessage.trim();
    if (content) {
      this.messageSent.emit(content);
      this.newMessage = '';
      this.shouldScroll = true;
    }
  }

  isOwnMessage(message: ConversationMessage): boolean {
    return message.senderId === this.currentUserId;
  }

  get isClosed(): boolean {
    return this.conversationStatus === 'CLOSED';
  }

  private scrollToBottom(): void {
    try {
      if (this.scrollContainer) {
        const el = this.scrollContainer.nativeElement;
        el.scrollTop = el.scrollHeight;
      }
    } catch (err) {}
  }
}
