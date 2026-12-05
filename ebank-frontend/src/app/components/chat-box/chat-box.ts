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
          <div class="avatar">AI</div>
          <div class="header-text">
            <h2>E-Bank AI Assistant</h2>
            <span class="status">Online</span>
          </div>
        </div>
      </div>

      <div class="messages-box" #scrollBox>
        <div class="welcome" *ngIf="messages.length === 0">
          <p>How can I help you today?</p>
          <span class="welcome-sub">Ask me anything about your accounts, or banking services.</span>
        </div>

        <div *ngFor="let msg of messages" class="row" [class.user-row]="msg.sender === 'user'">
          <div class="bubble" [class.user]="msg.sender === 'user'" [class.bot]="msg.sender === 'bot'">
            <div class="msg-sender" *ngIf="msg.sender === 'bot'">E-Bank AI</div>
            {{ msg.text }}
          </div>
        </div>

        <div class="row" *ngIf="loading">
          <div class="bubble bot typing">
            <div class="msg-sender">E-Bank AI</div>
            <div class="dots"><span></span><span></span><span></span></div>
          </div>
        </div>
      </div>

      <div class="input-box">
        <div class="input-wrapper">
          <input
            [(ngModel)]="userMessage"
            (keyup.enter)="sendMessage()"
            placeholder="Type your message..."
          />
          <button (click)="sendMessage()" [disabled]="!userMessage.trim()" class="send-btn">
            Send
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      --primary: #4f46e5;
      --primary-hover: #4338ca;
      --bg: #f8fafc;
      --surface: #ffffff;
      --text: #0f172a;
      --text-muted: #64748b;
      --border: #f1f5f9;
    }

    .chat-container {
      max-width: 420px;
      max-height: 500px;
      margin: 30px auto;
      border-radius: 20px;
      overflow: hidden;
      background: var(--surface);
      box-shadow: 0 10px 25px -5px rgba(15, 23, 42, 0.08), 0 8px 10px -6px rgba(15, 23, 42, 0.08);
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      display: flex;
      flex-direction: column;
      border: 1px solid #e2e8f0;
    }

    /* ---------- HEADER ---------- */
    .chat-header {
      padding: 14px 18px;
      background: #ffffff;
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
    }

    .header-left { display: flex; align-items: center; gap: 10px; }

    .avatar {
      width: 36px; height: 36px;
      border-radius: 10px;
      background: #e0e7ff;
      color: var(--primary);
      display: flex; align-items: center; justify-content: center;
      font-size: 13px;
      font-weight: 700;
      border: 1px solid #c7d2fe;
    }

    .header-text h2 {
      margin: 0;
      font-size: 14px;
      font-weight: 600;
      color: var(--text);
    }

    .status {
      font-size: 11px;
      color: #22c55e;
      font-weight: 500;
    }

    /* ---------- MESSAGES ---------- */
    .messages-box {
      height: 380px;
      overflow-y: auto;
      padding: 20px 16px;
      background: var(--bg);
      display: flex;
      flex-direction: column;
      gap: 14px;
      scroll-behavior: smooth;
    }
    .messages-box::-webkit-scrollbar { width: 4px; }
    .messages-box::-webkit-scrollbar-thumb {
      background: #cbd5e1;
      border-radius: 10px;
    }

    /* ---------- WELCOME ---------- */
    .welcome {
      text-align: center;
      margin: 35px auto 0;
      max-width: 280px;
      animation: fadeIn .4s ease;
    }
    .welcome-badge {
      display: inline-block;
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.8px;
      color: var(--primary);
      background: #e0e7ff;
      padding: 3px 8px;
      border-radius: 20px;
      margin-bottom: 10px;
    }
    .welcome p {
      font-size: 15px;
      font-weight: 600;
      color: var(--text);
      margin: 0 0 6px;
    }
    .welcome-sub {
      font-size: 12px;
      color: var(--text-muted);
      line-height: 1.4;
    }

    /* ---------- BUBBLES ---------- */
    .row {
      display: flex;
      animation: pop .25s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .user-row { justify-content: flex-end; }

    .bubble {
      max-width: 82%;
      padding: 10px 14px;
      font-size: 13px;
      line-height: 1.45;
      white-space: pre-line;
      word-break: break-word;
      border-radius: 12px;
    }

    .msg-sender {
      font-size: 10px;
      font-weight: 600;
      color: var(--text-muted);
      margin-bottom: 3px;
    }

    .bubble.user {
      background: var(--primary);
      color: #fff;
      border-bottom-right-radius: 3px;
      box-shadow: 0 3px 10px rgba(79, 70, 229, 0.2);
    }

    .bubble.bot {
      background: var(--surface);
      color: var(--text);
      border-bottom-left-radius: 3px;
      border: 1px solid #e2e8f0;
    }

    /* ---------- TYPING ---------- */
    .dots {
      display: flex;
      gap: 4px;
      padding: 4px 0;
      align-items: center;
    }
    .dots span {
      width: 5px;
      height: 5px;
      background: #94a3b8;
      border-radius: 50%;
      animation: blink 1.4s infinite ease-in-out;
    }
    .dots span:nth-child(2) { animation-delay: .2s; }
    .dots span:nth-child(3) { animation-delay: .4s; }

    /* ---------- INPUT ---------- */
    .input-box {
      padding: 14px 16px;
      border-top: 1px solid var(--border);
      background: var(--surface);
    }

    .input-wrapper {
      display: flex;
      align-items: center;
      background: var(--bg);
      border: 1.5px solid #e2e8f0;
      border-radius: 12px;
      padding: 4px 4px 4px 14px;
      transition: all 0.2s ease;
    }
    .input-wrapper:focus-within {
      border-color: var(--primary);
      background: #fff;
      box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.08);
    }

    .input-wrapper input {
      flex: 1;
      border: none;
      outline: none;
      font-size: 13px;
      background: transparent;
      color: var(--text);
      font-family: inherit;
    }
    .input-wrapper input::placeholder { color: #94a3b8; }

    .send-btn {
      padding: 8px 16px;
      border: none;
      border-radius: 9px;
      cursor: pointer;
      color: #fff;
      background: var(--primary);
      font-size: 13px;
      font-weight: 600;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
      box-shadow: 0 2px 5px rgba(79, 70, 229, 0.25);
      font-family: inherit;
    }
    .send-btn:hover:not(:disabled) {
      background: var(--primary-hover);
    }
    .send-btn:disabled {
      background: #cbd5e1;
      cursor: not-allowed;
      box-shadow: none;
    }

    /* ---------- ANIMATIONS ---------- */
    @keyframes pop {
      from { opacity: 0; transform: translateY(6px) scale(0.98); }
      to   { opacity: 1; transform: none; }
    }
    @keyframes blink {
      0%, 80%, 100% { opacity: .3; transform: scale(0.8); }
      40%           { opacity: 1;  transform: scale(1); }
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(5px); }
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
