import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { APP_CONF, KonfiguracijaI } from '../../servisi/konfiguracija';

type Kolekcija = {
  id_kolekcija: number;
  naziv: string;
  opis?: string | null;
  istaknuta_slika?: string | null;
  datum_kreiranja?: string | null;
};

@Component({
  selector: 'app-korisnik',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './korisnik.html',
  styleUrls: ['./korisnik.scss'],
})
export class KorisnikStranica implements OnInit {
  private conf = inject<KonfiguracijaI>(APP_CONF);

  ucitavanje = true;
  poruka = '';
  kolekcije: Kolekcija[] = [];

  async ngOnInit() {
    await this.ucitajMojeKolekcije();
  }
  private async ucitajMojeKolekcije() {
    this.ucitavanje = true;
    this.poruka = '';
    this.kolekcije = [];
    try {
      const res = await fetch(`${this.conf.restServis}/korisnik/kolekcije`, {
        method: 'GET',
        credentials: 'include',
      });
      if (res.status === 401) {
        this.poruka = 'Moraš biti prijavljen kako bi vidio svoje kolekcije.';
        return;
      }
      if (!res.ok) {
        const txt = await res.text().catch(() => '');
        this.poruka = `Došlo je do greške pri dohvaćanju kolekcija. (${res.status}) ${txt.substring(0, 120)}`;
        return;
      }
      const data = await res.json();
      if (!Array.isArray(data) || data.length === 0) {
        this.poruka = 'Još nemaš nijednu kolekciju.';
        return;
      }
      this.kolekcije = data as Kolekcija[];
    } catch (e: any) {
      this.poruka = `Neočekivana greška pri dohvaćanju kolekcija. ${e?.message ?? e}`;
    } finally {
      this.ucitavanje = false;
    }
  }
}
