import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormField, FormRoot, email, form, maxDate, required, validate } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { Router, RouterLink } from '@angular/router';
import { Employee } from '../../models/employee.model';
import { parseSalary, salaryError } from '../../models/salary';
import { EmployeeService } from '../../services/employee.service';
import { ToastService } from '../../services/toast.service';
import { EmployeeHeader } from '../../shared/employee-header/employee-header';

const groups = ['Design', 'Engineering', 'Finance', 'HR', 'IT', 'Legal', 'Marketing', 'Operations', 'Product', 'Sales'];

@Component({
  selector: 'app-add-employee',
  imports: [
    EmployeeHeader, FormField, FormRoot, RouterLink, MatButtonModule, MatCardModule,
    MatDatepickerModule, MatFormFieldModule, MatIconModule, MatInputModule,
  ],
  providers: [provideNativeDateAdapter()],
  host: { class: 'karyawan-page' },
  templateUrl: './add-employee.html',
  styleUrl: './add-employee.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddEmployee {
  private readonly employeeService = inject(EmployeeService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  protected readonly latestBirthDate = new Date();
  protected readonly groupSearch = signal('');
  protected readonly saveError = signal('');
  private readonly draft = signal({
    username: '',
    email: '',
    firstName: '',
    lastName: '',
    birthDate: null as Date | null,
    basicSalary: '',
    status: '',
    group: '',
    description: null as Date | null,
  });

  protected readonly matchingGroups = computed(() => {
    const search = this.groupSearch().trim().toLowerCase();
    return groups.filter(group => group.toLowerCase().includes(search));
  });

  protected readonly groupOptions = computed(() => {
    const selected = this.draft().group;
    return groups.filter(group => group === selected || this.matchingGroups().includes(group));
  });

  protected readonly employeeForm = form(this.draft, fields => {
    required(fields.username, { message: 'Enter a username.' });
    required(fields.email, { message: 'Enter an email address.' });
    email(fields.email, { message: 'Enter a valid email address.' });
    required(fields.firstName, { message: 'Enter a first name.' });
    required(fields.lastName, { message: 'Enter a last name.' });
    required(fields.birthDate, { message: 'Choose a birth date.' });
    required(fields.basicSalary, { message: 'Enter a salary.' });
    required(fields.status, { message: 'Choose a status.' });
    required(fields.group, { message: 'Choose a group.' });
    required(fields.description, { message: 'Choose a description date.' });

    validate(fields.username, ({ value }) => {
      const username = value().trim().toLowerCase();
      if (!value()) return null;
      if (!username || username === 'new') {
        return { kind: 'username', message: 'Enter a valid username.' };
      }
      const exists = this.employeeService.employees()
        .some(employee => employee.username.toLowerCase() === username);
      return exists ? { kind: 'duplicate', message: 'That username already exists.' } : null;
    });
    validate(fields.firstName, ({ value }) =>
      value() && !value().trim() ? { kind: 'blank', message: 'Enter a first name.' } : null);
    validate(fields.lastName, ({ value }) =>
      value() && !value().trim() ? { kind: 'blank', message: 'Enter a last name.' } : null);
    validate(fields.basicSalary, ({ value }) =>
      value() && parseSalary(value()) === null ? { kind: 'salary', message: salaryError } : null);
    maxDate(fields.birthDate, this.latestBirthDate, { message: 'Choose today or an earlier date.' });
  }, {
    submission: { action: () => this.save() },
  });

  private async save(): Promise<void> {
    this.saveError.set('');
    const draft = this.draft();
    const basicSalary = parseSalary(draft.basicSalary);
    if (basicSalary === null || !draft.birthDate) return;

    try {
      this.employeeService.add(new Employee({
        ...draft,
        username: draft.username.trim(),
        firstName: draft.firstName.trim(),
        lastName: draft.lastName.trim(),
        email: draft.email.trim(),
        basicSalary,
        birthDate: draft.birthDate,
      }));
    } catch (error: unknown) {
      this.saveError.set(error instanceof Error ? error.message : 'Unable to save the employee.');
      return;
    }

    this.toast.show('Employee added successfully.', { classname: 'bg-success text-light' });
    await this.router.navigate(['/employees']);
  }
}
