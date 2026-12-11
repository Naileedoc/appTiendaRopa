import { FormBuilder, Validators } from '@angular/forms';
import { cantidadMaxima, entero, fechaIso, hoyIso } from '../core/forms/validators';

/** Una línea de la venta: qué prenda y cuántas piezas. `stockDe` da las existencias de una prenda. */
export function crearLinea(fb: FormBuilder, stockDe: (prendaId: number | null) => number | null) {
  const prenda_id = fb.control<number | null>(null, Validators.required);
  const cantidad = fb.control<number | null>(1, [
    Validators.required,
    Validators.min(1),
    entero,
    cantidadMaxima(() => stockDe(prenda_id.value)),
  ]);
  // Al cambiar de prenda cambia el límite de existencias.
  prenda_id.valueChanges.subscribe(() => cantidad.updateValueAndValidity());
  return fb.group({ prenda_id, cantidad });
}

export type LineaVenta = ReturnType<typeof crearLinea>;

/** Formulario de venta: cliente, fecha y una o más líneas. */
export function crearFormVenta(fb: FormBuilder, primeraLinea: LineaVenta) {
  return fb.group({
    cliente_id: fb.control<number | null>(null, Validators.required),
    fecha: fb.nonNullable.control(hoyIso(), [Validators.required, fechaIso]),
    items: fb.array<LineaVenta>([primeraLinea]),
  });
}
