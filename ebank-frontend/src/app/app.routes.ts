import { Routes } from '@angular/router';
import { ChatBoxComponent } from './components/chat-box/chat-box';
import { AccountComponent } from './components/account/account';
import { CustomerComponent } from './components/customer/customer';

export const routes: Routes = [
  { path: '', component: ChatBoxComponent },
  { path: 'customers', component: CustomerComponent },
  { path: 'accounts', component: AccountComponent },
  { path: '**', redirectTo: '' }
];
