import { Component, ChangeDetectionStrategy, ViewChild } from '@angular/core';
import { DataService, Customer } from '../../services/data.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { BehaviorSubject, combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';

@Component({
  selector: 'app-customers',
  template: `
    <div class="h-[calc(100vh-140px)] flex flex-col gap-4">
       <!-- Header -->
       <div class="flex justify-between items-center">
          <h2 class="text-2xl font-bold">Customer Master</h2>
          <div class="flex gap-2">
             <mat-form-field appearance="outline" subscriptSizing="dynamic" class="w-64">
                <mat-icon matPrefix>search</mat-icon>
                <input matInput placeholder="Search..." (keyup)="search($event)">
             </mat-form-field>
             <button mat-flat-button color="primary" (click)="showForm = true">
                <mat-icon>add</mat-icon> Add Customer
             </button>
          </div>
       </div>

       <!-- Form Overlay -->
       <div *ngIf="showForm" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <mat-card class="w-full max-w-md">
             <mat-card-header class="border-b pb-2 mb-4 flex justify-between">
                <mat-card-title>Add New Customer</mat-card-title>
                <button mat-icon-button (click)="showForm = false"><mat-icon>close</mat-icon></button>
             </mat-card-header>
             <mat-card-content>
                <form [formGroup]="custForm" (ngSubmit)="onSubmit()" class="flex flex-col gap-3">
                   <mat-form-field appearance="outline">
                      <mat-label>Full Name</mat-label>
                      <input matInput formControlName="name" required>
                      <mat-error *ngIf="custForm.get('name')?.hasError('required')">Name is required</mat-error>
                   </mat-form-field>

                   <mat-form-field appearance="outline">
                      <mat-label>Mobile Number</mat-label>
                      <input matInput formControlName="mobile" type="tel" maxlength="10">
                      <mat-error *ngIf="custForm.get('mobile')?.hasError('pattern')">Must be exactly 10 digits</mat-error>
                   </mat-form-field>

                   <div class="grid grid-cols-2 gap-2">
                     <mat-form-field appearance="outline">
                        <mat-label>Aadhaar</mat-label>
                        <input matInput formControlName="aadhaar" maxlength="12">
                        <mat-error *ngIf="custForm.get('aadhaar')?.hasError('pattern')">Must be 12 digits</mat-error>
                     </mat-form-field>

                     <mat-form-field appearance="outline">
                        <mat-label>PAN Number</mat-label>
                        <input matInput formControlName="pan" maxlength="10" style="text-transform:uppercase">
                        <mat-error *ngIf="custForm.get('pan')?.hasError('pattern')">Invalid Format (e.g. ABCDE1234F)</mat-error>
                     </mat-form-field>
                   </div>

                   <mat-form-field appearance="outline">
                      <mat-label>Address</mat-label>
                      <input matInput formControlName="address">
                   </mat-form-field>

                   <div class="flex gap-2 pt-2">
                      <button mat-button type="button" (click)="showForm = false" class="flex-1">Cancel</button>
                      <button mat-flat-button color="primary" type="submit" class="flex-1" [disabled]="custForm.invalid">Save</button>
                   </div>
                </form>
             </mat-card-content>
          </mat-card>
       </div>

       <!-- Virtual Scroll Grid -->
       <cdk-virtual-scroll-viewport itemSize="220" class="flex-1 border rounded-lg bg-gray-50 dark:bg-gray-900/50 custom-scrollbar">
          <div *cdkVirtualFor="let row of rows$ | async" class="flex gap-4 p-4 justify-center">
              <mat-card *ngFor="let c of row" class="w-full md:w-[350px] h-[200px] hover:shadow-lg transition-shadow relative group">
                 <div class="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button mat-icon-button color="warn" (click)="delete(c.id)"><mat-icon>delete</mat-icon></button>
                 </div>
                 <mat-card-content class="p-4 flex flex-col h-full justify-between">
                    <div class="flex items-center gap-3">
                       <div class="h-10 w-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                          {{ c.name.charAt(0) }}
                       </div>
                       <div>
                          <div class="font-bold text-lg truncate">{{ c.name }}</div>
                          <div class="text-sm text-gray-500">{{ c.mobile || 'No Mobile' }}</div>
                       </div>
                    </div>
                    <div class="text-sm space-y-1 text-gray-600 dark:text-gray-300 mt-2">
                       <div class="flex justify-between border-b pb-1"><span>AADHAAR:</span> <span>{{ c.aadhaar || '--' }}</span></div>
                       <div class="flex justify-between border-b pb-1"><span>PAN:</span> <span class="uppercase">{{ c.pan || '--' }}</span></div>
                       <div class="flex justify-between"><span>City:</span> <span class="truncate w-24 text-right">{{ c.address || '--' }}</span></div>
                    </div>
                 </mat-card-content>
              </mat-card>
              <!-- Fillers for empty slots in row -->
              <div *ngIf="row.length < 3" class="w-full md:w-[350px]"></div>
              <div *ngIf="row.length < 2" class="w-full md:w-[350px]"></div>
          </div>
          <div *ngIf="(filteredCustomers$ | async)?.length === 0" class="flex justify-center items-center h-full text-gray-400">
             No Customers Found
          </div>
       </cdk-virtual-scroll-viewport>
    </div>
  `,
  styles: [`
    cdk-virtual-scroll-viewport { height: 100%; width: 100%; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CustomersComponent {
  showForm = false;
  custForm: FormGroup;
  searchQuery = new BehaviorSubject<string>('');
  
  filteredCustomers$ = combineLatest([this.dataService.customers$, this.searchQuery]).pipe(
    map(([customers, query]) => {
      const q = query.toLowerCase();
      return customers.filter(c => c.name.toLowerCase().includes(q) || c.mobile?.includes(q) || c.aadhaar?.includes(q));
    })
  );

  // Group items into chunks of 3 for grid-like virtual scroll
  rows$ = this.filteredCustomers$.pipe(
    map(customers => {
      const rows = [];
      for (let i = 0; i < customers.length; i += 3) {
        rows.push(customers.slice(i, i + 3));
      }
      return rows;
    })
  );

  constructor(public dataService: DataService, private fb: FormBuilder) {
    this.custForm = this.fb.group({
      name: ['', Validators.required],
      mobile: ['', [Validators.pattern(/^\d{10}$/)]],
      aadhaar: ['', [Validators.pattern(/^\d{12}$/)]],
      pan: ['', [Validators.pattern(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/)]],
      address: ['']
    });
  }

  search(e: any) {
    this.searchQuery.next(e.target.value);
  }

  onSubmit() {
    if (this.custForm.valid) {
      this.dataService.addCustomer(this.custForm.value);
      this.showForm = false;
      this.custForm.reset();
    }
  }

  delete(id: string) {
    if(confirm('Delete this customer?')) {
      this.dataService.deleteCustomer(id);
    }
  }
}
