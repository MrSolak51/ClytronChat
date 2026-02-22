import { Component, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule, AsyncPipe } from '@angular/common';
import { ChatService } from './services/chat.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, AsyncPipe],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements AfterViewChecked {
  currentUser: string = "";
  isLoggedIn: boolean = false;
  
  messages$: Observable<any[]>;
  onlineUsers$: Observable<string[]>;

  @ViewChild('messageContainer') private myScrollContainer!: ElementRef;

  constructor(public chatService: ChatService) {
    this.messages$ = this.chatService.messages$;
    this.onlineUsers$ = this.chatService.onlineUsers$;
  }

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  login(user: string) {
    if (user.trim()) {
      this.currentUser = user;
      this.isLoggedIn = true;
      this.chatService.startConnection(user);
    }
  }

  send(message: string) {
    if (message.trim()) {
      this.chatService.sendMessage(this.currentUser, message);
    }
  }

  private scrollToBottom(): void {
    if (this.myScrollContainer) {
      this.myScrollContainer.nativeElement.scrollTop = this.myScrollContainer.nativeElement.scrollHeight;
    }
  }
}