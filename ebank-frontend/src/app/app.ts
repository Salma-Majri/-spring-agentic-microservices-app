import { Component, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <!-- Modern Navigation Bar -->
    <nav class="navbar">
      <div class="nav-brand">
        <span class="brand-badge">E-Bank</span>
        <span class="brand-title">Portal</span>
      </div>
      <div class="nav-links">
        <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}" class="nav-link">Chatbot</a>
        <a routerLink="/customers" routerLinkActive="active" class="nav-link">Customers</a>
      </div>
    </nav>

    <!-- Main Content Area -->
    <main class="main-container">

      <router-outlet />
    </main>
  `,
  styles: [`
    /* General Reset & Layout */
    :host {
      display: block;
      font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background-color: #f8fafc;
      min-height: 100vh;
      color: #1e293b;
    }

    /* Navbar Styling */
    .navbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem 2.5rem;
      background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
      color: white;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1);
      position: sticky;
      top: 0;
      z-index: 1000;
    }

    .nav-brand {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .brand-badge {
      background: #4f46e5;
      color: white;
      padding: 0.35rem 0.75rem;
      border-radius: 6px;
      font-weight: 700;
      font-size: 0.9rem;
      letter-spacing: 0.5px;
    }

    .brand-title {
      font-weight: 600;
      font-size: 1.15rem;
      color: #f1f5f9;
    }

    .nav-links {
      display: flex;
      gap: 1rem;
    }

    .nav-link {
      color: #94a3b8;
      text-decoration: none;
      font-weight: 500;
      font-size: 0.95rem;
      padding: 0.5rem 1rem;
      border-radius: 6px;
      transition: all 0.2s ease-in-out;
    }

    .nav-link:hover {
      color: #ffffff;
      background: rgba(255, 255, 255, 0.05);
    }

    .nav-link.active {
      color: #ffffff;
      background: #4f46e5;
      font-weight: 600;
    }

    .main-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 2rem 1.5rem;
    }

    .welcome-banner {
      text-align: center;
      margin-bottom: 2rem;
      background: white;
      padding: 2rem;
      border-radius: 12px;
      border: 1px solid #e2e8f0;
      box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.05);
    }

    .welcome-banner h1 {
      margin: 0 0 0.5rem 0;
      font-size: 1.75rem;
      color: #0f172a;
      font-weight: 700;
    }

    .welcome-banner p {
      margin: 0;
      color: #64748b;
      font-size: 1rem;
    }
  `]
})
export class App {
  protected readonly title = signal('ebank-frontend');
}
