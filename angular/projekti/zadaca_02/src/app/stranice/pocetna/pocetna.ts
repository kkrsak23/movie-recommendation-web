import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { APP_CONF, KonfiguracijaI } from '../../servisi/konfiguracija';

interface Kolekcija {
  id_kolekcija: number;
  naziv: string;
  opis?: string | null;
  istaknuta_slika?: string | null;
}

@Component({
  selector: 'app-pocetna',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './pocetna.html',
  styleUrls: ['./pocetna.scss'],
})
export class Pocetna implements OnInit {
  private conf = inject<KonfiguracijaI>(APP_CONF);
  kolekcije: Kolekcija[] = [];
  greska = '';
  ngOnInit(): void {
    this.ucitajKolekcije();
  }

  private async ucitajKolekcije(): Promise<void> {
    try {
      const res = await fetch(`${this.conf.restServis}/gost/kolekcije`);
      if (!res.ok) {
        const text = await res.text();
        this.greska = `Greška: ${res.status} ${text || res.statusText}`;
        return;
      }
      this.kolekcije = (await res.json()) as Kolekcija[];
      this.greska = '';
    } catch (e: any) {
      this.greska = `Greška pri dohvaćanju kolekcija: ${e?.message ?? e}`;
    }
  }
}
