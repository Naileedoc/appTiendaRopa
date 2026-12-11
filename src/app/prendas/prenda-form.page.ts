import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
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
import { ApiError } from '../core/api/api-error';
import { applyServerErrors } from '../core/forms/apply-server-errors';
import { entero, textoRequerido } from '../core/forms/validators';
import { PrendaPayload } from '../core/models/prenda';
import { PrendaService } from '../core/services/prenda.service';
import { FieldErrorComponent } from '../shared/field-error/field-error.component';
import { CATEGORIAS, nombreCategoria } from './categorias';

/** Sirve para /prendas/nuevo (sin id) y /prendas/:id/editar (con id). */
@Component({
  selector: 'app-prenda-form',
  templateUrl: 'prenda-form.page.html',
  imports: [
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
export class PrendaFormPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly prendas = inject(PrendaService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastController);

  /** Parámetro de ruta :id (llega por withComponentInputBinding). */
  readonly id = input<string>();
  readonly esEdicion = computed(() => this.id() !== undefined);

  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly errorGeneral = signal<string | null>(null);

  /** Opciones del selector de categoría. */
  readonly categorias = signal<string[]>(CATEGORIAS);

  // Reglas del backend: sku único (máximo 30), precio y stock de 0 en adelante.
  readonly form = this.fb.nonNullable.group({
    sku: ['', [Validators.required, textoRequerido, Validators.maxLength(30)]],
    nombre: ['', [Validators.required, textoRequerido, Validators.minLength(3), Validators.maxLength(150)]],
    categoria: ['', [Validators.required, textoRequerido, Validators.minLength(3), Validators.maxLength(80)]],
    talla: ['', [Validators.required, textoRequerido, Validators.maxLength(10)]],
    color: ['', [Validators.required, textoRequerido, Validators.maxLength(40)]],
    precio: this.fb.control<number | null>(null, [Validators.required, Validators.min(0)]),
    stock: this.fb.control<number | null>(null, [Validators.required, Validators.min(0), entero]),
  });

  ngOnInit() {
    const id = this.id();
    if (id === undefined) {
      return;
    }
    const numero = Number(id);
    if (!Number.isInteger(numero) || numero < 1) {
      this.irANoEncontrado();
      return;
    }
    this.cargando.set(true);
    this.prendas.get(numero).subscribe({
      next: (prenda) => {
        const categoria = nombreCategoria(prenda.categoria);
        if (!CATEGORIAS.includes(categoria)) {
          this.categorias.set([...CATEGORIAS, categoria]);
        }
        this.form.setValue({
          sku: prenda.sku,
          nombre: prenda.nombre,
          categoria,
          talla: prenda.talla,
          color: prenda.color,
          precio: prenda.precio,
          stock: prenda.stock,
        });
        this.cargando.set(false);
      },
      error: (e: ApiError) => this.alFallar(e),
    });
  }

  guardar() {
    this.errorGeneral.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { sku, nombre, categoria, talla, color, precio, stock } = this.form.getRawValue();
    const payload: PrendaPayload = {
      sku: sku.trim(),
      nombre: nombre.trim(),
      categoria: categoria.trim(),
      talla: talla.trim(),
      color: color.trim(),
      precio: Number(precio),
      stock: Number(stock),
    };
    const id = this.id();
    const peticion = id === undefined ? this.prendas.create(payload) :
      this.prendas.update(Number(id), payload);

    this.guardando.set(true);
    peticion.subscribe({
      next: async () => {
        this.guardando.set(false);
        await this.avisarExito(id === undefined ? 'Prenda creada' : 'Prenda actualizada');
        await this.router.navigateByUrl('/prendas');
      },
      error: (e: ApiError) => {
        this.guardando.set(false);
        this.alFallar(e);
      },
    });
  }

  private alFallar(e: ApiError) {
    this.cargando.set(false);
    if (e.status === 404) {
      this.irANoEncontrado();
    } else if (e.status === 422 && e.fieldErrors) {
      const sueltos = applyServerErrors(this.form, e.fieldErrors);
      this.errorGeneral.set(sueltos.length > 0 ? sueltos.join(' ') : null);
    } else {
      // 422 sin fieldErrors (por ejemplo, condición de carrera) y cualquier otro error.
      this.errorGeneral.set(e.message);
    }
  }

  private irANoEncontrado() {
    this.router.navigate(['/no-encontrado'], { queryParams: { volver: '/prendas' }, replaceUrl: true });
  }

  private async avisarExito(message: string) {
    const toast = await this.toasts.create({ message, color: 'success', duration: 2500, position: 'bottom' });
    await toast.present();
  }
}
