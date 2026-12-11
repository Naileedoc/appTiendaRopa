import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { forkJoin } from 'rxjs';
import { ApiError } from '../core/api/api-error';
import { todasLasPaginas } from '../core/api/todas-las-paginas';
import { applyServerErrors } from '../core/forms/apply-server-errors';
import { Cliente } from '../core/models/cliente';
import { Prenda } from '../core/models/prenda';
import { ItemPayload } from '../core/models/venta';
import { ClienteService } from '../core/services/cliente.service';
import { PrendaService } from '../core/services/prenda.service';
import { VentaService } from '../core/services/venta.service';
import { FieldErrorComponent } from '../shared/field-error/field-error.component';
import { LineaVenta, crearFormVenta, crearLinea } from './venta-form';

/** Pantalla /ventas/nuevo. */
@Component({
  selector: 'app-venta-form',
  templateUrl: 'venta-form.page.html',
  imports: [
    CurrencyPipe,
    ReactiveFormsModule,
    FieldErrorComponent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
    IonItem,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonButton,
    IonSpinner,
  ],
})
export class VentaFormPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly ventas = inject(VentaService);
  private readonly clientes = inject(ClienteService);
  private readonly prendas = inject(PrendaService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastController);

  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly errorGeneral = signal<string | null>(null);

  /** Opciones de los selectores. Solo se ofrecen prendas con existencias. */
  readonly clientesOpciones = signal<Cliente[]>([]);
  readonly prendasDisponibles = signal<Prenda[]>([]);

  private readonly stockDe = (id: number | null) => this.prendasDisponibles().find((p) => p.id === id)?.stock ?? null;

  readonly form = crearFormVenta(this.fb, crearLinea(this.fb, this.stockDe));

  /** Líneas del formulario y copia de sus valores, para que la pantalla se actualice al cambiarlos. */
  readonly lineas = signal<LineaVenta[]>([...this.form.controls.items.controls]);
  private readonly valores = signal(this.form.controls.items.getRawValue());

  /** Total estimado; el definitivo lo calcula el servidor. */
  readonly total = computed(() =>
    this.valores().reduce((suma, v) => {
      const prenda = this.prendasDisponibles().find((p) => p.id === v.prenda_id);
      return suma + (prenda ? prenda.precio * Number(v.cantidad ?? 0) : 0);
    }, 0),
  );

  ngOnInit() {
    this.form.controls.items.valueChanges.subscribe(() => this.valores.set(this.form.controls.items.getRawValue()));
    this.cargando.set(true);
    forkJoin({
      clientes: todasLasPaginas((p) => this.clientes.list(p)),
      prendas: todasLasPaginas((p) => this.prendas.list(p)),
    }).subscribe({
      next: ({ clientes, prendas }) => {
        this.clientesOpciones.set(clientes);
        this.prendasDisponibles.set(prendas.filter((p) => p.stock > 0));
        this.cargando.set(false);
      },
      error: (e: ApiError) => this.alFallar(e),
    });
  }

  /** Prendas que se pueden elegir en una línea: todas menos las elegidas en las otras. */
  opcionesPara(indice: number): Prenda[] {
    const enOtras = this.valores()
      .filter((_, i) => i !== indice)
      .map((v) => v.prenda_id);
    return this.prendasDisponibles().filter((p) => !enOtras.includes(p.id));
  }

  agregarLinea() {
    this.form.controls.items.push(crearLinea(this.fb, this.stockDe));
    this.lineas.set([...this.form.controls.items.controls]);
  }

  quitarLinea(indice: number) {
    this.form.controls.items.removeAt(indice);
    this.lineas.set([...this.form.controls.items.controls]);
  }

  guardar() {
    this.errorGeneral.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { cliente_id, fecha, items } = this.form.getRawValue();
    if (cliente_id === null) {
      return;
    }
    const lineas: ItemPayload[] = items.map((i) => ({ prenda_id: Number(i.prenda_id), cantidad: Number(i.cantidad) }));

    this.guardando.set(true);
    this.ventas.create({ cliente_id, fecha, items: lineas }).subscribe({
      next: async () => {
        this.guardando.set(false);
        await this.avisarExito('Venta registrada');
        await this.router.navigateByUrl('/ventas');
      },
      error: (e: ApiError) => {
        this.guardando.set(false);
        this.alFallar(e);
      },
    });
  }

  private alFallar(e: ApiError) {
    this.cargando.set(false);
    if (e.status === 422 && e.fieldErrors) {
      const sueltos = applyServerErrors(this.form, e.fieldErrors);
      this.errorGeneral.set(sueltos.length > 0 ? sueltos.join(' ') : null);
    } else {
      // Por ejemplo, 422 por existencias insuficientes: mensaje del servidor tal cual.
      this.errorGeneral.set(e.message);
    }
  }

  private async avisarExito(message: string) {
    const toast = await this.toasts.create({ message, color: 'success', duration: 2500, position: 'bottom' });
    await toast.present();
  }
}
