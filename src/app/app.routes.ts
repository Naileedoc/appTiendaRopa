import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'promociones',
    loadChildren: () => import('./promociones/promociones.routes').then((m) => m.PROMOCIONES_ROUTES),
  },
  {
    path: 'clientes',
    loadChildren: () => import('./clientes/clientes.routes').then((m) => m.CLIENTES_ROUTES),
  },
  {
    path: 'prendas',
    loadChildren: () => import('./prendas/prendas.routes').then((m) => m.PRENDAS_ROUTES),
  },
  {
    path: 'ventas',
    loadChildren: () => import('./ventas/ventas.routes').then((m) => m.VENTAS_ROUTES),
  },
  {
    path: 'no-encontrado',
    loadComponent: () => import('./shared/not-found/not-found.page').then((m) => m.NotFoundPage),
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: '**',
    loadComponent: () => import('./shared/not-found/not-found.page').then((m) => m.NotFoundPage),
  },
];
