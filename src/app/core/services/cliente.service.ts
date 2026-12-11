import { Injectable } from '@angular/core';
import { WritableApiService } from '../api/writable-api.service';
import { Cliente, ClientePayload } from '../models/cliente';

@Injectable({ providedIn: 'root' })

export class ClienteService extends WritableApiService<Cliente, ClientePayload> {
  protected readonly resource = 'cliente';
}
