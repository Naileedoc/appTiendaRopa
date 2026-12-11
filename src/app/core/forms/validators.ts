import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Falla con `required` si el texto está vacío o solo tiene espacios (el backend recorta los espacios). */
export function textoRequerido(control: AbstractControl): ValidationErrors | null {
  const valor = control.value;
  return typeof valor === 'string' && valor.trim() === '' ? { required: true } : null;
}

/** Acepta solo fechas reales con formato YYYY-MM-DD (igual que `date_format:Y-m-d` del backend). */
export function fechaIso(control: AbstractControl): ValidationErrors | null {
  const valor = control.value;
  if (!valor) {
    return null; // lo cubre Validators.required
  }
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor);
  if (!m) {
    return { fechaIso: true };
  }
  const [anio, mes, dia] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const fecha = new Date(anio, mes - 1, dia);
  const esReal = fecha.getFullYear() === anio && fecha.getMonth() === mes - 1 && fecha.getDate() === dia;
  return esReal ? null : { fechaIso: true };
}

/** Solo números enteros (igual que `integer` del backend). */
export function entero(control: AbstractControl): ValidationErrors | null {
  const valor = control.value;
  if (valor === null || valor === '') {
    return null; // lo cubre Validators.required
  }
  return Number.isInteger(Number(valor)) ? null : { entero: true };
}

/** La cantidad no puede pasar de un límite que se consulta en cada validación (por ejemplo, el stock). */
export function cantidadMaxima(limite: () => number | null): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const maximo = limite();
    return maximo !== null && Number(control.value) > maximo ? { cantidadMaxima: maximo } : null;
  };
}

/** Fecha de hoy en hora local, como YYYY-MM-DD. Con `dias` se suma ese número de días. */
export function hoyIso(dias = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  const dos = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
}
