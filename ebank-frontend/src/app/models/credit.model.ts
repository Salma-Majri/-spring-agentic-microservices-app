export type CreditStatus = 'EN_ATTENTE' | 'ACCEPTEE' | 'REFUSEE';

export interface CreditRequest {
  id?: number;
  reference: string;
  customerId: number;
  customerUsername?: string;
  amount: number;
  durationMonths: number;
  status: CreditStatus;
  decisionReason?: string;
  channel?: 'ANGULAR' | 'TELEGRAM';
  createdAt: string;
  decidedAt?: string;
}

export interface NotificationItem {
  id: number;
  customerId: number;
  reference?: string;
  message: string;
  read: boolean;
  createdAt?: string;
}
