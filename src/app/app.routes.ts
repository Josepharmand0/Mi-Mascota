import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { HomeComponent } from './pages/home/home.component';

export const routes: Routes = [
  {
    path: '',
    component: LoginComponent
  },
  {
    path: 'dashboard',
    component: HomeComponent,
    children: [
      {
        path: 'usuarios',
        loadComponent: () => import('./pages/usuarios/usuarios.component').then(m => m.UsuariosComponent)
      },
      {
        path: 'perfiles',
        loadComponent: () => import('./pages/perfiles/perfiles.component').then(m => m.PerfilesComponent)
      },
      {
        path: 'personas',
        loadComponent: () => import('./pages/personas/personas.component').then(m => m.PersonasComponent)
      },
      {
        path: '',
        redirectTo: 'usuarios',
        pathMatch: 'full'
      }
    ]
  },
  {
    path: '**',
    redirectTo: ''
  }
];
