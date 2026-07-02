import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../services/i18n.service';
import { Character, CustomField, WorkspaceService } from '../../services/workspace.service';
import { filterNameHints } from '../../utils/character-name.util';
import { truncateText } from '../../utils/storyline.util';

@Component({
  selector: 'app-character-lab-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './character-lab-page.component.html',
  styleUrl: './character-lab-page.component.scss',
})
export class CharacterLabPageComponent implements OnInit {
  readonly createPlaceholderSrc = 'assets/character-create-placeholder.png';

  characters: Character[] = [];
  projectId: number | null = null;
  expandedId: number | 'new' | null = null;
  loading = true;
  loadError = '';
  saveError = '';
  uploadingPhoto = false;

  name = '';
  photoUrl = '';
  storyPreview = '';
  customFields: CustomField[] = [];
  editingCharacterId: number | null = null;

  nameSuggestions: string[] = [];
  showNameSuggestions = false;

  readonly customPresets = [
    { labelKey: 'charAge' },
    { labelKey: 'charAbilities' },
    { labelKey: 'charLineage' },
    { labelKey: 'charArchetype' },
    { labelKey: 'charMotivation' },
    { labelKey: 'charSecret' },
    { labelKey: 'charFlaw' },
  ];

  constructor(
    readonly i18n: I18nService,
    private readonly workspace: WorkspaceService
  ) {}

  ngOnInit(): void {
    this.reloadCharacters();
  }

  t(key: string): string {
    return this.i18n.t(key);
  }

  preview(text: string): string {
    if (!text?.trim()) {
      return '';
    }
    const snippet = truncateText(text, 200);
    return snippet.endsWith('...') ? snippet : `${snippet}...`;
  }

  photo(character: Character): string {
    return this.workspace.characterPhoto(character);
  }

  editorPhoto(): string {
    return this.workspace.characterPhoto({
      ...this.workspace.emptyCharacter(),
      photo_url: this.photoUrl,
    });
  }

  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }

    this.uploadingPhoto = true;
    this.saveError = '';
    this.workspace.uploadCharacterPhoto(file).subscribe({
      next: (result) => {
        this.photoUrl = result.url;
        this.uploadingPhoto = false;
      },
      error: (error) => {
        this.uploadingPhoto = false;
        this.saveError = this.formatError(error);
      },
    });
    input.value = '';
  }

  openCreate(): void {
    this.expandedId = 'new';
    this.editingCharacterId = null;
    this.name = '';
    this.photoUrl = '';
    this.storyPreview = '';
    this.customFields = [];
    this.saveError = '';
    this.hideNameSuggestions();
  }

  openEdit(character: Character): void {
    this.expandedId = character.id ?? null;
    this.editingCharacterId = character.id ?? null;
    this.name = character.name ?? '';
    this.photoUrl = character.photo_url ?? '';
    this.storyPreview = character.story_preview ?? '';
    this.customFields = this.buildCustomFields(character);
    this.saveError = '';
    this.hideNameSuggestions();
  }

  closeEditor(): void {
    this.expandedId = null;
    this.hideNameSuggestions();
  }

  onNameInput(): void {
    this.nameSuggestions = filterNameHints(this.name);
    this.showNameSuggestions = this.nameSuggestions.length > 0;
  }

  selectNameSuggestion(value: string): void {
    this.name = value;
    this.hideNameSuggestions();
  }

  hideNameSuggestions(): void {
    this.showNameSuggestions = false;
    this.nameSuggestions = [];
  }

  saveCharacter(): void {
    this.saveError = '';
    const payload: Partial<Character> = {
      name: this.name.trim(),
      photo_url: this.photoUrl.trim(),
      story_preview: truncateText(this.storyPreview, 200),
      custom_fields: this.customFields.filter((field) => field.heading.trim() || field.text.trim()),
      age: '',
      archetype: '',
      abilities: '',
      lineage: '',
      motivation: '',
      secret: '',
      defining_flaw: '',
      avatar_index: 0,
    };

    this.workspace.ensureProject().subscribe({
      next: (project) => {
        this.projectId = project.id;
        const request$ =
          this.expandedId === 'new'
            ? this.workspace.createCharacter(project.id, payload)
            : this.editingCharacterId
              ? this.workspace.updateCharacter(this.editingCharacterId, payload)
              : null;

        if (!request$) {
          return;
        }

        request$.subscribe({
          next: () => {
            this.closeEditor();
            this.reloadCharacters(project.id);
          },
          error: (error) => {
            this.saveError = this.formatError(error);
          },
        });
      },
      error: (error) => {
        this.saveError = this.formatError(error);
      },
    });
  }

  deleteCharacter(id: number | undefined): void {
    if (!id || !this.projectId) return;
    this.workspace.deleteCharacter(id).subscribe({
      next: () => {
        this.closeEditor();
        this.reloadCharacters(this.projectId!);
      },
      error: () => {
        this.saveError = this.t('characterSaveError');
      },
    });
  }

  addCustomField(heading = ''): void {
    this.customFields = [...this.customFields, { heading, text: '' }];
  }

  addPresetField(labelKey: string): void {
    const heading = this.t(labelKey);
    if (this.customFields.some((field) => field.heading === heading)) {
      return;
    }
    this.addCustomField(heading);
  }

  removeCustomField(index: number): void {
    this.customFields = this.customFields.filter((_, i) => i !== index);
  }

  trackByIndex(index: number): number {
    return index;
  }

  private reloadCharacters(projectId?: number): void {
    const load = (id: number) => {
      this.workspace.listCharacters(id).subscribe({
        next: (characters) => {
          this.projectId = id;
          this.characters = characters;
          this.loading = false;
          this.loadError = '';
        },
        error: () => {
          this.loading = false;
          this.loadError = this.t('characterLoadError');
        },
      });
    };

    if (projectId) {
      load(projectId);
      return;
    }

    this.workspace.ensureProject().subscribe({
      next: (project) => load(project.id),
      error: () => {
        this.loading = false;
        this.loadError = this.t('characterLoadError');
      },
    });
  }

  private buildCustomFields(character: Character): CustomField[] {
    const custom = [...(character.custom_fields ?? [])];
    const legacyFields: Array<{ key: keyof Character; labelKey: string }> = [
      { key: 'age', labelKey: 'charAge' },
      { key: 'abilities', labelKey: 'charAbilities' },
      { key: 'lineage', labelKey: 'charLineage' },
      { key: 'archetype', labelKey: 'charArchetype' },
      { key: 'motivation', labelKey: 'charMotivation' },
      { key: 'secret', labelKey: 'charSecret' },
      { key: 'defining_flaw', labelKey: 'charFlaw' },
    ];

    for (const field of legacyFields) {
      const value = character[field.key];
      if (typeof value === 'string' && value.trim()) {
        const heading = this.t(field.labelKey);
        if (!custom.some((item) => item.heading === heading)) {
          custom.push({ heading, text: value });
        }
      }
    }

    return custom;
  }

  private formatError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const body = error.error;
      if (typeof body === 'string' && body.trim()) {
        return body;
      }
      if (body?.detail) {
        const detail = String(body.detail);
        if (detail.toLowerCase().includes('token')) {
          return this.t('sessionExpired');
        }
        return detail;
      }
      if (error.status === 401) {
        return this.t('sessionExpired');
      }
      const first = Object.values(body ?? {})[0];
      if (Array.isArray(first) && first.length) {
        return String(first[0]);
      }
      if (first) {
        return String(first);
      }
      return `${this.t('characterSaveError')} (${error.status})`;
    }
    return this.t('characterSaveError');
  }
}
