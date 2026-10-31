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

    if (userMsg.includes('compte') && userMsg.match(/[a-zA-Z0-9\-]{8,}/)) {
      const words = message.split(' ');
      const accountId = words.find(w => w.length > 5);

      if (accountId) {
        return this.http.get<any>(`${this.accountsUrl}/${accountId}`).pipe(
          map(acc => {
            if (!acc) return { reply: `Account not found.` };
            let text = `Here is the details for Account ID: ${acc.id}\n`;
            text += `• Balance: ${acc.balance}\n`;
            if (acc.customer) {
              text += `• Customer: ${acc.customer.name || acc.customer.firstname} (Email: ${acc.customer.email})\n`;
            }
            return { reply: text };
          }),
          catchError(() => of({ reply: `Sorry, account with ID ${accountId} was not found.` }))
        );
      }
    }

    if ((userMsg.includes('client') || userMsg.includes('customer')) && userMsg.match(/\d+/)) {
      const matches = userMsg.match(/\d+/);
      const customerId = matches ? matches[0] : null;

      if (customerId) {
        return this.http.get<any>(`${this.customersUrl}/${customerId}`).pipe(
          map(cust => {
            if (!cust) return { reply: `Customer not found.` };
            let text = `Here is the details for Customer #${cust.id}:\n`;
            text += `• Name: ${cust.name || cust.firstname}\n`;
            text += `• Email: ${cust.email}\n`;
            return { reply: text };
          }),
          catchError(() => of({ reply: `Sorry, customer with ID ${customerId} was not found.` }))
        );
      }
    }

    if (userMsg.includes('client') || userMsg.includes('customer')) {
      return this.http.get<any[]>(this.customersUrl).pipe(
        map(customers => {
          if (!customers || customers.length === 0) return { reply: "No customers found." };
          let text = "Here are all the customers:\n";
          customers.forEach(c => {
            text += `• ID: ${c.id} | Name: ${c.name || c.firstname} | Email: ${c.email}\n`;
          });
          return { reply: text };
        }),
        catchError(() => of({ reply: "Error fetching customers from backend." }))
      );
    }
    if (userMsg.includes('account') || userMsg.includes('compte') || userMsg.includes('liste')) {
      return this.http.get<any[]>(this.accountsUrl).pipe(
        map(accounts => {
          if (!accounts || accounts.length === 0) return { reply: "No accounts found." };
          let text = "Here are all the bank accounts:\n";
          accounts.forEach(acc => {
            text += `• ID: ${acc.id} | Balance: ${acc.balance}\n`;
          });
          return { reply: text };
        }),
        catchError(() => of({ reply: "Error fetching accounts from backend." }))
      );
    }

    let botReply = "Hello! You can ask for:\n- 'liste des clients'\n- 'liste des comptes'\n- 'client 1'\n- 'compte [ID]'";
    if (userMsg.includes('hello') || userMsg.includes('hi')) {
      botReply = "Hello Salma! Welcome to E-Bank Portal ";
    }

    return of({ reply: botReply }).pipe(delay(300));
  }
}
