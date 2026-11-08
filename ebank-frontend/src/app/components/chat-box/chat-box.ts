import { Component, ElementRef, ViewChild, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatService } from '../../services/chat';

@Component({
  selector: 'app-chat-box',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="chat-container">
      <div class="chat-header">
        <div class="header-left">
          <div class="avatar">🤖</div>
          <div class="header-text">
            <h2>E-Bank AI Chatbot</h2>
            <span class="status"><i class="dot"></i> Online</span>
          </div>
        </div>
        <div class="header-actions">⋯</div>
      </div>

      <div class="messages-box" #scrollBox>
        <div class="welcome" *ngIf="messages.length === 0">
          <div class="welcome-icon">💬</div>
          <p>Welcome to E-Bank Portal</p>
          <span class="welcome-sub">How can I help you today?</span>
        </div>

        <div *ngFor="let msg of messages" class="row" [class.user-row]="msg.sender === 'user'">
          <div class="bubble" [class.user]="msg.sender === 'user'" [class.bot]="msg.sender === 'bot'">
            {{ msg.text }}
          </div>
        </div>

        <div class="row" *ngIf="loading">
          <div class="bubble bot typing"><span></span><span></span><span></span></div>
        </div>
      </div>

      <div class="input-box">
        <input
          [(ngModel)]="userMessage"
          (keyup.enter)="sendMessage()"
          placeholder="Type your message..."
        />
        <button (click)="sendMessage()" [disabled]="!userMessage.trim()">
          <span>Send</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"></line>
            <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
          </svg>
        </button>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      --primary: #6366f1;
      --primary-dark: #4f46e5;
      --primary-light: #a5b4fc;
      --bg: #f8fafc;
      --surface: #ffffff;
      --text: #1e293b;
      --text-muted: #64748b;
      --border: #e2e8f0;
    }

    .chat-container {
      max-width: 460px;
      margin: 40px auto;
      border-radius: 24px;
      overflow: hidden;
      background: var(--surface);
      box-shadow:
        0 4px 6px -1px rgba(0, 0, 0, 0.05),
        0 20px 50px -12px rgba(79, 70, 229, 0.25);
      font-family: 'Inter', 'Segoe UI', Roboto, Arial, sans-serif;
      display: flex;
      flex-direction: column;
      border: 1px solid rgba(226, 232, 240, 0.8);
    }

    /* ---------- HEADER ---------- */
    .chat-header {
      padding: 18px 22px;
      background: linear-gradient(120deg, #6366f1 0%, #8b5cf6 50%, #a855f7 100%);
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: space-between;
      position: relative;
      overflow: hidden;
    }
    .chat-header::before {
      content: '';
      position: absolute;
      top: -50%;
      right: -20%;
      width: 200px;
      height: 200px;
      background: radial-gradient(circle, rgba(255,255,255,.15), transparent 70%);
      border-radius: 50%;
    }

    .header-left { display: flex; align-items: center; gap: 14px; z-index: 1; }

    .avatar {
      width: 42px; height: 42px;
      border-radius: 50%;
      background: rgba(255,255,255,.2);
      backdrop-filter: blur(6px);
      display: flex; align-items: center; justify-content: center;
      font-size: 22px;
      border: 2px solid rgba(255,255,255,.35);
    }

    .header-text h2 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      letter-spacing: 0.2px;
    }

    .status {
      font-size: 12px;
      opacity: .95;
      display: flex;
      align-items: center;
      gap: 6px;
      margin-top: 3px;
    }
    .dot {
      width: 7px; height: 7px;
      background: #4ade80;
      border-radius: 50%;
      display: inline-block;
      box-shadow: 0 0 0 0 rgba(74, 222, 128, 0.7);
      animation: pulse-dot 2s infinite;
    }

    .header-actions {
      font-size: 20px;
      opacity: .8;
      cursor: pointer;
      z-index: 1;
      padding: 0 4px;
      letter-spacing: 2px;
    }

    /* ---------- MESSAGES ---------- */
    .messages-box {
      height: 400px;
      overflow-y: auto;
      padding: 20px 16px;
      background: var(--bg);
      display: flex;
      flex-direction: column;
      gap: 12px;
      scroll-behavior: smooth;
    }
    .messages-box::-webkit-scrollbar { width: 6px; }
    .messages-box::-webkit-scrollbar-thumb {
      background: #cbd5e1;
      border-radius: 10px;
    }

    /* ---------- WELCOME ---------- */
    .welcome {
      text-align: center;
      color: var(--text-muted);
      margin: 50px auto 0;
      max-width: 280px;
      animation: fadeIn .5s ease;
    }
    .welcome-icon {
      font-size: 42px;
      margin-bottom: 12px;
      filter: drop-shadow(0 4px 8px rgba(99,102,241,.3));
    }
    .welcome p {
      font-size: 16px;
      font-weight: 600;
      color: var(--text);
      margin: 0 0 6px;
    }
    .welcome-sub {
      font-size: 13px;
      color: var(--text-muted);
      line-height: 1.5;
    }

    /* ---------- BUBBLES ---------- */
    .row {
      display: flex;
      animation: pop .3s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .user-row { justify-content: flex-end; }

    .bubble {
      max-width: 78%;
      padding: 11px 16px;
      font-size: 14px;
      line-height: 1.5;
      white-space: pre-line;
      word-break: break-word;
      position: relative;
    }

    .bubble.user {
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      color: #fff;
      border-radius: 18px 18px 4px 18px;
      box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
    }

    .bubble.bot {
      background: var(--surface);
      color: var(--text);
      border-radius: 18px 18px 18px 4px;
      box-shadow: 0 2px 8px rgba(15, 23, 42, 0.06);
      border: 1px solid var(--border);
    }

    /* ---------- TYPING ---------- */
    .typing {
      display: flex;
      gap: 5px;
      padding: 15px 18px;
      align-items: center;
    }
    .typing span {
      width: 7px;
      height: 7px;
      background: var(--primary-light);
      border-radius: 50%;
      animation: blink 1.4s infinite ease-in-out;
    }
    .typing span:nth-child(2) { animation-delay: .2s; }
    .typing span:nth-child(3) { animation-delay: .4s; }

    /* ---------- INPUT ---------- */
    .input-box {
      display: flex;
      gap: 10px;
      padding: 14px 16px;
      border-top: 1px solid var(--border);
      background: var(--surface);
    }

    .input-box input {
      flex: 1;
      padding: 12px 18px;
      border: 1.5px solid var(--border);
      border-radius: 24px;
      outline: none;
      font-size: 14px;
      background: var(--bg);
      color: var(--text);
      transition: all .2s ease;
      font-family: inherit;
    }
    .input-box input::placeholder { color: #94a3b8; }
    .input-box input:focus {
      border-color: var(--primary);
      background: #fff;
      box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.12);
    }

    .input-box button {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 0 20px;
      border: none;
      border-radius: 24px;
      cursor: pointer;
      color: #fff;
      font-size: 14px;
      font-weight: 600;
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      transition: all .25s ease;
      box-shadow: 0 4px 14px rgba(99, 102, 241, 0.35);
      font-family: inherit;
    }
    .input-box button:hover:not(:disabled) {
      transform: translateY(-1px);
      box-shadow: 0 6px 18px rgba(99, 102, 241, 0.45);
    }
    .input-box button:active:not(:disabled) {
      transform: translateY(0);
    }
    .input-box button:disabled {
      opacity: .45;
      cursor: not-allowed;
      box-shadow: none;
    }

    /* ---------- ANIMATIONS ---------- */
    @keyframes pop {
      from { opacity: 0; transform: translateY(10px) scale(.98); }
      to   { opacity: 1; transform: none; }
    }
    @keyframes blink {
      0%, 80%, 100% { opacity: .3; transform: scale(.85); }
      40%           { opacity: 1;  transform: scale(1); }
    }
    @keyframes pulse-dot {
      0%   { box-shadow: 0 0 0 0 rgba(74, 222, 128, 0.7); }
      70%  { box-shadow: 0 0 0 6px rgba(74, 222, 128, 0); }
      100% { box-shadow: 0 0 0 0 rgba(74, 222, 128, 0); }
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(8px); }
      to   { opacity: 1; transform: none; }
    }
  `]
})
export class ChatBoxComponent implements AfterViewChecked {
  @ViewChild('scrollBox') private scrollBox!: ElementRef;

  userMessage = '';
  loading = false;
  messages: { sender: string, text: string }[] = [];

  constructor(private chatService: ChatService) {}

  ngAfterViewChecked() {
    const el = this.scrollBox?.nativeElement;
    if (el) el.scrollTop = el.scrollHeight;
  }

  sendMessage() {
    if (!this.userMessage.trim()) return;

    const msgText = this.userMessage;
    this.messages.push({ sender: 'user', text: msgText });
    this.userMessage = '';
    this.loading = true;

    this.chatService.sendMessage(msgText).subscribe({
      next: (response: any) => {
        let botReply = '';
        if (typeof response === 'string') botReply = response;
        else if (response && typeof response === 'object')
          botReply = response.reply || response.message || JSON.stringify(response);
        else botReply = String(response);
        this.loading = false;
        this.messages.push({ sender: 'bot', text: botReply });
      },
      error: (err: any) => {
        console.error('Error:', err);
        this.loading = false;
        this.messages.push({ sender: 'bot', text: 'Sorry, a connection error occurred with the server.' });
      }
    });
  }
}
