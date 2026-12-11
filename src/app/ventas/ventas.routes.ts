import { Routes } from '@angular/router';

export const VENTAS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./venta-list.page').then((m) => m.VentaListPage),
  },
  {
    path: 'nuevo',
    loadComponent: () => import('./venta-form.page').then((m) => m.VentaFormPage),
  },
  {
    path: ':id/devolucion',
    loadComponent: () => import('./venta-devolucion.page').then((m) => m.VentaDevolucionPage),
  },
];
