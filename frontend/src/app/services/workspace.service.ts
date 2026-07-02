import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { AuthService } from './auth.service';

export interface Project {
  id: number;
  title: string;
  current_text: string;
  created_at: string;
  updated_at: string;
  characters: Character[];
  world_notes: WorldNote[];
}

export interface Character {
  id?: number;
  project?: number;
  name: string;
  age: string;
  archetype: string;
  motivation: string;
  secret: string;
  defining_flaw: string;
  avatar_index: number;
}

export interface WorldNote {
  id?: number;
  project?: number;
  location_details: string;
  flora_fauna: string;
  magic_system: string;
}

export interface StorySeed {
  id: number;
  setting: string;
  protagonist: string;
  inciting_incident: string;
}

export interface GeneratedPrompt {
  prompt: string;
  setting: string;
  protagonist: string;
  inciting_incident: string;
  index: number;
}

@Injectable({ providedIn: 'root' })
export class WorkspaceService {
  private readonly apiBase: string;

  constructor(
    private readonly http: HttpClient,
    auth: AuthService
  ) {
    this.apiBase = auth.apiBase;
  }

  private headers() {
    const token = localStorage.getItem('accessToken') ?? '';
    return { Authorization: `Bearer ${token}` };
  }

  listProjects(): Observable<Project[]> {
    return this.http.get<Project[]>(`${this.apiBase}/projects/`, { headers: this.headers() });
  }

  createProject(title = 'Untitled Masterpiece'): Observable<Project> {
    return this.http.post<Project>(
      `${this.apiBase}/projects/`,
      { title, current_text: '' },
      { headers: this.headers() }
    );
  }

  updateProject(id: number, data: Partial<Project>): Observable<Project> {
    return this.http.patch<Project>(`${this.apiBase}/projects/${id}/`, data, {
      headers: this.headers(),
    });
  }

  listCharacters(projectId: number): Observable<Character[]> {
    return this.http.get<Character[]>(`${this.apiBase}/characters/?project=${projectId}`, {
      headers: this.headers(),
    });
  }

  createCharacter(projectId: number, character: Character): Observable<Character> {
    return this.http.post<Character>(
      `${this.apiBase}/characters/`,
      { ...character, project: projectId },
      { headers: this.headers() }
    );
  }

  updateCharacter(id: number, character: Partial<Character>): Observable<Character> {
    return this.http.patch<Character>(`${this.apiBase}/characters/${id}/`, character, {
      headers: this.headers(),
    });
  }

  listWorldNotes(projectId: number): Observable<WorldNote[]> {
    return this.http.get<WorldNote[]>(`${this.apiBase}/world-notes/?project=${projectId}`, {
      headers: this.headers(),
    });
  }

  createWorldNote(projectId: number, note: WorldNote): Observable<WorldNote> {
    return this.http.post<WorldNote>(
      `${this.apiBase}/world-notes/`,
      { ...note, project: projectId },
      { headers: this.headers() }
    );
  }

  updateWorldNote(id: number, note: Partial<WorldNote>): Observable<WorldNote> {
    return this.http.patch<WorldNote>(`${this.apiBase}/world-notes/${id}/`, note, {
      headers: this.headers(),
    });
  }

  listStorySeeds(): Observable<StorySeed[]> {
    return this.http.get<StorySeed[]>(`${this.apiBase}/story-prompts/`, {
      headers: this.headers(),
    });
  }

  generatePrompt(randomSeed: boolean, carbon: number): Observable<GeneratedPrompt> {
    return this.http.get<GeneratedPrompt>(
      `${this.apiBase}/story-prompts/generate/?random_seed=${randomSeed}&carbon=${carbon}`,
      { headers: this.headers() }
    );
  }

  exportText(text: string, type: string, title = 'FormatLab Export'): Observable<Blob> {
    return this.http
      .post(
        `${this.apiBase}/export/`,
        { text, type, title },
        { headers: this.headers(), responseType: 'blob' }
      )
      .pipe(tap((blob) => this.downloadBlob(blob, `output.${type}`)));
  }

  private downloadBlob(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    URL.revokeObjectURL(url);
  }
}
