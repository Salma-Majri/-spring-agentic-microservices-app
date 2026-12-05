import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BankAccount } from '../models/account.model';

@Injectable({
  providedIn: 'root'
})
export class AccountService {
  // Pointing to API Gateway routing to the account service
  private apiUrl = 'http://localhost:9999/EBANK-SERVICE/accounts';

  constructor(private http: HttpClient) { }

  public getAccounts(): Observable<BankAccount[]> {
    return this.http.get<BankAccount[]>(this.apiUrl);
  }

  public saveAccount(account: BankAccount): Observable<BankAccount> {
    return this.http.post<BankAccount>(this.apiUrl, account);
  }

  public updateAccount(id: string, account: BankAccount): Observable<BankAccount> {
    return this.http.put<BankAccount>(`${this.apiUrl}/${id}`, account);
  }

  public deleteAccount(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
