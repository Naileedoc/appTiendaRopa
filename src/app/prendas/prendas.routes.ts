import { Routes } from '@angular/router';

export const PRENDAS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./prenda-list.page').then((m) => m.PrendaListPage),
  },
  {
    path: 'nuevo',
    loadComponent: () => import('./prenda-form.page').then((m) => m.PrendaFormPage),
  },
  {
    path: ':id/editar',
    loadComponent: () => import('./prenda-form.page').then((m) => m.PrendaFormPage),
  },
];
