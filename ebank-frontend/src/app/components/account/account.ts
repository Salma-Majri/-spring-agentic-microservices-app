import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AccountService } from '../../services/account.service';
import { CustomerService } from '../../services/customer.service';
import { BankAccount } from '../../models/account.model';
import { Customer } from '../../models/customer.model';

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './account.html',
  styleUrls: ['./account.css']
})
export class AccountComponent implements OnInit {
  accounts: BankAccount[] = [];
  customers: Customer[] = [];
  accountForm!: FormGroup;
  errorMessage: string = '';
  loading: boolean = false;

  isEditMode: boolean = false;
  showForm: boolean = false;
  currentAccountId: string | null = null;

  constructor(
    private accountService: AccountService,
    private customerService: CustomerService,
    private fb: FormBuilder
  ) { }

  ngOnInit(): void {
    this.accountForm = this.fb.group({
      balance: ['', [Validators.required, Validators.min(0)]],
      type: ['CURRENT_ACCOUNT', Validators.required],
      customerId: ['', [Validators.required, Validators.min(1)]]
    });

    this.loadData();
  }

  // Fetch both customers and accounts, then map customer names by ID
  loadData(): void {
    this.loading = true;

    this.customerService.getCustomers().subscribe({
      next: (custs: Customer[]) => {
        this.customers = custs;

        this.accountService.getAccounts().subscribe({
          next: (accs: BankAccount[]) => {
            this.accounts = accs.map(acc => {
              const foundCust = this.customers.find(c => c.id === acc.customerId);
              return {
                ...acc,
                customerName: foundCust ? foundCust.name : 'Unknown Customer'
              };
            });
            this.loading = false;
          },
          error: (err) => {
            console.error('Error loading accounts', err);
            this.errorMessage = 'Failed to load bank accounts from the server.';
            this.loading = false;
          }
        });
      },
      error: (err) => {
        console.error('Error loading customers', err);
        this.errorMessage = 'Failed to load customer records for mapping.';
        this.loading = false;
      }
    });
  }

  openAddForm(): void {
    this.isEditMode = false;
    this.accountForm.reset({ type: 'CURRENT_ACCOUNT' });
    this.showForm = true;
  }

  saveAccount(): void {
    if (this.accountForm.invalid) return;

    const accountData: BankAccount = this.accountForm.value;

    if (this.isEditMode && this.currentAccountId !== null) {
      this.accountService.updateAccount(this.currentAccountId, accountData).subscribe({
        next: () => {
          this.loadData();
          this.cancelEdit();
        },
        error: (err) => {
          console.error('Error updating account', err);
          this.errorMessage = 'Failed to update the bank account.';
        }
      });
    } else {
      this.accountService.saveAccount(accountData).subscribe({
        next: () => {
          this.loadData();
          this.cancelEdit();
        },
        error: (err) => {
          console.error('Error creating account', err);
          this.errorMessage = 'Failed to create the bank account.';
        }
      });
    }
  }

  prepareEdit(account: BankAccount): void {
    this.isEditMode = true;
    this.showForm = true;
    this.currentAccountId = account.id;
    this.accountForm.patchValue({
      balance: account.balance,
      type: account.type,
      customerId: account.customerId
    });
  }

  cancelEdit(): void {
    this.isEditMode = false;
    this.showForm = false;
    this.currentAccountId = null;
    this.accountForm.reset();
  }

  deleteAccount(id: string | undefined): void {
    if (!id) return;

    if (confirm('Are you sure you want to delete this bank account?')) {
      this.accountService.deleteAccount(id).subscribe({
        next: () => {
          this.accounts = this.accounts.filter(a => a.id !== id);
        },
        error: (err) => {
          console.error('Error deleting account', err);
          this.errorMessage = 'Failed to delete this bank account.';
        }
      });
    }
  }
}
