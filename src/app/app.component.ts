import { Component, HostBinding } from '@angular/core';
import { DataService } from './services/data.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-root',
  template: `
    <div class="flex h-screen" *ngIf="isLoggedIn$ | async; else loginTpl">
      <!-- Sidebar -->
      <mat-sidenav-container class="w-full h-full bg-gray-100 dark:bg-gray-900">
        <mat-sidenav #sidenav mode="side" opened class="w-64 border-r dark:border-gray-700 bg-white dark:bg-gray-800">
           <div class="p-6 border-b dark:border-gray-700">
             <h2 class="text-2xl font-black text-blue-600">BC<span class="text-gray-800 dark:text-white">Point</span></h2>
           </div>
           <mat-nav-list>
             <a mat-list-item routerLink="/" routerLinkActive="bg-blue-50 text-blue-600">
               <lucide-icon name="layout-dashboard" class="mr-3"></lucide-icon> Dashboard
             </a>
             <a mat-list-item routerLink="/transactions" routerLinkActive="bg-blue-50 text-blue-600">
               <lucide-icon name="arrow-right-left" class="mr-3"></lucide-icon> Transactions
             </a>
             <a mat-list-item routerLink="/customers" routerLinkActive="bg-blue-50 text-blue-600">
               <lucide-icon name="users" class="mr-3"></lucide-icon> Customers
             </a>
             <a mat-list-item (click)="logout()">
                <lucide-icon name="log-out" class="mr-3 text-red-500"></lucide-icon> <span class="text-red-500">Logout</span>
             </a>
           </mat-nav-list>
        </mat-sidenav>

        <mat-sidenav-content class="bg-gray-100 dark:bg-gray-900 flex flex-col">
          <!-- Toolbar -->
          <mat-toolbar class="bg-white dark:bg-gray-800 border-b dark:border-gray-700 !sticky !top-0 z-10 px-6 flex justify-between">
             <div class="flex items-center">
                <button mat-icon-button (click)="sidenav.toggle()" class="mr-2 md:hidden"><mat-icon>menu</mat-icon></button>
                <span class="text-sm text-gray-500">{{ today | date:'fullDate' }}</span>
             </div>
             <div class="flex items-center gap-4">
               <button mat-icon-button (click)="toggleTheme()">
                 <lucide-icon [name]="isDark ? 'sun' : 'moon'"></lucide-icon>
               </button>
             </div>
          </mat-toolbar>

          <!-- Content -->
          <div class="p-6 flex-1 overflow-auto">
             <router-outlet></router-outlet>
          </div>
        </mat-sidenav-content>
      </mat-sidenav-container>
      
      <!-- Widgets -->
      <app-calculator></app-calculator>
    </div>

    <ng-template #loginTpl>
       <app-login></app-login>
    </ng-template>
  `,
  styles: []
})
export class AppComponent {
  isLoggedIn$ = this.dataService.isLoggedIn$;
  today = new Date();
  isDark = false;

  constructor(public dataService: DataService, private router: Router) {}

  toggleTheme() {
    this.isDark = !this.isDark;
    if (this.isDark) {
      document.body.classList.add('dark', 'dark-theme');
    } else {
      document.body.classList.remove('dark', 'dark-theme');
    }
  }

  logout() {
    this.dataService.logout();
  }
}
