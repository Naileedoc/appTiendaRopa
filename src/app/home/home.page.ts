import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButtons, IonContent, IonHeader, IonIcon, IonItem, IonLabel, IonList, IonMenuButton, IonTitle, IonToolbar } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { pricetagOutline, shirtOutline, peopleOutline, cartOutline } from 'ionicons/icons';
import { OPCIONES_MENU } from '../shared/menu';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  imports: [RouterLink, IonButtons, IonContent, IonHeader, IonIcon, IonItem, IonLabel, IonList, IonMenuButton, IonTitle, IonToolbar],
})

export class HomePage {
  readonly secciones = OPCIONES_MENU.filter((o) => o.url !== '/home');

  /** Si existe assets/img/banner.jpg se usa esa foto; si no, el dibujo banner.svg. */
  readonly banner = signal('assets/img/banner.jpg');

  constructor() {
    addIcons({ pricetagOutline, peopleOutline, shirtOutline, cartOutline });
  }
}
