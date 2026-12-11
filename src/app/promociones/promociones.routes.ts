import { Routes } from '@angular/router';

export const PROMOCIONES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./promocion-list.page').then((m) => m.PromocionListPage),
  },
  {
    path: 'nuevo',
    loadComponent: () => import('./promocion-form.page').then((m) => m.PromocionFormPage),
  },
  {
    path: ':id/editar',
    loadComponent: () => import('./promocion-form.page').then((m) => m.PromocionFormPage),
  },
];
