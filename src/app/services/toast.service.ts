import { Injectable, signal } from '@angular/core';
import { timer } from 'rxjs';

export interface ToastMessage {
  text: string;
  classname?: string;
}

@Injectable({
  providedIn: 'root',
})
export class ToastService {
  private readonly messages = signal<readonly ToastMessage[]>([]);
  readonly toasts = this.messages.asReadonly();

  show(text: string, options: Partial<ToastMessage> = {}) {
    const toast = { text, ...options };
    this.messages.update(messages => [...messages, toast]);

    timer(3000).subscribe(() => {
      this.messages.update(messages => messages.filter(item => item !== toast));
    });
  }
}
