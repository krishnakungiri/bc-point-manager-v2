import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, firstValueFrom } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';

export interface Customer {
  id: string;
  name: string;
  mobile?: string;
  aadhaar?: string;
  pan?: string;
  address?: string;
  createdAt: string;
}

export interface Transaction {
  id: string;
  customerName: string;
  type: 'CASH_IN' | 'CASH_OUT';
  category: 'DMT' | 'AEPS' | 'GENERAL';
  mode: 'CASH' | 'BANK';
  amount: number;
  commission: number;
  description: string;
  date: string;
}

@Injectable({
  providedIn: 'root'
})
export class DataService {
  private apiUrl = 'http://localhost:5000/api';
  private tokenKey = 'bc_point_auth_token';

  // State Subjects
  private customersSubject = new BehaviorSubject<Customer[]>([]);
  public customers$ = this.customersSubject.asObservable();

  private transactionsSubject = new BehaviorSubject<Transaction[]>([]);
  public transactions$ = this.transactionsSubject.asObservable();

  private isLoggedInSubject = new BehaviorSubject<boolean>(!!localStorage.getItem(this.tokenKey));
  public isLoggedIn$ = this.isLoggedInSubject.asObservable();

  constructor(private http: HttpClient, private snackBar: MatSnackBar) {
    if (this.isLoggedInSubject.value) {
      this.refreshData();
    }
  }

  private getHeaders() {
    const token = localStorage.getItem(this.tokenKey);
    return { Authorization: `Bearer ${token}` };
  }

  async login(username: string, password: string): Promise<boolean> {
    try {
      const res: any = await firstValueFrom(this.http.post(`${this.apiUrl}/auth/login`, { username, password }));
      if (res && res.token) {
        localStorage.setItem(this.tokenKey, res.token);
        this.isLoggedInSubject.next(true);
        this.refreshData();
        return true;
      }
    } catch (e) {
      this.snackBar.open('Login Failed', 'Close', { duration: 3000 });
    }
    return false;
  }

  logout() {
    localStorage.removeItem(this.tokenKey);
    this.isLoggedInSubject.next(false);
  }

  async refreshData() {
    this.fetchCustomers();
  }

  // --- Customers ---
  async fetchCustomers() {
    try {
      // Mocking response structure handling as per original logic
      const res: any = await firstValueFrom(this.http.get(`${this.apiUrl}/dashboard`, { headers: this.getHeaders() }));
      if (res && res.customers) {
        // Map _id to id if needed
        const mapped = res.customers.map((c: any) => ({ ...c, id: c._id || c.id }));
        this.customersSubject.next(mapped);
      }
    } catch (e) { console.error(e); }
  }

  async addCustomer(customer: Partial<Customer>) {
    try {
      const res: any = await firstValueFrom(this.http.post(`${this.apiUrl}/customers`, customer, { headers: this.getHeaders() }));
      const newCust = { ...res, id: res._id };
      this.customersSubject.next([newCust, ...this.customersSubject.value]);
      this.snackBar.open('Customer Added', 'OK', { duration: 3000 });
    } catch (e) {
      this.snackBar.open('Failed to add customer', 'Close', { duration: 3000 });
    }
  }

  async deleteCustomer(id: string) {
    try {
      await firstValueFrom(this.http.delete(`${this.apiUrl}/customers/${id}`, { headers: this.getHeaders() }));
      this.customersSubject.next(this.customersSubject.value.filter(c => c.id !== id));
      this.snackBar.open('Customer Deleted', 'OK', { duration: 3000 });
    } catch (e) { console.error(e); }
  }

  // --- Transactions ---
  async getTransactions(page: number, limit: number, category?: string, search?: string) {
    let params = new HttpParams().set('page', page).set('limit', limit);
    if (category) params = params.set('category', category);
    if (search) params = params.set('search', search);

    return firstValueFrom(this.http.get<any>(`${this.apiUrl}/transactions`, { headers: this.getHeaders(), params }));
  }

  async addTransaction(tx: Partial<Transaction>) {
    await firstValueFrom(this.http.post(`${this.apiUrl}/transactions`, tx, { headers: this.getHeaders() }));
  }

  async deleteTransactions(ids: string[]) {
    await firstValueFrom(this.http.post(`${this.apiUrl}/transactions/bulk-delete`, { ids }, { headers: this.getHeaders() }));
  }
}
