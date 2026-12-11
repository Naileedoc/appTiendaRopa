import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ApiResponse } from '../api/api.models';
import { WritableApiService } from '../api/writable-api.service';
import { DevolucionPayload, Venta, VentaPayload } from '../models/venta';

/** Las ventas no se editan: la API no tiene esa ruta, por eso el tipo de edición es `never`. */
@Injectable({ providedIn: 'root' })
export class VentaService extends WritableApiService<Venta, VentaPayload, never> {
  protected readonly resource = 'venta';

  /** Regresa prendas al inventario y responde con la venta actualizada. */
  devolver(id: number, payload: DevolucionPayload): Observable<Venta> {
    return this.http.post<ApiResponse<Venta>>(`${this.url}/${id}/devolucion`, payload).pipe(map((r) => r.data));
  }
}
