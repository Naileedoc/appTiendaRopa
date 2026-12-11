import type { Cliente } from './cliente';
import type { DetalleVenta } from './detalle-venta';

export interface Venta {
  id: number;
  cliente_id: number;
  cliente?: Cliente;
  /** YYYY-MM-DD */
  fecha: string;
  /** Lo calcula el servidor. */
  total: number;
  detalles?: DetalleVenta[];
  created_at: string;
  updated_at: string;
}

export interface ItemPayload {
  prenda_id: number;
  /** entero, 1 o más */
  cantidad: number;
}

export interface VentaPayload {
  cliente_id: number;
  /** YYYY-MM-DD */
  fecha: string;
  /** al menos una prenda, sin repetir */
  items: ItemPayload[];
}

export interface DevolucionPayload {
  /** prendas de la venta que se devuelven; al menos una */
  items: ItemPayload[];
  /** máximo 255 caracteres */
  observaciones?: string | null;
}
