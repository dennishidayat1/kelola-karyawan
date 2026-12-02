import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { NgClass } from '@angular/common';
import { ToastService } from '../../../app/services/toast.service';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [NgClass, MatCardModule],
  templateUrl: './toast.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./toast.scss'],
})
export class ToastComponent {
  protected readonly toasts = inject(ToastService).toasts;
}
