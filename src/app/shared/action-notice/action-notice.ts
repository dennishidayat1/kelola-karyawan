import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

export interface ActionNoticeMessage {
  action: 'edit' | 'delete';
  text: string;
}

@Component({
  selector: 'app-action-notice',
  imports: [MatButtonModule, MatCardModule, MatIconModule],
  host: { class: 'd-block' },
  template: `
    <div class="visually-hidden" role="status">
      @if (notice(); as message) {
        @for (announcement of [message]; track announcement) {
          <span>{{ announcement.text }}</span>
        }
      }
    </div>

    @if (notice(); as message) {
      <mat-card appearance="outlined" class="notice mb-3"
                [class.notice-delete]="message.action === 'delete'">
        <div class="d-flex align-items-center justify-content-between gap-2 px-3 py-2">
          <span class="d-flex align-items-center gap-2">
            <mat-icon fontSet="material-symbols-outlined" aria-hidden="true">
              {{ message.action === 'edit' ? 'edit_note' : 'delete' }}
            </mat-icon>
            <span>{{ message.text }}</span>
          </span>
          <button mat-icon-button type="button" aria-label="Dismiss notification"
                  (click)="dismiss.emit()">
            <mat-icon fontSet="material-symbols-outlined">close</mat-icon>
          </button>
        </div>
      </mat-card>
    }
  `,
  styleUrl: './action-notice.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActionNotice {
  readonly notice = input.required<ActionNoticeMessage | null>();
  readonly dismiss = output<void>();
}