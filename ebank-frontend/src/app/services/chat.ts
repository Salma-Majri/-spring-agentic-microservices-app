import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError, delay } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private accountsUrl = 'http://localhost:9999/accounts';
  private customersUrl = 'http://localhost:9999/customers';

  constructor(private http: HttpClient) { }

  sendMessage(message: string): Observable<any> {
    const userMsg = message.toLowerCase();

    // ---- Accounts for a specific client ----
    if (
      (userMsg.includes('account') || userMsg.includes('compte')) &&
      (userMsg.includes('client') || userMsg.includes('customer') || userMsg.match(/\d+/))
    ) {
      const matches = userMsg.match(/\d+/);
      const clientId = matches ? matches[0] : null;

      return this.http.get<any[]>(this.accountsUrl).pipe(
        map(accounts => {
          if (!accounts || accounts.length === 0) {
            return { reply: 'No accounts found in the system.' };
          }

          let filteredAccounts = accounts;
          if (clientId) {
            filteredAccounts = accounts.filter(acc =>
              (acc.customer && String(acc.customer.id) === String(clientId)) ||
              (String(acc.customerId) === String(clientId))
            );
          }

          if (filteredAccounts.length === 0) {
            return { reply: `No bank accounts found for client #${clientId}.` };
          }

          let text = clientId
            ? `Here are the accounts for Client #${clientId}:\n`
            : `Here are the accounts:\n`;

          filteredAccounts.forEach(acc => {
            text += `• Account ID: ${acc.id} | Balance: ${acc.balance}\n`;
          });
          return { reply: text };
        }),
        catchError(() =>
          of({ reply: 'Error fetching accounts for this client from the backend.' })
        )
      );
    }

    // ---- Specific customer by ID ----
    if (
      (userMsg.includes('client') || userMsg.includes('customer')) &&
      userMsg.match(/\d+/)
    ) {
      const matches = userMsg.match(/\d+/);
      const customerId = matches ? matches[0] : null;

      if (customerId) {
        return this.http.get<any>(`${this.customersUrl}/${customerId}`).pipe(
          map(cust => {
            if (!cust) return { reply: `Customer not found.` };
            let text = `Here are the details for Customer #${cust.id}:\n`;
            text += `• Name: ${cust.name || cust.firstname}\n`;
            text += `• Email: ${cust.email}\n`;
            return { reply: text };
          }),
          catchError(() =>
            of({ reply: `Customer with ID ${customerId} was not found.` })
          )
        );
      }
    }

    // ---- List of all customers ----
    if (userMsg.includes('client') || userMsg.includes('customer')) {
      return this.http.get<any[]>(this.customersUrl).pipe(
        map(customers => {
          if (!customers || customers.length === 0) {
            return { reply: 'No customers found in the database.' };
          }
          let text = 'Here are all the registered customers:\n';
          customers.forEach(c => {
            text += `• ID: ${c.id} | Name: ${c.name || c.firstname} | Email: ${c.email}\n`;
          });
          return { reply: text };
        }),
        catchError(() =>
          of({ reply: 'Error fetching customers from the backend.' })
        )
      );
    }

    // ---- List of all accounts ----
    if (
      userMsg.includes('account') ||
      userMsg.includes('compte') ||
      userMsg.includes('liste')
    ) {
      return this.http.get<any[]>(this.accountsUrl).pipe(
        map(accounts => {
          if (!accounts || accounts.length === 0) {
            return { reply: 'No bank accounts found in the database.' };
          }
          let text = 'Here are all the bank accounts:\n';
          accounts.forEach(acc => {
            text += `• Account ID: ${acc.id} | Balance: ${acc.balance}\n`;
          });
          return { reply: text };
        }),
        catchError(() =>
          of({ reply: 'Error fetching accounts from the backend.' })
        )
      );
    }

    // ---- Default / fallback ----
    let botReply =
      "Hello! You can ask me for:\n" +
      "- 'List of customers'\n" +
      "- 'List of accounts'\n" +
      "- 'Client 1'\n" +
      "- 'Accounts of client 1'";

    if (userMsg.includes('hello') || userMsg.includes('hi')) {
      botReply = 'Hello Salma! Welcome to E-Bank Portal 👋';
    }

    return of({ reply: botReply }).pipe(delay(300));
  }
}
