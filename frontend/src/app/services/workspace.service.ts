import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, switchMap, tap } from 'rxjs';
import { AuthService } from './auth.service';
import { DEFAULT_CHARACTER_PHOTO, resolveCharacterPhoto } from '../utils/character-photo.util';

export interface CustomField {
  heading: string;
  text: string;
}

export interface Character {
  id?: number;
  project?: number;
  name: string;
  story_preview: string;
  photo_url: string;
  age: string;
  archetype: string;
  abilities: string;
  lineage: string;
  motivation: string;
  secret: string;
  defining_flaw: string;
  avatar_index: number;
  custom_fields: CustomField[];
}

export interface CharacterReference {
  id: number;
  name: string;
  story_preview: string;
  photo_url: string;
  age: string;
  archetype: string;
  abilities: string;
  lineage: string;
  custom_fields: CustomField[];
}

export interface Project {
  id: number;
  title: string;
  current_text: string;
  created_at: string;
  updated_at: string;
  characters: Character[];
  world_notes: WorldNote[];
}

export interface WorldNote {
  id?: number;
  project?: number;
  location_details: string;
  flora_fauna: string;
  magic_system: string;
}

export interface StoryNode {
  id?: number;
  project?: number;
  chapter_number: number;
  title: string;
  short_description: string;
  body_text: string;
  image_url: string;
  shape: 'rect' | 'oval';
  pos_x: number;
  pos_y: number;
  width: number;
  height: number;
  expanded: boolean;
  character_ids: number[];
}

export interface StoryEdge {
  id?: number;
  project?: number;
  source: number;
  target: number;
  source_anchor: string;
  target_anchor: string;
  edge_type: 'sequential' | 'simultaneous';
}

export interface StoryNote {
  id?: number;
  project?: number;
  node: number | null;
  pos_x: number;
  pos_y: number;
  text: string;
}

@Injectable({ providedIn: 'root' })
export class WorkspaceService {
  private readonly apiBase: string;
  private cachedProjectId: number | null = null;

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

  private mediaBase(): string {
    return this.apiBase.replace(/\/api\/?$/, '');
  }

  ensureProject(): Observable<Project> {
    if (this.cachedProjectId) {
      return this.http
        .get<Project>(`${this.apiBase}/projects/${this.cachedProjectId}/`, {
          headers: this.headers(),
        })
        .pipe(
          catchError(() => {
            this.cachedProjectId = null;
            return this.bootstrapProject();
          })
        );
    }
    return this.bootstrapProject();
  }

  private bootstrapProject(): Observable<Project> {
    return this.listProjects().pipe(
      switchMap((projects) => {
        if (projects.length) {
          this.cachedProjectId = projects[0].id;
          return this.http.get<Project>(`${this.apiBase}/projects/${projects[0].id}/`, {
            headers: this.headers(),
          });
        }
        return this.createProject().pipe(
          tap((project) => {
            this.cachedProjectId = project.id;
          })
        );
      })
    );
  }

