import { NgTemplateOutlet } from '@angular/common';
import { BreakpointObserver } from '@angular/cdk/layout';
import { ChangeDetectionStrategy, Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormField, form } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { Employee } from '../../models/employee.model';
import { parseSalary, salaryError } from '../../models/salary';
import { EmployeeService } from '../../services/employee.service';
import { EmployeeHeader } from '../../shared/employee-header/employee-header';
import { ActionNotice, ActionNoticeMessage } from '../../shared/action-notice/action-notice';

type SortColumn = 'name' | 'username' | 'group' | 'status' | 'salary';
type EmployeeSort = { active: SortColumn; direction: 'asc' | 'desc' };

interface Filters {
  name: string;
  group: string;
  status: string;
  minSalary: string;
  maxSalary: string;
}

const emptyFilters: Filters = { name: '', group: '', status: '', minSalary: '', maxSalary: '' };
const sortColumns: ReadonlyArray<{ id: SortColumn; label: string }> = [
  { id: 'name', label: 'Name' },
  { id: 'username', label: 'Username' },
  { id: 'group', label: 'Group' },
  { id: 'status', label: 'Status' },
  { id: 'salary', label: 'Salary' },
];

@Component({
  selector: 'app-employee-list',
  imports: [
    FormField, NgTemplateOutlet, RouterLink, MatButtonModule,
    MatFormFieldModule, MatIconModule, MatInputModule, MatPaginatorModule,
    MatSortModule, MatTableModule, EmployeeHeader, ActionNotice
  ],
  host: { class: 'karyawan-page' },
  templateUrl: './employee-list.html',
  styleUrl: './employee-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeeList {
  private readonly query = inject(ActivatedRoute).snapshot.queryParamMap;
  private readonly employees = inject(EmployeeService).employees;

  protected readonly notice = signal<ActionNoticeMessage | null>(null);
  private readonly collator = new Intl.Collator('id-ID', { sensitivity: 'base' });
  private readonly rupiah = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 });

  protected readonly compact = toSignal(
    inject(BreakpointObserver).observe('(max-width: 991.98px)').pipe(map(result => result.matches)),
    { initialValue: false },
  );

  protected readonly filters = signal<Filters>({
    name: this.query.get('name') ?? '',
    group: this.query.get('group') ?? '',
    status: this.query.get('status') ?? '',
    minSalary: this.query.get('minSalary') ?? '',
    maxSalary: this.query.get('maxSalary') ?? '',
  });
  protected readonly filterForm = form(this.filters);
  protected readonly groups = computed(() => [...new Set(this.employees().map(employee => employee.group))].sort());
  protected readonly statuses = computed(() => [...new Set(this.employees().map(employee => employee.status))].sort());

  protected readonly sortColumns = sortColumns;
  protected readonly columns = [...sortColumns.map(column => column.id), 'actions'];
  protected readonly sort = signal<EmployeeSort>({ active: 'name', direction: 'asc' });
  protected readonly sortOptions = [
    { active: 'name', direction: 'asc', label: 'Name (A–Z ↑)' },
    { active: 'name', direction: 'desc', label: 'Name (Z–A ↓)' },
    { active: 'group', direction: 'asc', label: 'Group (A–Z ↑)' },
    { active: 'status', direction: 'asc', label: 'Status (Active first ↑)' },
    { active: 'salary', direction: 'desc', label: 'Salary (High–Low ↓)' },
    { active: 'salary', direction: 'asc', label: 'Salary (Low–High ↑)' },
  ] as const;
  protected readonly selectedSort = computed(() => this.sortKey(this.sort()));
  protected readonly extraSortLabel = computed(() => {
    const { active, direction } = this.sort();
    if (this.sortOptions.some(option => this.sortKey(option) === this.selectedSort())) return '';
    const label = sortColumns.find(column => column.id === active)?.label;
    return `${label} ${direction === 'asc' ? '↑' : '↓'}`;
  });

  private readonly chosenPageSize = signal<number | null>(null);
  protected readonly pageSize = computed(() => this.chosenPageSize() ?? (this.compact() ? 5 : 10));
  protected readonly pageSizes = [5, 10, 25];

  private readonly salaryBounds = computed(() => {
    const { minSalary, maxSalary } = this.filters();
    return { min: parseSalary(minSalary), max: parseSalary(maxSalary) };
  });

  protected readonly salaryFilterError = computed(() => {
    const { minSalary, maxSalary } = this.filters();
    const { min, max } = this.salaryBounds();
    if ((minSalary && min === null) || (maxSalary && max === null)) return salaryError;
    return min !== null && max !== null && min > max
      ? 'Maximum salary must be greater than or equal to minimum salary.' : '';
  });

  protected readonly results = computed(() => {
    const { name, group, status } = this.filters();
    const { min, max } = this.salaryBounds();
    const firstName = name.trim().toLowerCase();
    const { active, direction } = this.sort();
    if (this.salaryFilterError()) return [];

    return this.employees().filter(employee =>
      (!firstName || employee.firstName.toLowerCase().includes(firstName)) &&
      (!group || employee.group === group) &&
      (!status || employee.status === status) &&
      (min === null || employee.basicSalary >= min) &&
      (max === null || employee.basicSalary <= max),
    ).sort((left, right) => {
      const comparison = active === 'salary'
        ? left.basicSalary - right.basicSalary
        : this.collator.compare(
            active === 'name' ? this.fullName(left) : left[active],
            active === 'name' ? this.fullName(right) : right[active],
          );
      return direction === 'asc' ? comparison : -comparison;
    });
  });

  protected readonly pageIndex = linkedSignal({
    source: () => ({ filters: this.filters(), pageSize: this.pageSize() }),
    computation: () => 0,
  });

  protected readonly pageRows = computed(() => {
    const size = this.pageSize();
    const start = this.pageIndex() * size;
    return this.results().slice(start, start + size);
  });

  protected readonly pageEnd = computed(() =>
    Math.min((this.pageIndex() + 1) * this.pageSize(), this.results().length));

  protected readonly pageRange = computed(() => {
    const count = this.results().length;
    return count ? `${this.pageIndex() * this.pageSize() + 1}–${this.pageEnd()} of ${count}` : '0 of 0';
  });

  protected readonly detailQuery = computed(() => {
    const filters = this.filters();
    return {
      ...filters,
      name: filters.name || null,
      group: filters.group || null,
      status: filters.status || null,
      minSalary: filters.minSalary || null,
      maxSalary: filters.maxSalary || null,
    };
  });

  protected readonly trackEmployee = (_: number, employee: Employee) => employee.username;

  protected sortKey(sort: EmployeeSort): string {
    return sort.active + ':' + sort.direction;
  }

  protected sortFromSelect(value: string): void {
    const option = this.sortOptions.find(item => this.sortKey(item) === value);
    if (option) this.sort.set({ active: option.active, direction: option.direction });
  }

  protected updateSort(sort: Sort): void {
    const column = this.sortColumns.find(item => item.id === sort.active);
    if (column && sort.direction) {
      this.sort.set({ active: column.id, direction: sort.direction });
    }
  }

  protected changePage(index: number): void {
    this.pageIndex.set(index);
  }

  protected changePageSize(value: string): void {
    const size = Number(value);
    if (this.pageSizes.includes(size)) this.chosenPageSize.set(size);
  }

  protected clearFilters(): void {
    this.filters.set({ ...emptyFilters });
  }

  protected fullName(employee: Employee): string {
    return `${employee.firstName} ${employee.lastName}`;
  }

  protected formatSalary(value: number): string {
    return `Rp ${this.rupiah.format(value)}`;
  }

  protected showAction(action: 'edit' | 'delete', employee: Employee): void {
    const label = action === 'edit' ? 'Edit' : 'Delete';
    this.notice.set({ action, text: `${label} selected for ${this.fullName(employee)}.` });
  }
}
