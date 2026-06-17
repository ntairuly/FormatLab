import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FontStyle, Mode, ProcessingOptions } from '../../models/format.models';

@Component({
  selector: 'app-mode-panel',
  imports: [CommonModule, FormsModule],
  templateUrl: './mode-panel.html',
  styleUrl: './mode-panel.css',
})
export class ModePanelComponent {
  @Input({ required: true }) mode: Mode = 'creative';
  @Input({ required: true }) action = 'smart-punctuation';
  @Input({ required: true }) availableActions: string[] = [];
  @Input({ required: true }) options!: ProcessingOptions;

  @Output() readonly modeChange = new EventEmitter<Mode>();
  @Output() readonly actionChange = new EventEmitter<string>();
  @Output() readonly optionsChange = new EventEmitter<ProcessingOptions>();

  readonly fontStyles: FontStyle[] = ['plain', 'serif', 'sans', 'monospace'];

  updateOption<K extends keyof ProcessingOptions>(key: K, value: ProcessingOptions[K]): void {
    this.optionsChange.emit({ ...this.options, [key]: value });
  }
}
