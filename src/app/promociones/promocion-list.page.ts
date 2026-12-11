import { Component, inject, signal } from '@angular/core';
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
import { Pagination } from '../core/api/api.models';
import { Promocion } from '../core/models/promocion';
import { PromocionService } from '../core/services/promocion.service';

/** Foto para cada tema, según las palabras del título o del texto de la promoción. */
const FOTOS: { palabras: RegExp; archivo: string }[] = [
  { palabras: /buen fin|navid|temporada/i, archivo: 'promo-general.jpg' },
  { palabras: /playera|camiseta|blusa|camisa/i, archivo: 'promo-playera.jpg' },
  { palabras: /chamarra|invierno|abrigo|su[eé]ter|sudadera/i, archivo: 'promo-chamarra.jpg' },
  { palabras: /jean|pantal[oó]n|mezclilla|short/i, archivo: 'promo-pantalon.jpg' },
  { palabras: /vestido|falda/i, archivo: 'promo-vestido.jpg' },
];

@Component({
  selector: 'app-promocion-list',
  templateUrl: 'promocion-list.page.html',
  imports: [
    RouterLink,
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
export class PromocionListPage {
  private readonly promociones = inject(PromocionService);
  private readonly alertas = inject(AlertController);
  private readonly toasts = inject(ToastController);

  readonly items = signal<Promocion[]>([]);
  readonly pagination = signal<Pagination | null>(null);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);
  private pagina = 1;

  /** Promociones que no tienen foto propia en assets/img. */
  private readonly sinFoto = signal<number[]>([]);

  constructor() {
    addIcons({ add, trash });
  }

  // Ionic conserva esta pantalla al navegar; recargamos cada vez que se vuelve a mostrar.
  ionViewWillEnter() {
    this.cargar(this.pagina);
  }

  /** Usa la foto assets/img/promo-ID.jpg si existe; si no, una foto según el tema. */
  imagen(promocion: Promocion): string {
    if (!this.sinFoto().includes(promocion.id)) {
      return `assets/img/promo-${promocion.id}.jpg`;
    }
    const texto = `${promocion.titulo} ${promocion.texto}`;
    const foto = FOTOS.find((d) => d.palabras.test(texto));
    return `assets/img/${foto?.archivo ?? 'promo-general.jpg'}`;
  }

  sinFotoPropia(promocion: Promocion) {
    if (!this.sinFoto().includes(promocion.id)) {
      this.sinFoto.update((ids) => [...ids, promocion.id]);
    }
  }

  cargar(pagina: number) {
    this.cargando.set(true);
    this.error.set(null);
    this.promociones.list(pagina).subscribe({
      next: (page) => {
        this.pagina = page.pagination.current_page;
        this.items.set(page.items);
        this.pagination.set(page.pagination);
        this.cargando.set(false);
      },
      error: (e: ApiError) => {
        this.error.set(e.message);
        this.cargando.set(false);

      },
    });
  }

  anterior() {
    this.cargar(this.pagina - 1);
  }

  siguiente() {
    this.cargar(this.pagina + 1);
  }

  async confirmarBorrado(promocion: Promocion, evento: Event) {
    // El botón está dentro de un ion-item con routerLink: evitamos que también navegue a editar.
    evento.preventDefault();
    evento.stopPropagation();
    const alerta = await this.alertas.create({
      header: 'Eliminar promoción',
      message: `¿Eliminar "${promocion.titulo}"? Esta acción no se puede deshacer.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Eliminar', role: 'destructive', handler: () => this.borrar(promocion) },
      ],
    });
    await alerta.present();
  }

  private borrar(promocion: Promocion) {
    this.promociones.remove(promocion.id).subscribe({
      next: () => {
        this.mostrarToast('Promoción eliminada', 'success');
        // Si se vació la última página, regresamos una.
        const sigueHabiendo = this.items().length > 1 || this.pagina === 1;
        this.cargar(sigueHabiendo ? this.pagina : this.pagina - 1);
      },
      error: (e: ApiError) => {
        this.mostrarToast(e.status === 404 ? 'La promoción ya no existe' : e.message, 'danger');
        this.cargar(this.pagina);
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
