import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ChatBoxComponent } from './components/chat-box/chat-box';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ChatBoxComponent],
  template: `
    <div style="text-align:center; margin-top: 20px;">
      <h1>Welcome to the E-Bank Portal </h1>
    </div>

    <app-chat-box></app-chat-box>

    <router-outlet />
  `,
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('ebank-frontend');
}
