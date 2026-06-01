import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { APP_CONF, KonfiguracijaI } from '../../servisi/konfiguracija';

type Kolekcija = {
  id_kolekcija: number;
  naziv: string;
  opis?: string | null;
  javno?: number | boolean;
  kreator_id_korisnika?: number | string;
};

type Korisnik = {
  id_korisnika: number;
  ime: string;
  prezime: string;
  korime: string;
};

@Component({
  selector: 'app-moderator',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './moderator.html',
  styleUrls: ['./moderator.scss'],
})
export class ModeratorStranica implements OnInit {
  private conf = inject<KonfiguracijaI>(APP_CONF);

  poruka = '';
  noviNaziv = '';
  noviOpis = '';
  noviJavno = false;
  kolekcije: Kolekcija[] = [];
  korisnici: Korisnik[] = [];
  odabranaKolekcijaId: number | null = null;
  odabraniKorisnikKorime = '';
  korisniciKolekcije: Korisnik[] = [];

  async ngOnInit() {
    await this.ucitajKolekcije();
    await this.ucitajSveKorisnike();
  }

  jeJavno(v: unknown): boolean {
    return v === true || v === 1 || v === '1';
  }

  private async getJson<T>(url: string, init?: RequestInit): Promise<T> {
    const res = await fetch(url, { credentials: 'include', ...init });
    const ct = res.headers.get('content-type') ?? '';
    const text = await res.text().catch(() => '');
    if (!res.ok) {
      try {
        const parsed = text ? (JSON.parse(text) as { greska?: string }) : null;
        const msg = parsed?.greska ? parsed.greska : text;
        throw new Error(`Greška (${res.status}): ${msg || res.statusText}`);
      } catch {
        throw new Error(`Greška (${res.status}): ${text || res.statusText}`);
      }
    }
    if (!ct.includes('application/json')) {
      throw new Error(`API nije vratio JSON. Početak: ${text.substring(0, 120)}`);
    }
    return JSON.parse(text) as T;
  }

  async ucitajKolekcije() {
    this.poruka = '';
    try {
      this.kolekcije = await this.getJson<Kolekcija[]>(
        `${this.conf.restServis}/moderator/kolekcije`,
        { method: 'GET' }
      );
    } catch (e: unknown) {
      this.kolekcije = [];
      this.poruka = e instanceof Error ? e.message : 'Greška pri dohvaćanju kolekcija.';
    }
  }

  async ucitajSveKorisnike() {
    this.poruka = '';
    try {
      this.korisnici = await this.getJson<Korisnik[]>(
        `${this.conf.restServis}/korisnici`,
        { method: 'GET' }
      );
    } catch (e: unknown) {
      this.korisnici = [];
      this.poruka = e instanceof Error ? e.message : 'Greška pri dohvaćanju korisnika.';
    }
  }

  async kreirajKolekciju() {
    this.poruka = '';
    const naziv = (this.noviNaziv ?? '').trim();
    const opis = (this.noviOpis ?? '').trim();
    const javno = this.noviJavno ? 1 : 0;
    if (!naziv) {
      alert('Naziv je obavezan!');
      return;
    }
    try {
      const odgovor = await this.getJson<{ id: number; kreator_id_korisnika?: number | string }>(
        `${this.conf.restServis}/kolekcije`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ naziv, opis, javno }),
        }
      );
      this.kolekcije.push({
        id_kolekcija: odgovor.id,
        naziv,
        opis: opis || '',
        javno,
        kreator_id_korisnika: odgovor.kreator_id_korisnika,
      });
      this.noviNaziv = '';
      this.noviOpis = '';
      this.noviJavno = false;
      this.poruka = 'Kolekcija kreirana!';
    } catch (e: unknown) {
      this.poruka = e instanceof Error ? e.message : 'Greška pri kreiranju kolekcije.';
    }
  }

  async odaberiKolekciju(id: number) {
    this.odabranaKolekcijaId = id;
    this.odabraniKorisnikKorime = '';
    await this.ucitajKorisnikeKolekcije();
  }

  async ucitajKorisnikeKolekcije() {
    this.poruka = '';
    if (this.odabranaKolekcijaId === null) {
      this.korisniciKolekcije = [];
      return;
    }

    try {
      this.korisniciKolekcije = await this.getJson<Korisnik[]>(
        `${this.conf.restServis}/kolekcije/${this.odabranaKolekcijaId}/korisnici`,
        { method: 'GET' }
      );
    } catch (e: unknown) {
      this.korisniciKolekcije = [];
      this.poruka = e instanceof Error ? e.message : 'Greška pri dohvaćanju korisnika kolekcije.';
    }
  }

  async dodajKorisnika() {
    this.poruka = '';
    if (this.odabranaKolekcijaId === null) {
      alert('Odaberi kolekciju!');
      return;
    }
    const korime = (this.odabraniKorisnikKorime ?? '').trim();
    if (!korime) {
      alert('Odaberi korisnika!');
      return;
    }

    try {
      await this.getJson<unknown>(
        `${this.conf.restServis}/kolekcije/${this.odabranaKolekcijaId}/korisnici`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ korime }),
        }
      );
      this.poruka = 'Korisnik dodan!';
      await this.ucitajKorisnikeKolekcije();
    } catch (e: unknown) {
      this.poruka = e instanceof Error ? e.message : 'Greška pri dodavanju korisnika.';
    }
  }
}
