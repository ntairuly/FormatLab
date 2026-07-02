import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Subject, debounceTime, takeUntil } from 'rxjs';
import { I18nService } from '../../services/i18n.service';
import { Character, WorkspaceService, WorldNote } from '../../services/workspace.service';
import {
  LAYOUT_PRESETS,
  TEMPLATE_MARKDOWN,
  generateStoryPrompt,
} from '../../utils/story-prompt.util';

@Component({
  selector: 'app-workspace-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './workspace-page.component.html',
  styleUrl: './workspace-page.component.scss',
})
export class WorkspacePageComponent implements OnInit, OnDestroy {
  activeSection = 'workspace';
  layoutPreset = 'classic';
  editorText = '';
  storyPrompt = '';
  randomSeed = true;
  carbonCount = 100;
  loading = true;

  character: Character = this.emptyCharacter();
  worldNote: WorldNote = this.emptyWorldNote();
  expandedAccordions: Record<string, boolean> = {
    location: true,
    flora: false,
    magic: false,
  };

  readonly layoutPresets = LAYOUT_PRESETS;
  readonly templates = [
    { key: 'scene', labelKey: 'templateScene', icon: '🔀' },
    { key: 'dialogue', labelKey: 'templateDialogue', icon: '💬' },
    { key: 'chapter', labelKey: 'templateChapter', icon: '📈' },
  ];

  private projectId: number | null = null;
  private characterId: number | null = null;
  private worldNoteId: number | null = null;
  private storySeeds: { setting: string; protagonist: string; inciting_incident: string }[] = [];
  private readonly editorSave$ = new Subject<string>();
  private readonly characterSave$ = new Subject<void>();
  private readonly worldSave$ = new Subject<void>();
  private readonly destroy$ = new Subject<void>();

  constructor(
    readonly i18n: I18nService,
    private readonly workspace: WorkspaceService,
    private readonly route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.route.data.pipe(takeUntil(this.destroy$)).subscribe((data) => {
      this.activeSection = (data['section'] as string) ?? 'workspace';
    });

    this.editorSave$
      .pipe(debounceTime(600), takeUntil(this.destroy$))
      .subscribe((text) => this.persistEditor(text));

    this.characterSave$
      .pipe(debounceTime(500), takeUntil(this.destroy$))
      .subscribe(() => this.persistCharacter());

    this.worldSave$
      .pipe(debounceTime(500), takeUntil(this.destroy$))
      .subscribe(() => this.persistWorldNote());

    this.bootstrapWorkspace();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  t(key: string): string {
    return this.i18n.t(key);
  }

  onEditorChange(): void {
    this.editorSave$.next(this.editorText);
  }

  onCharacterChange(): void {
    this.characterSave$.next();
  }

  onWorldChange(): void {
    this.worldSave$.next();
  }

  toggleAccordion(key: string): void {
    this.expandedAccordions[key] = !this.expandedAccordions[key];
  }

  regeneratePrompt(): void {
    if (this.storySeeds.length) {
      this.storyPrompt = generateStoryPrompt(this.storySeeds, this.randomSeed, this.carbonCount);
      return;
    }
    this.workspace.generatePrompt(this.randomSeed, this.carbonCount).subscribe((result) => {
      this.storyPrompt = result.prompt;
    });
  }

  onRandomSeedChange(): void {
    this.regeneratePrompt();
  }

  onCarbonChange(): void {
    if (!this.randomSeed) {
      this.regeneratePrompt();
    }
  }

  selectAvatar(index: number): void {
    this.character.avatar_index = index;
    this.onCharacterChange();
  }

  applyTemplate(key: string): void {
    const template = TEMPLATE_MARKDOWN[key];
    if (!template) {
      return;
    }
    const separator = this.editorText.trim() ? '\n\n' : '';
    this.editorText = `${this.editorText}${separator}${template}`;
    this.onEditorChange();
  }

  setLayoutPreset(id: string): void {
    this.layoutPreset = id;
  }

  exportDocument(type: string): void {
    const text = this.editorText || this.storyPrompt;
    this.workspace.exportText(text, type).subscribe();
  }

  exportStory(type: string): void {
    this.workspace.exportText(this.storyPrompt, type, 'Story Starter').subscribe();
  }

  isFocused(widget: string): boolean {
    if (this.activeSection === 'workspace') {
      return true;
    }
    const map: Record<string, string> = {
      plot: 'story',
      characters: 'character',
      knowledge: 'world',
    };
    return map[this.activeSection] === widget;
  }

  private bootstrapWorkspace(): void {
    this.workspace.listStorySeeds().subscribe({
      next: (seeds) => {
        this.storySeeds = seeds;
        this.regeneratePrompt();
      },
      error: () => this.regeneratePrompt(),
    });

    this.workspace.listProjects().subscribe({
      next: (projects) => {
        if (projects.length) {
          this.hydrateProject(projects[0]);
          return;
        }
        this.workspace.createProject().subscribe((project) => this.hydrateProject(project));
      },
      error: () => {
        this.loading = false;
      },
    });
  }

  private hydrateProject(project: {
    id: number;
    current_text: string;
    characters: Character[];
    world_notes: WorldNote[];
  }): void {
    this.projectId = project.id;
    this.editorText = project.current_text;
    if (project.characters.length) {
      this.character = { ...project.characters[0] };
      this.characterId = project.characters[0].id ?? null;
    } else {
      this.workspace.createCharacter(this.projectId, this.emptyCharacter()).subscribe((created) => {
        this.character = { ...created };
        this.characterId = created.id ?? null;
      });
    }
    if (project.world_notes.length) {
      this.worldNote = { ...project.world_notes[0] };
      this.worldNoteId = project.world_notes[0].id ?? null;
    } else {
      this.workspace.createWorldNote(this.projectId, this.emptyWorldNote()).subscribe((created) => {
        this.worldNote = { ...created };
        this.worldNoteId = created.id ?? null;
      });
    }
    this.loading = false;
  }

  private persistEditor(text: string): void {
    if (!this.projectId) {
      return;
    }
    this.workspace.updateProject(this.projectId, { current_text: text }).subscribe();
  }

  private persistCharacter(): void {
    if (!this.characterId) {
      return;
    }
    this.workspace.updateCharacter(this.characterId, this.character).subscribe();
  }

  private persistWorldNote(): void {
    if (!this.worldNoteId) {
      return;
    }
    this.workspace.updateWorldNote(this.worldNoteId, this.worldNote).subscribe();
  }

  private emptyCharacter(): Character {
    return {
      name: '',
      age: '',
      archetype: '',
      motivation: '',
      secret: '',
      defining_flaw: '',
      avatar_index: 0,
    };
  }

  private emptyWorldNote(): WorldNote {
    return {
      location_details: '',
      flora_fauna: '',
      magic_system: '',
    };
  }
}
