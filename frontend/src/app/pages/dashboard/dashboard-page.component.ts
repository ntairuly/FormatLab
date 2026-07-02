import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../services/i18n.service';

interface DashboardTile {
  key: string;
  route: string;
  image: string;
}

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard-page.component.html',
  styleUrl: './dashboard-page.component.scss',
})
export class DashboardPageComponent {
  readonly tiles: DashboardTile[] = [
    {
      key: 'tileCharacterLab',
      route: '/character-lab',
      image: 'https://picsum.photos/seed/formatlab-characters/640/420',
    },
    {
      key: 'tileStoryline',
      route: '/storyline',
      image: 'https://picsum.photos/seed/formatlab-storyline/640/420',
    },
    {
      key: 'tileChapter',
      route: '/chapter',
      image: 'https://picsum.photos/seed/formatlab-chapter/640/420',
    },
  ];

  constructor(readonly i18n: I18nService) {}

  t(key: string): string {
    return this.i18n.t(key);
  }
}
