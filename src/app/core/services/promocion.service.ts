import { Injectable } from '@angular/core';
import { WritableApiService } from '../api/writable-api.service';
import { Promocion, PromocionPayload } from '../models/promocion';

@Injectable({ providedIn: 'root' })

export class PromocionService extends WritableApiService<Promocion, PromocionPayload> {
  protected readonly resource = 'promocion';
}
