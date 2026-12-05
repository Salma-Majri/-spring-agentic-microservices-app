import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CustomerService } from '../../services/customer.service';
import { Customer } from '../../models/customer.model';

@Component({
  selector: 'app-customer',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './customer.html',
  styleUrls: ['./customer.css']
})
export class CustomerComponent implements OnInit {
  // List to store all customers retrieved from the backend
  customers: Customer[] = [];

  // Reactive form for handling customer input and validation
  customerForm!: FormGroup;

  // Global error message displayed on the UI if something goes wrong
  errorMessage: string = '';

  // Loading indicator for HTTP requests
  loading: boolean = false;

  // State variables for managing Edit (Update) mode and form visibility
  isEditMode: boolean = false;
  showForm: boolean = false;
  currentCustomerId: number | null = null;

  constructor(private customerService: CustomerService, private fb: FormBuilder) { }

  ngOnInit(): void {
    // Initialize the reactive form with validation rules
    this.customerForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]]
    });

    // Load the customer list when the component starts
    this.loadCustomers();
  }

  // Method to fetch all customers from the backend service
  loadCustomers(): void {
    this.loading = true;
    this.customerService.getCustomers().subscribe({
      next: (data: Customer[]) => {
        this.customers = data;
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Error loading customers', err);
        this.errorMessage = 'Failed to load the customer list from the server.';
        this.loading = false;
      }
    });
  }

  // Open the form in "Add" mode
  openAddForm(): void {
    this.isEditMode = false;
    this.customerForm.reset();
    this.showForm = true;
  }

  // Unified method to save (either create a new customer or update an existing one)
  saveCustomer(): void {
    if (this.customerForm.invalid) {
      return;
    }

    const customerData: Customer = this.customerForm.value;

    if (this.isEditMode && this.currentCustomerId !== null) {
      // Update case (PUT request to the backend)
      this.customerService.updateCustomer(this.currentCustomerId, customerData).subscribe({
        next: (updatedCustomer: Customer) => {
          // Update the local list to reflect changes
          this.customers = this.customers.map(c => c.id === updatedCustomer.id ? updatedCustomer : c);
          this.cancelEdit();
        },
        error: (err: any) => {
          console.error('Error updating customer', err);
          this.errorMessage = 'Failed to update the customer.';
        }
      });
    } else {
      // Create case (POST request to the backend)
      this.customerService.saveCustomer(customerData).subscribe({
        next: (createdCustomer: Customer) => {
          this.customers.push(createdCustomer); // Add new customer to local list
          this.cancelEdit();                    // Hide form and reset
        },
        error: (err: any) => {
          console.error('Error adding customer', err);
          this.errorMessage = 'Failed to save the customer.';
        }
      });
    }
  }

  // Prepare the form for editing an existing customer by populating its values
  prepareEdit(customer: Customer): void {
    this.isEditMode = true;
    this.showForm = true;
    this.currentCustomerId = customer.id || null;
    this.customerForm.patchValue({
      name: customer.name,
      email: customer.email
    });
  }

  // Cancel edit/add mode, hide the form, and reset inputs
  cancelEdit(): void {
    this.isEditMode = false;
    this.showForm = false;
    this.currentCustomerId = null;
    this.customerForm.reset();
  }

  // Method to delete a customer by their ID
  deleteCustomer(id: number | undefined): void {
    if (id === undefined) return;

    if (confirm('Are you sure you want to delete this customer?')) {
      this.customerService.deleteCustomer(id).subscribe({
        next: () => {
          // Filter out the deleted customer from local display
          this.customers = this.customers.filter(c => c.id !== id);
        },
        error: (err: any) => {
          console.error('Error during deletion', err);
          this.errorMessage = 'Failed to delete this customer.';
        }
      });
    }
  }
}
