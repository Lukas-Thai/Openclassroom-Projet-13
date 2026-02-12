import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Conversation } from '../interfaces/conversation.interface';
import { ConversationMessage } from '../interfaces/message.interface';

export interface ConversationDetail {
  conversation: Conversation;
  messages: ConversationMessage[];
}

@Injectable({ providedIn: 'root' })
export class ConversationService {
  private basePath = 'api/conversations';

  constructor(private http: HttpClient) {}

  create(): Observable<Conversation> {
    return this.http.post<Conversation>(this.basePath, {});
  }

  getAll(): Observable<Conversation[]> {
    return this.http.get<Conversation[]>(this.basePath);
  }

  getById(id: string): Observable<ConversationDetail> {
    return this.http.get<ConversationDetail>(`${this.basePath}/${id}`);
  }

  close(id: string): Observable<Conversation> {
    return this.http.put<Conversation>(`${this.basePath}/${id}/close`, {});
  }
}
