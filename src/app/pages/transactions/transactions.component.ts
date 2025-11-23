
import { Component, OnInit, ViewChild } from '@angular/core';
import { DataService, Transaction } from '../../services/data.service';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { SelectionModel } from '@angular/cdk/collections';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-transactions',
  template: `
    <div class="flex flex-col gap-4">
      <mat-card>
        <mat-tab-group (selectedTabChange)="tabChanged($event)">
          <mat-tab label="DMT"></mat-tab>
          <mat-tab label="AEPS"></mat-tab>
          <mat-tab label="GENERAL"></mat-tab>
        </mat-tab-group>
        <div class="p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
           <div class="flex gap-2 w-full md:w-auto">
             <button mat-stroked-button color="warn" *ngIf="selection.hasValue()" (click)="deleteSelected()">
                Delete ({{selection.selected.length}})
             </button>
             <button mat-stroked-button (click)="exportCSV()">Export CSV</button>
           </div>
           <mat-form-field appearance="outline" class="w-full md:w-64" subscriptSizing="dynamic">
              <mat-label>Search Transactions</mat-label>
              <input matInput (keyup)="applyFilter($event)" placeholder="Name or Desc">
              <mat-icon matSuffix>search</mat-icon>
           </mat-form-field>
        </div>
      </mat-card>

      <div class="mat-elevation-z2 rounded-lg overflow-hidden bg-white dark:bg-gray-800">
         <table mat-table [dataSource]="dataSource" class="w-full">
            
            <!-- Checkbox Column -->
            <ng-container matColumnDef="select">
              <th mat-header-cell *matHeaderCellDef>
                <mat-checkbox (change)="$event ? toggleAllRows() : null"
                              [checked]="selection.hasValue() && isAllSelected()"
                              [indeterminate]="selection.hasValue() && !isAllSelected()">
                </mat-checkbox>
              </th>
              <td mat-cell *matCellDef="let row">
                <mat-checkbox (click)="$event.stopPropagation()"
                              (change)="$event ? selection.toggle(row) : null"
                              [checked]="selection.isSelected(row)">
                </mat-checkbox>
              </td>
            </ng-container>

            <ng-container matColumnDef="date">
              <th mat-header-cell *matHeaderCellDef> Date </th>
              <td mat-cell *matCellDef="let element"> 
                <div class="flex flex-col">
                   <span class="font-bold text-xs">{{ element.date | date:'shortDate' }}</span>
                   <span class="text-[10px] text-gray-500">{{ element.date | date:'shortTime' }}</span>
                </div>
              </td>
            </ng-container>

            <ng-container matColumnDef="customerName">
              <th mat-header-cell *matHeaderCellDef> Customer </th>
              <td mat-cell *matCellDef="let element"> {{element.customerName}} </td>
            </ng-container>

            <ng-container matColumnDef="type">
               <th mat-header-cell *matHeaderCellDef> Type </th>
               <td mat-cell *matCellDef="let element">
                  <span class="px-2 py-1 rounded text-xs font-bold" 
                     [class.bg-green-100]="element.type === 'CASH_IN'" [class.text-green-700]="element.type === 'CASH_IN'"
                     [class.bg-red-100]="element.type === 'CASH_OUT'" [class.text-red-700]="element.type === 'CASH_OUT'">
                     {{ element.type === 'CASH_IN' ? 'CREDIT' : 'DEBIT' }}
                  </span>
               </td>
            </ng-container>

            <ng-container matColumnDef="amount">
              <th mat-header-cell *matHeaderCellDef> Amount </th>
              <td mat-cell *matCellDef="let element" class="font-bold"> ₹{{element.amount}} </td>
            </ng-container>

            <ng-container matColumnDef="commission">
              <th mat-header-cell *matHeaderCellDef> Comm. </th>
              <td mat-cell *matCellDef="let element" class="text-green-600 text-xs"> +₹{{element.commission}} </td>
            </ng-container>

            <ng-container matColumnDef="actions">
               <th mat-header-cell *matHeaderCellDef> Actions </th>
               <td mat-cell *matCellDef="let element">
                  <button mat-icon-button color="primary"><mat-icon>print</mat-icon></button>
                  <button mat-icon-button color="warn"><mat-icon>delete</mat-icon></button>
               </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;" (click)="selection.toggle(row)"></tr>
         </table>

         <mat-paginator [length]="totalLength"
                        [pageSize]="10"
                        [pageSizeOptions]="[5, 10, 25]"
                        (page)="onPageChange($event)">
         </mat-paginator>
      </div>
    </div>
  `
})
export class TransactionsComponent implements OnInit {
  displayedColumns: string[] = ['select', 'date', 'customerName', 'type', 'amount', 'commission', 'actions'];
  dataSource = new MatTableDataSource<Transaction>([]);
  selection = new SelectionModel<Transaction>(true, []);
  totalLength = 0;
  activeCategory = 'DMT';
  searchQuery = '';

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  constructor(private dataService: DataService) {}

  ngOnInit() {
    this.loadData();
  }

  async loadData(page = 1, limit = 10) {
    const res: any = await this.dataService.getTransactions(page, limit, this.activeCategory, this.searchQuery);
    if (res) {
      this.dataSource.data = res.transactions;
      this.totalLength = res.totalTransactions;
    }
  }

  tabChanged(e: any) {
    const tabs = ['DMT', 'AEPS', 'GENERAL'];
    this.activeCategory = tabs[e.index];
    this.paginator.firstPage();
    this.loadData();
  }

  onPageChange(e: PageEvent) {
    this.loadData(e.pageIndex + 1, e.pageSize);
  }

  applyFilter(event: Event) {
    this.searchQuery = (event.target as HTMLInputElement).value;
    this.loadData(1, this.paginator.pageSize);
  }

  isAllSelected() {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.data.length;
    return numSelected === numRows;
  }

  toggleAllRows() {
    if (this.isAllSelected()) {
      this.selection.clear();
      return;
    }
    this.selection.select(...this.dataSource.data);
  }

  async deleteSelected() {
    if(confirm(`Delete ${this.selection.selected.length} transactions?`)) {
       const ids = this.selection.selected.map(t => t.id);
       await this.dataService.deleteTransactions(ids);
       this.selection.clear();
       this.loadData(this.paginator.pageIndex + 1, this.paginator.pageSize);
    }
  }

  exportCSV() {
    const data = this.dataSource.data.map(t => ({
      Date: t.date,
      Customer: t.customerName,
      Category: t.category,
      Type: t.type,
      Amount: t.amount,
      Commission: t.commission
    }));
    // CSV logic (simplified)
    console.log('Exporting', data);
    alert("Export logic triggered in console");
  }
}
