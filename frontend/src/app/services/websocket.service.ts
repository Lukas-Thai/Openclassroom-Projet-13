import { Injectable } from '@angular/core';
import { Client, IMessage } from '@stomp/stompjs';
import { BehaviorSubject, Observable } from 'rxjs';
import SockJS from 'sockjs-client';

@Injectable({ providedIn: 'root' })
export class WebSocketService {
  private stompClient: Client | null = null;
  private connected$ = new BehaviorSubject<boolean>(false);

  connect(): void {
    if (this.stompClient?.connected) return;

    const token = localStorage.getItem('token');

    this.stompClient = new Client({
      webSocketFactory: () => new SockJS('/ws'),
      connectHeaders: {
        Authorization: `Bearer ${token}`
      },
      reconnectDelay: 5000,
      onConnect: () => {
        this.connected$.next(true);
      },
      onDisconnect: () => {
        this.connected$.next(false);
      },
      onStompError: (frame) => {
        console.error('STOMP error:', frame);
      }
    });

    this.stompClient.activate();
  }

  disconnect(): void {
    if (this.stompClient) {
      this.stompClient.deactivate();
      this.stompClient = null;
      this.connected$.next(false);
    }
  }

  isConnected(): Observable<boolean> {
    return this.connected$.asObservable();
  }

  waitForConnection(): Promise<void> {
    return new Promise((resolve) => {
      if (this.stompClient?.connected) {
        resolve();
        return;
      }
      const sub = this.connected$.subscribe((connected) => {
        if (connected) {
          sub.unsubscribe();
          resolve();
        }
      });
    });
  }

  subscribeToConversation(conversationId: string): Observable<any> {
    return new Observable((subscriber) => {
      if (!this.stompClient?.connected) {
        return;
      }
      const sub = this.stompClient.subscribe(
        `/topic/conversation/${conversationId}`,
        (message: IMessage) => {
          subscriber.next(JSON.parse(message.body));
        }
      );
      return () => sub.unsubscribe();
    });
  }

  subscribeToConversationList(): Observable<any> {
    return new Observable((subscriber) => {
      if (!this.stompClient?.connected) {
        return;
      }
      const sub = this.stompClient.subscribe(
        '/topic/conversations',
        (message: IMessage) => {
          subscriber.next(JSON.parse(message.body));
        }
      );
      return () => sub.unsubscribe();
    });
  }

  sendMessage(conversationId: string, content: string): void {
    if (!this.stompClient?.connected) return;
    this.stompClient.publish({
      destination: '/app/chat.sendMessage',
      body: JSON.stringify({ conversationId, content })
    });
  }

  joinConversation(conversationId: string): void {
    if (!this.stompClient?.connected) return;
    this.stompClient.publish({
      destination: '/app/chat.joinConversation',
      body: JSON.stringify({ conversationId })
    });
  }

  closeConversation(conversationId: string): void {
    if (!this.stompClient?.connected) return;
    this.stompClient.publish({
      destination: '/app/chat.closeConversation',
      body: JSON.stringify({ conversationId })
    });
  }
}
