import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CreditService } from '../../services/credit.service';
import { KeycloakService } from '../../services/keycloak.service';
import { CreditRequest, NotificationItem } from '../../models/credit.model';

@Component({
  selector: 'app-credit-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './credit-dashboard.html',
  styleUrl: './credit-dashboard.css',
})
export class CreditDashboardComponent implements OnInit {
  // ===== Injection des services =====
  private creditService = inject(CreditService);
  private keycloakService = inject(KeycloakService);

  // ===== Liaison Telegram =====
  telegramChatId = '';
  customerId = 1;
  keycloakUsername = 'client1';
  linkMessage = '';

  // ===== Dépôt crédit (avec récapitulatif + confirmation) =====
  amount = 15000;
  durationMonths = 12;
  pendingConfirmation = false;
  createdReference = '';
  submitError = '';

  // ===== Listes & Notifications =====
  myCredits: CreditRequest[] = [];
  allCredits: CreditRequest[] = [];
  notifications: NotificationItem[] = [];
  notifMenuOpen = false;

  // ===== Conseiller: filtre période & motifs =====
  dateDebut = '';
  dateFin = '';
  motifs: Record<string, string> = {};
  isAdvisor = false;

  ngOnInit(): void {
    this.detectRoleFromJwt();
    this.loadMyCredits();
    this.loadNotifications();
    if (this.isAdvisor) {
      this.loadAllCredits();
    }
  }

  // ===== Déconnexion =====
  onLogout(): void {
    this.keycloakService.logout();
  }

  // ===== Détection du rôle depuis le JWT (via KeycloakService) =====
  private detectRoleFromJwt(): void {
    const roles: string[] = this.keycloakService.getRoles();
    const username: string = this.keycloakService.getUsername();

    console.log('🔍 User:', username);
    console.log('🔍 Roles:', roles);

    this.isAdvisor = roles.some((r) =>
      ['CONSEILLER', 'ROLE_CONSEILLER', 'ADMIN', 'ROLE_ADMIN'].includes(
        r.toUpperCase()
      )
    );

    if (username) {
      this.keycloakUsername = username;
    }
  }

  // ===== Liaison Telegram =====
  linkTelegramAccount(): void {
    this.linkMessage = '';
    if (!this.telegramChatId.trim()) {
      this.linkMessage = 'Veuillez saisir un Chat ID valide.';
      return;
    }
    this.creditService
      .linkTelegram(
        this.telegramChatId.trim(),
        Number(this.customerId),
        this.keycloakUsername
      )
      .subscribe({
        next: () => {
          this.linkMessage = 'Compte Telegram lié avec succès !';
        },
        error: (err: any) => {
          this.linkMessage =
            err?.error?.message || 'Erreur lors de la liaison Telegram.';
        },
      });
  }

  // ===== Dépôt de crédit =====
  prepareConfirmation(): void {
    this.submitError = '';
    this.createdReference = '';
    if (this.amount <= 0 || this.durationMonths <= 0) {
      this.submitError = 'Veuillez saisir un montant et une durée valides.';
      return;
    }
    this.pendingConfirmation = true;
  }

  cancelConfirmation(): void {
    this.pendingConfirmation = false;
  }

  confirmAndSubmitCredit(): void {
    this.submitError = '';
    this.creditService
      .createCredit({
        amount: Number(this.amount),
        durationMonths: Number(this.durationMonths),
        channel: 'ANGULAR',
      })
      .subscribe({
        next: (created: CreditRequest) => {
          this.pendingConfirmation = false;
          this.createdReference = created.reference;
          this.loadMyCredits();
          if (this.isAdvisor) {
            this.loadAllCredits();
          }
        },
        error: (err: any) => {
          this.pendingConfirmation = false;
          this.submitError =
            err?.error?.message ||
            'Erreur lors de la soumission de la demande.';
        },
      });
  }

  // ===== Chargement des crédits =====
  loadMyCredits(): void {
    this.creditService.getMyCredits().subscribe({
      next: (data: CreditRequest[]) => {
        this.myCredits = data || [];
      },
      error: () => {
        this.myCredits = [];
      },
    });
  }

  loadAllCredits(): void {
    this.creditService.getAllCredits(this.dateDebut, this.dateFin).subscribe({
      next: (data: CreditRequest[]) => {
        this.allCredits = data || [];
      },
      error: () => {
        this.allCredits = [];
      },
    });
  }

  // ===== Décision conseiller =====
  decide(reference: string, decision: 'ACCEPTEE' | 'REFUSEE'): void {
    const motif = (this.motifs[reference] || '').trim();
    if (decision === 'REFUSEE' && !motif) {
      alert('Veuillez saisir un motif de refus.');
      return;
    }
    this.creditService
      .decideCredit(reference, decision, motif)
      .subscribe({
        next: () => {
          this.loadAllCredits();
          this.loadMyCredits();
          this.loadNotifications();
        },
        error: (err: any) => {
          alert(
            err?.error?.message || 'Erreur lors du traitement de la demande.'
          );
        },
      });
  }

  // ===== Notifications =====
  loadNotifications(): void {
    this.creditService.getMyNotifications().subscribe({
      next: (data: NotificationItem[]) => {
        this.notifications = data || [];
      },
      error: () => {
        this.notifications = [];
      },
    });
  }

  markAsRead(id: number): void {
    this.creditService.markNotificationRead(id).subscribe({
      next: () => this.loadNotifications(),
      error: () => {},
    });
  }

  // ===== Getters =====
  get unreadCount(): number {
    return this.notifications.filter((n) => !n.read).length;
  }

  get countEnAttente(): number {
    return this.allCredits.filter((c) => c.status === 'EN_ATTENTE').length;
  }

  get countAcceptees(): number {
    return this.allCredits.filter((c) => c.status === 'ACCEPTEE').length;
  }

  get countRefusees(): number {
    return this.allCredits.filter((c) => c.status === 'REFUSEE').length;
  }

  get delaiMoyenHeures(): string {
    const traitees = this.allCredits.filter(
      (c) => c.createdAt && c.decidedAt
    );
    if (traitees.length === 0) return 'N/A';

    const totalMs = traitees.reduce((acc, c) => {
      const start = new Date(c.createdAt).getTime();
      const end = new Date(c.decidedAt!).getTime();
      return acc + Math.max(0, end - start);
    }, 0);

    const avgHours = totalMs / traitees.length / (1000 * 60 * 60);
    return `${avgHours.toFixed(1)} h`;
  }
}
