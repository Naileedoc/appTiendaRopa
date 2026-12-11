export interface Prenda {
  id: number;
  sku: string;
  nombre: string;
  categoria: string;
  talla: string;
  color: string;
  precio: number;
  stock: number;
  created_at: string;
  updated_at: string;
}

export interface PrendaPayload {
  /** máximo 30 caracteres, único */
  sku: string;
  /** 3-150 caracteres */
  nombre: string;
  /** 3-80 caracteres */
  categoria: string;
  /** máximo 10 caracteres */
  talla: string;
  /** máximo 40 caracteres */
  color: string;
  /** 0 o más */
  precio: number;
  /** entero, 0 o más */
  stock: number;
}
