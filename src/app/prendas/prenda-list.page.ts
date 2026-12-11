import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  AlertController,
  IonButton,
  IonButtons,
  IonContent,
  IonFab,
  IonFabButton,
  IonFooter,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonMenuButton,
  IonSpinner,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, trash } from 'ionicons/icons';
import { ApiError } from '../core/api/api-error';
import { todasLasPaginas } from '../core/api/todas-las-paginas';
import { Prenda } from '../core/models/prenda';
import { PrendaService } from '../core/services/prenda.service';
import { CATEGORIAS, nombreCategoria } from './categorias';

/** Prendas que se muestran en cada página. */
const POR_PAGINA = 10;

/** Tipos de foto que se buscan, en este orden. */
const EXTENSIONES = ['jpg', 'png', 'webp', 'jpeg', 'svg'];

/** Dibujo para las prendas sin foto, según su categoría o su nombre. */
const DIBUJOS: { palabras: RegExp; archivo: string }[] = [
  { palabras: /vestido/i, archivo: 'dibujo-vestido.svg' },
  { palabras: /falda/i, archivo: 'dibujo-falda.svg' },
  { palabras: /short/i, archivo: 'dibujo-short.svg' },
  { palabras: /blusa/i, archivo: 'dibujo-blusa.svg' },
  { palabras: /sudadera|su[eé]ter/i, archivo: 'dibujo-sudadera.svg' },
  { palabras: /chamarra|abrigo|saco/i, archivo: 'dibujo-chamarra.svg' },
  { palabras: /pantal[oó]n|jean/i, archivo: 'dibujo-pantalon.svg' },
  { palabras: /playera|camiseta|camisa/i, archivo: 'dibujo-playera.svg' },
];

@Component({
  selector: 'app-prenda-list',
  templateUrl: 'prenda-list.page.html',
  styles: `
    .categorias {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 20px;
    }

    .categorias button {
      padding: 10px 16px;
      border: 1px solid var(--app-accent-text);
      border-radius: 999px;
      background: transparent;
      color: var(--app-accent-text);
      font: inherit;
      font-size: 0.875rem;
      font-weight: 600;
      cursor: pointer;
    }

    .categorias button.activa {
      border-color: var(--app-accent);
      background: var(--app-accent);
      color: var(--app-on-accent);
    }

    .foto {
      width: 110px;
      height: 110px;
      margin: 12px 16px 12px 0;
      border-radius: 12px;
      object-fit: cover;
    }

    @media (max-width: 600px) {
      .foto {
        width: 76px;
        height: 76px;
      }
    }
  `,
  imports: [
    RouterLink,
    CurrencyPipe,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonIcon,
    IonContent,
    IonList,
    IonMenuButton,
    IonItem,
    IonLabel,
    IonFab,
    IonFabButton,
    IonSpinner,
    IonFooter,
  ],
})
export class PrendaListPage {
  private readonly prendas = inject(PrendaService);
  private readonly alertas = inject(AlertController);
  private readonly toasts = inject(ToastController);

  readonly items = signal<Prenda[]>([]);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);

  /** Categoría elegida; null muestra todas. */
  readonly categoria = signal<string | null>(null);
  private readonly paginaElegida = signal(1);

  /** Categorías que tienen al menos una prenda, en el orden de la lista. */
  readonly categorias = computed(() => {
    const usadas = [...new Set(this.items().map((p) => nombreCategoria(p.categoria)))];
    return [...CATEGORIAS.filter((c) => usadas.includes(c)), ...usadas.filter((c) => !CATEGORIAS.includes(c))];
  });

  private readonly filtradas = computed(() => {
    const elegida = this.categoria();
    return elegida === null ? this.items() : this.items().filter((p) => nombreCategoria(p.categoria) === elegida);
  });

  readonly paginas = computed(() => Math.max(1, Math.ceil(this.filtradas().length / POR_PAGINA)));
  readonly pagina = computed(() => Math.min(this.paginaElegida(), this.paginas()));
  readonly visibles = computed(() => this.filtradas().slice((this.pagina() - 1) * POR_PAGINA, this.pagina() * POR_PAGINA));

  /** Cuántas extensiones ya fallaron por SKU. */
  private readonly intentos = signal<Record<string, number>>({});

  constructor() {
    addIcons({ add, trash });
  }

  // Ionic conserva esta pantalla al navegar; recargamos cada vez que se vuelve a mostrar.
  ionViewWillEnter() {
    this.cargar();
  }

  /** Usa la foto assets/img/prendas/SKU.jpg (o png, webp, jpeg, svg); si no hay, un dibujo. */
  imagen(prenda: Prenda): string {
    const extension = EXTENSIONES[this.intentos()[prenda.sku] ?? 0];
    if (extension) {
      return `assets/img/prendas/${encodeURIComponent(prenda.sku)}.${extension}`;
    }
    const dibujo = DIBUJOS.find((d) => d.palabras.test(`${prenda.categoria} ${prenda.nombre}`));
    return `assets/img/prendas/${dibujo?.archivo ?? 'dibujo-general.svg'}`;
  }

  siguienteImagen(prenda: Prenda) {
    const fallidos = this.intentos()[prenda.sku] ?? 0;
    if (fallidos < EXTENSIONES.length) {
      this.intentos.update((i) => ({ ...i, [prenda.sku]: fallidos + 1 }));
    }
  }

  /** Pide todas las prendas para poder separarlas por categoría. */
  cargar() {
    this.cargando.set(true);
    this.error.set(null);
    todasLasPaginas((p) => this.prendas.list(p)).subscribe({
      next: (prendas) => {
        this.items.set(prendas);
        const elegida = this.categoria();
        if (elegida !== null && !this.categorias().includes(elegida)) {
          this.categoria.set(null); // se borró la última prenda de esa categoría
        }
        this.cargando.set(false);
      },
      error: (e: ApiError) => {
        this.error.set(e.message);
        this.cargando.set(false);
      },
    });
  }

  elegir(categoria: string | null) {
    this.categoria.set(categoria);
    this.paginaElegida.set(1);
  }

  anterior() {
    this.paginaElegida.set(this.pagina() - 1);
  }

  siguiente() {
    this.paginaElegida.set(this.pagina() + 1);
  }

  async confirmarBorrado(prenda: Prenda, evento: Event) {
    // El botón está dentro de un ion-item con routerLink: evitamos que también navegue a editar.
    evento.preventDefault();
    evento.stopPropagation();
    const alerta = await this.alertas.create({
      header: 'Eliminar prenda',
      message: `¿Eliminar "${prenda.nombre}"? Esta acción no se puede deshacer.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Eliminar', role: 'destructive', handler: () => this.borrar(prenda) },
      ],
    });
    await alerta.present();
  }

  private borrar(prenda: Prenda) {
    this.prendas.remove(prenda.id).subscribe({
      next: () => {
        this.mostrarToast('Prenda eliminada', 'success');
        this.cargar();
      },
      error: (e: ApiError) => {
        this.mostrarToast(e.status === 404 ? 'La prenda ya no existe' : e.message, 'danger');
        this.cargar();
      },
    });
  }

  private async mostrarToast(message: string, color: 'success' | 'danger') {
    // Los errores salen arriba para no tapar el botón flotante de alta.
    const position = color === 'danger' ? 'top' : 'bottom';
    const toast = await this.toasts.create({ message, color, duration: 4000, position });
    await toast.present();
  }
}
