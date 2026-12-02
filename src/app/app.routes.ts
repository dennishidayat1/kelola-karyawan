import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./features/login/login').then(m => m.Login)
  },
  {
    path: 'employees',
    loadComponent: () =>
      import('./features/employee-list/employee-list').then(m => m.EmployeeList)
  },
  {
    path: 'employee/new',
    loadComponent: () => import('./features/add-employee/add-employee').then(m => m.AddEmployee),
  },
  {
    path: 'employee/:username',
    loadComponent: () =>
      import('./features/employee-detail/employee-record').then(m => m.EmployeeRecord),
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];
