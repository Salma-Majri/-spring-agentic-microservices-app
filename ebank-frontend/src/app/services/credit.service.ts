import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CreditRequest, NotificationItem } from '../models/credit.model';
import { KeycloakService } from './keycloak.service';

@Injectable({ providedIn: 'root' })
export class CreditService {
  private http = inject(HttpClient);
  private keycloakService = inject(KeycloakService);
  private gatewayUrl = 'http://localhost:9999';

  private authHeaders(): HttpHeaders {
    const token = this.keycloakService.getToken();
    console.log('🔑 Token from Keycloak:', token ? token.substring(0, 30) + '...' : 'NULL');

    const headers: any = { 'Content-Type': 'application/json' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return new HttpHeaders(headers);
  }

  createCredit(payload: {
    amount: number;
    durationMonths: number;
    channel: 'ANGULAR' | 'TELEGRAM';
  }): Observable<CreditRequest> {
    return this.http.post<CreditRequest>(
      `${this.gatewayUrl}/api/credits`,
      payload,
      { headers: this.authHeaders() }
    );
  }

  getMyCredits(): Observable<CreditRequest[]> {
    return this.http.get<CreditRequest[]>(
      `${this.gatewayUrl}/api/credits/my`,
      { headers: this.authHeaders() }
    );
  }

  getAllCredits(dateDebut?: string, dateFin?: string): Observable<CreditRequest[]> {
    let params = new HttpParams();
    if (dateDebut) params = params.set('dateDebut', dateDebut);
    if (dateFin) params = params.set('dateFin', dateFin);

    return this.http.get<CreditRequest[]>(
      `${this.gatewayUrl}/api/credits`,
      { headers: this.authHeaders(), params }
    );
  }

  decideCredit(
    reference: string,
    decision: 'ACCEPTEE' | 'REFUSEE',
    motif?: string
  ): Observable<CreditRequest> {
    return this.http.put<CreditRequest>(
      `${this.gatewayUrl}/api/credits/${reference}/decision`,
      { decision, reason: motif || '' },
      { headers: this.authHeaders() }
    );
  }

  linkTelegram(
    chatId: string,
    customerId: number,
    username?: string
  ): Observable<unknown> {
    return this.http.post<unknown>(
      `${this.gatewayUrl}/api/telegram/link`,
      { chatId, customerId, username },
      { headers: this.authHeaders() }
    );
  }

  getMyNotifications(): Observable<NotificationItem[]> {
    return this.http.get<NotificationItem[]>(
      `${this.gatewayUrl}/api/notifications/my`,
      { headers: this.authHeaders() }
    );
  }

  markNotificationRead(id: number): Observable<unknown> {
    return this.http.put<unknown>(
      `${this.gatewayUrl}/api/notifications/${id}/read`,
      {},
      { headers: this.authHeaders() }
    );
  }
}