  listProjects(): Observable<Project[]> {
    return this.http
      .get<Project[] | { results: Project[] }>(`${this.apiBase}/projects/`, { headers: this.headers() })
      .pipe(map((response) => (Array.isArray(response) ? response : response.results ?? [])));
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

  listReusableCharacters(): Observable<CharacterReference[]> {
    return this.ensureProject().pipe(
      switchMap((project) =>
        this.http.get<CharacterReference[]>(`${this.apiBase}/characters/?project=${project.id}`, {
          headers: this.headers(),
        })
      )
    );
  }

  uploadCharacterPhoto(file: File): Observable<{ url: string }> {
    const formData = new FormData();
    formData.append('photo', file);
    return this.http.post<{ url: string }>(`${this.apiBase}/uploads/character-photo/`, formData, {
      headers: this.headers(),
    });
  }

  createCharacter(projectId: number, character: Partial<Character>): Observable<Character> {
    const payload = {
      name: character.name ?? '',
      story_preview: character.story_preview ?? '',
      photo_url: character.photo_url ?? '',
      age: character.age ?? '',
      archetype: character.archetype ?? '',
      abilities: character.abilities ?? '',
      lineage: character.lineage ?? '',
      motivation: character.motivation ?? '',
      secret: character.secret ?? '',
      defining_flaw: character.defining_flaw ?? '',
      avatar_index: character.avatar_index ?? 0,
      custom_fields: character.custom_fields ?? [],
      project: projectId,
    };
    return this.http.post<Character>(`${this.apiBase}/characters/`, payload, {
      headers: this.headers(),
    });
  }

  updateCharacter(id: number, character: Partial<Character>): Observable<Character> {
    return this.http.patch<Character>(`${this.apiBase}/characters/${id}/`, character, {
      headers: this.headers(),
    });
  }

  deleteCharacter(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiBase}/characters/${id}/`, { headers: this.headers() });
  }

  listStoryNodes(projectId: number): Observable<StoryNode[]> {
    return this.http.get<StoryNode[]>(`${this.apiBase}/story-nodes/?project=${projectId}`, {
      headers: this.headers(),
    });
  }

  createStoryNode(projectId: number, node: Partial<StoryNode>): Observable<StoryNode> {
    return this.http.post<StoryNode>(
      `${this.apiBase}/story-nodes/`,
      { ...this.emptyStoryNode(), ...node, project: projectId },
      { headers: this.headers() }
    );
  }

  updateStoryNode(id: number, node: Partial<StoryNode>): Observable<StoryNode> {
    return this.http.patch<StoryNode>(`${this.apiBase}/story-nodes/${id}/`, node, {
      headers: this.headers(),
    });
  }

  deleteStoryNode(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiBase}/story-nodes/${id}/`, { headers: this.headers() });
  }

  listStoryEdges(projectId: number): Observable<StoryEdge[]> {
    return this.http.get<StoryEdge[]>(`${this.apiBase}/story-edges/?project=${projectId}`, {
      headers: this.headers(),
    });
  }

  createStoryEdge(projectId: number, edge: Partial<StoryEdge>): Observable<StoryEdge> {
    return this.http.post<StoryEdge>(
      `${this.apiBase}/story-edges/`,
      { ...edge, project: projectId },
      { headers: this.headers() }
    );
  }

  deleteStoryEdge(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiBase}/story-edges/${id}/`, { headers: this.headers() });
  }

  listStoryNotes(projectId: number): Observable<StoryNote[]> {
    return this.http.get<StoryNote[]>(`${this.apiBase}/story-notes/?project=${projectId}`, {
      headers: this.headers(),
    });
  }

  createStoryNote(projectId: number, note: Partial<StoryNote>): Observable<StoryNote> {
    return this.http.post<StoryNote>(
      `${this.apiBase}/story-notes/`,
      { pos_x: 0, pos_y: 0, text: '', node: null, ...note, project: projectId },
      { headers: this.headers() }
    );
  }

  updateStoryNote(id: number, note: Partial<StoryNote>): Observable<StoryNote> {
    return this.http.patch<StoryNote>(`${this.apiBase}/story-notes/${id}/`, note, {
      headers: this.headers(),
    });
  }

  deleteStoryNote(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiBase}/story-notes/${id}/`, { headers: this.headers() });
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

  emptyCharacter(): Character {
    return {
      name: '',
      story_preview: '',
      photo_url: '',
      age: '',
      archetype: '',
      abilities: '',
      lineage: '',
      motivation: '',
      secret: '',
      defining_flaw: '',
      avatar_index: 0,
      custom_fields: [],
    };
  }

  emptyStoryNode(): StoryNode {
    return {
      chapter_number: 1,
      title: 'Untitled Chapter',
      short_description: '',
      body_text: '',
      image_url: '',
      shape: 'rect',
      pos_x: 120,
      pos_y: 120,
      width: 200,
      height: 110,
      expanded: false,
      character_ids: [],
    };
  }

  truncatePreview(text: string, max = 200): string {
    if (!text) return '';
    return text.length > max ? `${text.slice(0, max)}...` : text;
  }

  characterPhoto(character: Character): string {
    return resolveCharacterPhoto(character.photo_url, this.mediaBase());
  }

  defaultCharacterPhoto(): string {
    return DEFAULT_CHARACTER_PHOTO;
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
