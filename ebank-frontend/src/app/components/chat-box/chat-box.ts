import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatService } from '../../services/chat';

@Component({
  selector: 'app-chat-box',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="chat-container">
      <h2>E-Bank AI Chatbot</h2>

      <div class="messages-box">
        <div *ngFor="let msg of messages" [class.user]="msg.sender === 'user'" [class.bot]="msg.sender === 'bot'">
          <p><strong>{{ msg.sender === 'user' ? 'You' : 'Bot' }}:</strong> {{ msg.text }}</p>
        </div>
      </div>

      <div class="input-box">
        <input [(ngModel)]="userMessage" (keyup.enter)="sendMessage()" placeholder="Type your message here..." />
        <button (click)="sendMessage()">Send</button>
      </div>
    </div>
  `,
  styles: [`
      .chat-container { max-width: 500px; margin: 20px auto; padding: 20px; border: 1px solid #ccc; border-radius: 8px; font-family: Arial; }
      .messages-box { height: 300px; overflow-y: auto; border: 1px solid #eee; padding: 10px; margin-bottom: 10px; background: #f9f9f9; }
      .user { text-align: right; color: blue; }
      .bot { text-align: left; color: green; white-space: pre-line; }
      .input-box { display: flex; gap: 10px; }
      .input-box input { flex: 1; padding: 8px; }
      .input-box button { padding: 8px 15px; }
    `]
})
export class ChatBoxComponent {
  userMessage = '';
  messages: { sender: string, text: string }[] = [];

  constructor(private chatService: ChatService) {}

  sendMessage() {
    if (!this.userMessage.trim()) return;

    const msgText = this.userMessage;
    this.messages.push({ sender: 'user', text: msgText });
    this.userMessage = '';

    // Appel du service chat
    this.chatService.sendMessage(msgText).subscribe({
      next: (response: any) => {
        let botReply = '';
        if (typeof response === 'string') {
          botReply = response;
        } else if (response && typeof response === 'object') {
          botReply = response.reply || response.message || JSON.stringify(response);
        } else {
          botReply = String(response);
        }

        this.messages.push({ sender: 'bot', text: botReply });
      },
      error: (err: any) => {
        console.error('Error:', err);
        this.messages.push({ sender: 'bot', text: 'Sorry, connection error with the backend.' });
      }
    });
  }
}
