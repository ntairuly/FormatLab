import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../services/i18n.service';
import { WorkspaceService } from '../../services/workspace.service';
import { adaptiveNodeSize } from '../../utils/storyline.util';

@Component({
  selector: 'app-chapter-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './chapter-page.component.html',
  styleUrl: './chapter-page.component.scss',
})
export class ChapterPageComponent implements OnInit {
  projectId: number | null = null;
  chapterNumber = 1;
  title = '';
  shortDescription = '';
  body = '';
  imageUrl = '';
  saved = false;

  constructor(
    readonly i18n: I18nService,
    private readonly workspace: WorkspaceService
  ) {}

  ngOnInit(): void {
    this.workspace.ensureProject().subscribe((project) => {
      this.projectId = project.id;
      this.chapterNumber = (project.characters?.length ?? 0) + 1;
    });
  }

  t(key: string): string {
    return this.i18n.t(key);
  }

  saveChapter(): void {
    if (!this.projectId) return;
    const size = adaptiveNodeSize(this.title || 'Untitled', this.chapterNumber, this.shortDescription);
    this.workspace
      .createStoryNode(this.projectId, {
        chapter_number: this.chapterNumber,
        title: this.title || `Chapter ${this.chapterNumber}`,
        short_description: this.shortDescription,
        body_text: this.body,
        image_url: this.imageUrl || `https://picsum.photos/seed/formatlab-ch-${this.chapterNumber}/120/80`,
        width: size.width,
        height: size.height,
        pos_x: 100,
        pos_y: 100 + this.chapterNumber * 20,
      })
      .subscribe(() => {
        this.saved = true;
        this.chapterNumber += 1;
        this.title = '';
        this.shortDescription = '';
        this.body = '';
        this.imageUrl = '';
        setTimeout(() => (this.saved = false), 2500);
      });
  }
}
