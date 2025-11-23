import { Component } from '@angular/core';

@Component({
  selector: 'app-dashboard',
  template: `
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
       <mat-card class="bg-gradient-to-br from-green-500 to-emerald-600 text-white">
          <mat-card-header>
            <mat-card-title class="flex items-center gap-2"><lucide-icon name="wallet"></lucide-icon> Cash In Hand</mat-card-title>
          </mat-card-header>
          <mat-card-content class="pt-4">
             <div class="text-4xl font-bold">₹ 0.00</div>
             <p class="text-emerald-100 opacity-80 mt-2">Physical Cash</p>
          </mat-card-content>
       </mat-card>

       <mat-card class="bg-gradient-to-br from-blue-600 to-blue-800 text-white">
          <mat-card-header>
            <mat-card-title class="flex items-center gap-2"><lucide-icon name="building-2"></lucide-icon> Bank Balance</mat-card-title>
          </mat-card-header>
          <mat-card-content class="pt-4">
             <div class="text-4xl font-bold">₹ 0.00</div>
             <p class="text-blue-100 opacity-80 mt-2">Digital Settlement</p>
          </mat-card-content>
       </mat-card>
    </div>
    <div class="mt-8 text-center text-gray-400">
      Charts and recent activity will appear here once data stream is connected.
    </div>
  `
})
export class DashboardComponent {}
