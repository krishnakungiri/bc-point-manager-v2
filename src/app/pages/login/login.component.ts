import { Component } from '@angular/core';
import { DataService } from '../../services/data.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  template: `
    <div class="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-950 p-4">
      <mat-card class="w-full max-w-md p-6">
        <div class="text-center mb-6">
           <h1 class="text-2xl font-bold text-blue-600">BC Point Manager</h1>
        </div>
        <form (submit)="onLogin($event)" class="space-y-4">
           <mat-form-field appearance="outline" class="w-full">
             <mat-label>Username</mat-label>
             <input matInput [(ngModel)]="username" name="username" required>
           </mat-form-field>
           <mat-form-field appearance="outline" class="w-full">
             <mat-label>Password</mat-label>
             <input matInput type="password" [(ngModel)]="password" name="password" required>
           </mat-form-field>
           <button mat-flat-button color="primary" class="w-full !py-6" type="submit" [disabled]="loading">
             {{ loading ? 'Logging in...' : 'Login' }}
           </button>
           <div class="text-center text-xs text-gray-500 mt-4">
             Default: admin / admin
           </div>
        </form>
      </mat-card>
    </div>
  `
})
export class LoginComponent {
  username = '';
  password = '';
  loading = false;

  constructor(private dataService: DataService, private router: Router) {}

  async onLogin(e: Event) {
    e.preventDefault();
    this.loading = true;
    await this.dataService.login(this.username, this.password);
    this.loading = false;
  }
}
