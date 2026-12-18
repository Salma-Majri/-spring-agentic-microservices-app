import { Routes } from '@angular/router';
import { ChatBoxComponent } from './components/chat-box/chat-box';
import { AccountComponent } from './components/account/account';
import { CustomerComponent } from './components/customer/customer';
import { CreditDashboardComponent } from './components/credit-dashboard/credit-dashboard';

export const routes: Routes = [
  { path: '', component: ChatBoxComponent },
  { path: 'credits', component: CreditDashboardComponent },
  { path: '**', redirectTo: '' }
];
