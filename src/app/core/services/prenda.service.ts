import { Injectable } from '@angular/core';
import { WritableApiService } from '../api/writable-api.service';
import { Prenda, PrendaPayload } from '../models/prenda';

@Injectable({ providedIn: 'root' })

export class PrendaService extends WritableApiService<Prenda, PrendaPayload> {
  protected readonly resource = 'prenda';
}
