import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject, input, signal } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonSpinner,
  IonTextarea,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { ApiError } from '../core/api/api-error';
import { applyServerErrors } from '../core/forms/apply-server-errors';
import { cantidadMaxima, entero } from '../core/forms/validators';
import { DetalleVenta } from '../core/models/detalle-venta';
import { DevolucionPayload, Venta } from '../core/models/venta';
import { VentaService } from '../core/services/venta.service';
import { FieldErrorComponent } from '../shared/field-error/field-error.component';

/** Prenda que todavía se puede devolver, con el campo de cuántas piezas regresan. */
interface LineaDevolucion {
  detalle: DetalleVenta;
  maximo: number;
  cantidad: FormControl<number | null>;
}

/** Pantalla /ventas/:id/devolucion: muestra la venta y registra la devolución de una o más piezas. */
@Component({
  selector: 'app-venta-devolucion',
  templateUrl: 'venta-devolucion.page.html',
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
    IonLabel,
    IonList,
    IonTextarea,
    IonButton,
    IonSpinner,
  ],
})
export class VentaDevolucionPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly ventas = inject(VentaService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastController);

  /** Parámetro de ruta :id (llega por withComponentInputBinding). */
  readonly id = input.required<string>();

  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly errorGeneral = signal<string | null>(null);
  readonly venta = signal<Venta | null>(null);
  readonly lineas = signal<LineaDevolucion[]>([]);

  readonly form = this.fb.nonNullable.group({
    observaciones: ['', Validators.maxLength(255)],
  });

  ngOnInit() {
    const numero = Number(this.id());
    if (!Number.isInteger(numero) || numero < 1) {
      this.irANoEncontrado();
      return;
    }
    this.cargando.set(true);
    this.ventas.get(numero).subscribe({
      next: (venta) => {
        this.mostrar(venta);
        this.cargando.set(false);
      },
      error: (e: ApiError) => this.alFallar(e),
    });
  }

  guardar() {
    this.errorGeneral.set(null);
    if (this.form.invalid || this.lineas().some((l) => l.cantidad.invalid)) {
      this.form.markAllAsTouched();
      this.lineas().forEach((l) => l.cantidad.markAsTouched());
      return;
    }
    const items = this.lineas()
      .map((l) => ({ prenda_id: l.detalle.prenda_id, cantidad: Number(l.cantidad.value ?? 0) }))
      .filter((i) => i.cantidad > 0);
    if (items.length === 0) {
      this.errorGeneral.set('Escribe cuántas piezas se devuelven en al menos una prenda.');
      return;
    }
    const payload: DevolucionPayload = { items };
    const observaciones = this.form.controls.observaciones.value.trim();
    if (observaciones !== '') {
      payload.observaciones = observaciones;
    }

    this.guardando.set(true);
    this.ventas.devolver(Number(this.id()), payload).subscribe({
      next: async (venta) => {
        this.guardando.set(false);
        this.form.reset();
        this.mostrar(venta);
        await this.avisarExito('Devolución registrada');
      },
      error: (e: ApiError) => {
        this.guardando.set(false);
        this.alFallar(e);
      },
    });
  }

  private mostrar(venta: Venta) {
    this.venta.set(venta);
    this.lineas.set(
      (venta.detalles ?? [])
        .filter((d) => d.cantidad > d.cantidad_devuelta)
        .map((detalle) => {
          const maximo = detalle.cantidad - detalle.cantidad_devuelta;
          const cantidad = this.fb.control<number | null>(0, [Validators.min(0), entero, cantidadMaxima(() => maximo)]);
          return { detalle, maximo, cantidad };
        }),
    );
  }

  private alFallar(e: ApiError) {
    this.cargando.set(false);
    if (e.status === 404) {
      this.irANoEncontrado();
    } else if (e.status === 422 && e.fieldErrors) {
      const sueltos = applyServerErrors(this.form, e.fieldErrors);
      this.errorGeneral.set(sueltos.length > 0 ? sueltos.join(' ') : null);
    } else {
      this.errorGeneral.set(e.message);
    }
  }

  private irANoEncontrado() {
    this.router.navigate(['/no-encontrado'], { queryParams: { volver: '/ventas' }, replaceUrl: true });
  }

  private async avisarExito(message: string) {
    const toast = await this.toasts.create({ message, color: 'success', duration: 2500, position: 'bottom' });
    await toast.present();
  }
}
