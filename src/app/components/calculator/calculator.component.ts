import { Component } from '@angular/core';

@Component({
  selector: 'app-calculator',
  template: `
    <!-- Toggle Button -->
    <button *ngIf="!isOpen" (click)="isOpen = true" 
      class="fixed top-24 right-4 z-40 h-12 w-12 rounded-full bg-blue-600 text-white shadow-xl flex items-center justify-center hover:scale-110 transition-transform">
      <mat-icon>calculate</mat-icon>
    </button>

    <!-- Calc Body -->
    <div *ngIf="isOpen" class="fixed top-20 right-4 z-50 w-72 bg-white dark:bg-gray-800 shadow-2xl rounded-2xl p-4 border dark:border-gray-700 animate-in zoom-in-95">
       <div class="flex justify-between items-center mb-4">
          <span class="font-bold text-gray-700 dark:text-gray-200">Calculator</span>
          <button mat-icon-button (click)="isOpen = false" color="warn"><mat-icon>close</mat-icon></button>
       </div>

       <div class="bg-gray-100 dark:bg-black/50 p-4 rounded-xl mb-4 text-right">
          <div class="text-xs text-gray-500 h-4">{{ expression }}</div>
          <div class="text-3xl font-mono font-bold text-gray-800 dark:text-white truncate">{{ display }}</div>
       </div>

       <div class="grid grid-cols-4 gap-2">
          <button mat-flat-button color="warn" (click)="handlePress('C')" class="min-w-0">C</button>
          <button mat-stroked-button (click)="handlePress('BS')" class="min-w-0 flex items-center justify-center"><mat-icon class="!w-4 !h-4 text-sm">backspace</mat-icon></button>
          <button mat-stroked-button (click)="handlePress('%')" class="min-w-0">%</button>
          <button mat-stroked-button color="primary" (click)="handlePress('/')" class="min-w-0">÷</button>

          <button mat-stroked-button *ngFor="let n of ['7','8','9']" (click)="handlePress(n)" class="min-w-0 font-bold">{{n}}</button>
          <button mat-stroked-button color="primary" (click)="handlePress('*')" class="min-w-0">×</button>

          <button mat-stroked-button *ngFor="let n of ['4','5','6']" (click)="handlePress(n)" class="min-w-0 font-bold">{{n}}</button>
          <button mat-stroked-button color="primary" (click)="handlePress('-')" class="min-w-0">-</button>

          <button mat-stroked-button *ngFor="let n of ['1','2','3']" (click)="handlePress(n)" class="min-w-0 font-bold">{{n}}</button>
          <button mat-stroked-button color="primary" (click)="handlePress('+')" class="min-w-0">+</button>

          <button mat-stroked-button (click)="handlePress('0')" class="col-span-2 font-bold">0</button>
          <button mat-stroked-button (click)="handlePress('.')">.</button>
          <button mat-flat-button color="primary" (click)="handlePress('=')">=</button>
       </div>
    </div>
  `
})
export class CalculatorComponent {
  isOpen = false;
  display = '0';
  expression = '';

  handlePress(val: string) {
    if (val === 'C') {
      this.display = '0';
      this.expression = '';
    } else if (val === 'BS') {
      if (this.display.length <= 1) this.display = '0';
      else this.display = this.display.slice(0, -1);
    } else if (val === '=') {
      try {
        // Safe evaluation would be better, but keeping parity with original logic
        const res = eval(this.expression + this.display);
        this.display = String(res);
        this.expression = '';
      } catch {
        this.display = 'Error';
      }
    } else if (['+','-','*','/'].includes(val)) {
      this.expression += this.display + val;
      this.display = '0';
    } else {
      this.display = this.display === '0' ? val : this.display + val;
    }
  }
}
