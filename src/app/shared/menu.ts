export interface OpcionMenu {
  titulo: string;
  descripcion: string;
  url: string;
  icono: string;
}

/** Secciones de la aplicación: las usan el menú lateral y la pantalla de inicio. */
export const OPCIONES_MENU: OpcionMenu[] = [
  { titulo: 'Inicio', descripcion: 'Resumen de la aplicación', url: '/home', icono: 'home-outline' },
  { titulo: 'Promociones', descripcion: 'Ofertas de la tienda', url: '/promociones', icono: 'pricetag-outline' },
  { titulo: 'Clientes', descripcion: 'Alta y consulta de clientes', url: '/clientes', icono: 'people-outline' },
  { titulo: 'Prendas', descripcion: 'Catálogo, precios y existencias', url: '/prendas', icono: 'shirt-outline' },
  { titulo: 'Ventas', descripcion: 'Ventas y devoluciones', url: '/ventas', icono: 'cart-outline' },
];
