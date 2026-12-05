export interface BankAccount {
  id: string;
  createdAt?: string;
  balance: number;
  type: string;
  customerId: number;
  customerName?: string;
}
