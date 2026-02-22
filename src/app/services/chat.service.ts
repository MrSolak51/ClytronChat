import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ChatService {
  private readonly BASE_URL = 'http://localhost:5171'; // Backend portunu buraya yaz
  private hubConnection!: signalR.HubConnection;

  private onlineUsersSource = new BehaviorSubject<string[]>([]);
  public onlineUsers$ = this.onlineUsersSource.asObservable();

  private messagesSource = new BehaviorSubject<any[]>([]);
  public messages$ = this.messagesSource.asObservable();
  
  private messageHistory: any[] = [];

  constructor(private http: HttpClient) {
    this.loadMessages();
  }

  private loadMessages() {
    this.http.get<any[]>(`${this.BASE_URL}/api/messages`).subscribe({
      next: (data) => {
        this.messageHistory = data.map(m => ({ user: m.senderId, content: m.content, timestamp: m.timestamp }));
        this.messagesSource.next([...this.messageHistory]);
      },
      error: (err) => console.error('Geçmiş mesajlar yüklenemedi:', err)
    });
  }

  public startConnection(username: string) {
    this.hubConnection = new signalR.HubConnectionBuilder()
      .withUrl(`${this.BASE_URL}/chatHub?username=${encodeURIComponent(username)}`)
      .withAutomaticReconnect()
      .build();

    this.hubConnection.start()
      .then(() => {
        this.hubConnection.on('ReceiveMessage', (user: string, content: string) => {
          this.messageHistory.push({ user, content, timestamp: new Date() });
          this.messagesSource.next([...this.messageHistory]);
        });

        this.hubConnection.on('UserListUpdated', (users: string[]) => {
          this.onlineUsersSource.next(users);
        });
      })
      .catch(err => console.error('Bağlantı hatası:', err));
  }

  public async sendMessage(user: string, content: string) {
    if (this.hubConnection?.state === signalR.HubConnectionState.Connected) {
      await this.hubConnection.invoke('SendMessage', user, content);
    }
  }
}