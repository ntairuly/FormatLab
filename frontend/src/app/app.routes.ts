import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './guards/auth.guard';
import { ShellComponent } from './layout/shell/shell.component';
import { AuthPageComponent } from './pages/auth/auth-page.component';
import { EditorPageComponent } from './pages/editor/editor-page.component';

export const routes: Routes = [
  {
    path: '',
    component: ShellComponent,
    children: [
      { path: '', redirectTo: 'auth', pathMatch: 'full' },
      { path: 'auth', component: AuthPageComponent, canActivate: [guestGuard] },
      { path: 'creative', component: EditorPageComponent, canActivate: [authGuard], data: { mode: 'creative' } },
      { path: 'dev', component: EditorPageComponent, canActivate: [authGuard], data: { mode: 'dev' } },
      { path: 'academic', component: EditorPageComponent, canActivate: [authGuard], data: { mode: 'academic' } },
    ],
  },
  { path: '**', redirectTo: 'creative' },
];
