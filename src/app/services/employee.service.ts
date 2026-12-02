import { Injectable, signal } from '@angular/core';
import { Employee } from '../models/employee.model';
import { EMPLOYEES } from '../data/mock-employee';

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  private readonly collection = signal<readonly Employee[]>(EMPLOYEES.map(employee => new Employee(employee)));
  readonly employees = this.collection.asReadonly();

  getByUsername(username: string): Employee | undefined {
    return this.employees().find(employee => employee.username === username);
  }

  add(employee: Employee): void {
    this.collection.update(employees => {
      if (employees.some(item => item.username === employee.username)) {
        throw new Error('Username already exists');
      }
      return [...employees, new Employee(employee)];
    });
  }
}
