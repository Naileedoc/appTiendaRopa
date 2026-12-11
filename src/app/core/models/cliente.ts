export interface Cliente {
  id: number;
  nombre: string;
  correo: string;
  telefono: string | null;
  created_at: string;
  updated_at: string;
}

export interface ClientePayload {
  /** 3-150 caracteres */
  nombre: string;
  /** correo válido y único, máximo 150 caracteres */
  correo: string;
  /** opcional, máximo 20 caracteres */
  telefono: string | null;
}
