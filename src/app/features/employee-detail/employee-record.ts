import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { EmployeeService } from '../../services/employee.service';
import { EmployeeHeader } from '../../shared/employee-header/employee-header';

@Component({
  selector: 'app-employee-record',
  imports: [DatePipe, EmployeeHeader, MatButtonModule, MatCardModule, RouterLink],
  host: { class: 'karyawan-page' },
  templateUrl: './employee-record.html',
  styleUrl: './employee-record.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeeRecord {
  private readonly route = inject(ActivatedRoute);
  private readonly employeeService = inject(EmployeeService);
  private readonly username = toSignal(
    this.route.paramMap.pipe(map(params => params.get('username'))),
    { initialValue: this.route.snapshot.paramMap.get('username') },
  );
  private readonly rupiah = new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  protected readonly employee = computed(() => {
    const username = this.username();
    return username ? this.employeeService.getByUsername(username) : undefined;
  });

  protected formatSalary(salary: number): string {
    return `Rp. ${this.rupiah.format(salary)}`;
  }
}
