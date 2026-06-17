import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { SessionHistoryItem } from '../../models/format.models';

@Component({
  selector: 'app-history-panel',
  imports: [DatePipe],
  templateUrl: './history-panel.html',
  styleUrl: './history-panel.css',
})
export class HistoryPanelComponent {
  @Input({ required: true }) history: SessionHistoryItem[] = [];
  @Output() readonly restore = new EventEmitter<SessionHistoryItem>();
}
