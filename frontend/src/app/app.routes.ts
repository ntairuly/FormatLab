import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './guards/auth.guard';
import { ShellComponent } from './layout/shell/shell.component';
import { AuthPageComponent } from './pages/auth/auth-page.component';
import { ChapterPageComponent } from './pages/chapter/chapter-page.component';
import { CharacterLabPageComponent } from './pages/character-lab/character-lab-page.component';
import { DashboardPageComponent } from './pages/dashboard/dashboard-page.component';
import { StorylinePageComponent } from './pages/storyline/storyline-page.component';

export const routes: Routes = [
  {
    path: '',
    component: ShellComponent,
    children: [
      { path: '', redirectTo: 'auth', pathMatch: 'full' },
      { path: 'auth', component: AuthPageComponent, canActivate: [guestGuard] },
      { path: 'dashboard', component: DashboardPageComponent, canActivate: [authGuard] },
      { path: 'character-lab', component: CharacterLabPageComponent, canActivate: [authGuard] },
      { path: 'storyline', component: StorylinePageComponent, canActivate: [authGuard] },
      { path: 'chapter', component: ChapterPageComponent, canActivate: [authGuard] },
      { path: 'workspace', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'workspace/plot', redirectTo: 'storyline', pathMatch: 'full' },
      { path: 'workspace/characters', redirectTo: 'character-lab', pathMatch: 'full' },
      { path: 'workspace/knowledge', redirectTo: 'dashboard', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
