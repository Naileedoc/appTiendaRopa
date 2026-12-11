import type { Prenda } from './prenda';

export interface DetalleVenta {
  id: number;
  venta_id: number;
  prenda_id: number;
  prenda?: Prenda;
  cantidad: number;
  cantidad_devuelta: number;
  precio_unitario: number;
  subtotal: number;
  observaciones: string | null;
}
