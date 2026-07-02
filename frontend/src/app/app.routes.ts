import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './guards/auth.guard';
import { ShellComponent } from './layout/shell/shell.component';
import { AuthPageComponent } from './pages/auth/auth-page.component';
import { WorkspacePageComponent } from './pages/workspace/workspace-page.component';

export const routes: Routes = [
  {
    path: '',
    component: ShellComponent,
    children: [
      { path: '', redirectTo: 'auth', pathMatch: 'full' },
      { path: 'auth', component: AuthPageComponent, canActivate: [guestGuard] },
      {
        path: 'workspace',
        component: WorkspacePageComponent,
        canActivate: [authGuard],
        data: { section: 'workspace' },
      },
      {
        path: 'workspace/plot',
        component: WorkspacePageComponent,
        canActivate: [authGuard],
        data: { section: 'plot' },
      },
      {
        path: 'workspace/characters',
        component: WorkspacePageComponent,
        canActivate: [authGuard],
        data: { section: 'characters' },
      },
      {
        path: 'workspace/knowledge',
        component: WorkspacePageComponent,
        canActivate: [authGuard],
        data: { section: 'knowledge' },
      },
    ],
  },
  { path: '**', redirectTo: 'workspace' },
];
