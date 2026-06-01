import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { APP_CONF, KonfiguracijaI } from '../../servisi/konfiguracija';

type Uloga = 0 | 1 | 2 | 3;

type TrenutniKorisnik = {
  korime: string;
  uloga: Uloga;
};

type Korisnik = {
  korime: string;
  ime: string;
  prezime: string;
  email: string;
  adresa?: string | null;
  grad?: string | null;
  postanski_broj?: string | null;
  uloga: Uloga;
  blokiran: boolean;
};

type KorisnikRaw = Omit<Korisnik, 'uloga' | 'blokiran'> & {
  Tip_korisnika_id: Uloga;
  blokiran: number | boolean;
};

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin.html',
  styleUrls: ['./admin.scss'],
})
export class AdminStranica implements OnInit {
  private conf = inject<KonfiguracijaI>(APP_CONF);
  poruka = '';
  trenutniKorime = '';
  trenutniUloga: Uloga | null = null;
  korisnici: Korisnik[] = [];

  async ngOnInit() {
    await this.ucitaj();
  }

  private async getJson<T>(url: string, init?: RequestInit): Promise<T> {
    const res = await fetch(url, { credentials: 'include', ...init });
    const ct = res.headers.get('content-type') ?? '';
    const txt = await res.text().catch(() => '');
    if (!res.ok) {
      try {
        const parsed = txt ? (JSON.parse(txt) as { greska?: string }) : null;
        const msg = parsed?.greska ? parsed.greska : txt;
        throw new Error(`Greška (${res.status}): ${msg || res.statusText}`);
      } catch {
        throw new Error(`Greška (${res.status}): ${txt || res.statusText}`);
      }
    }
    if (!ct.includes('application/json')) {
      throw new Error(`API nije vratio JSON. Početak: ${txt.substring(0, 120)}`);
    }
    return JSON.parse(txt) as T;
  }

  private mapKorisnik(raw: KorisnikRaw): Korisnik {
    return {
      korime: raw.korime,
      ime: raw.ime,
      prezime: raw.prezime,
      email: raw.email,
      adresa: raw.adresa ?? null,
      grad: raw.grad ?? null,
      postanski_broj: raw.postanski_broj ?? null,
      uloga: raw.Tip_korisnika_id,
      blokiran: raw.blokiran === true || raw.blokiran === 1,
    };
  }

  private async ucitaj() {
    this.poruka = '';
    try {
      const sesija = await this.getJson<TrenutniKorisnik>(
        `${this.conf.restServis}/korisnici/trenutni`,
        { method: 'GET' }
      );
      this.trenutniKorime = sesija?.korime ?? '';
      this.trenutniUloga = sesija?.uloga ?? null;
      const lista = await this.getJson<KorisnikRaw[]>(
        `${this.conf.restServis}/korisnici`,
        { method: 'GET' }
      );

      this.korisnici = (lista ?? []).map((x) => this.mapKorisnik(x));
    } catch (e: unknown) {
      this.korisnici = [];
      this.poruka = e instanceof Error ? e.message : 'Greška pri dohvaćanju korisnika.';
    }
  }

  async promijeniUlogu(k: Korisnik) {
    this.poruka = '';
    try {
      await this.getJson<unknown>(
        `${this.conf.restServis}/korisnici/${encodeURIComponent(k.korime)}/uloga`,
        { method: 'PUT' }
      );
      if (k.uloga === 1) k.uloga = 2;
      else if (k.uloga === 2) k.uloga = 1;
    } catch (e: unknown) {
      this.poruka = e instanceof Error ? e.message : 'Greška pri promjeni uloge.';
    }
  }

  async blokiraj(k: Korisnik) {
    this.poruka = '';
    try {
      await this.getJson<unknown>(
        `${this.conf.restServis}/korisnici/${encodeURIComponent(k.korime)}/blokiraj`,
        { method: 'PUT' }
      );
      k.blokiran = true;
    } catch (e: unknown) {
      this.poruka = e instanceof Error ? e.message : 'Greška pri blokiranju.';
    }
  }

  async odblokiraj(k: Korisnik) {
    this.poruka = '';
    try {
      await this.getJson<unknown>(
        `${this.conf.restServis}/korisnici/${encodeURIComponent(k.korime)}/odblokiraj`,
        { method: 'PUT' }
      );
      k.blokiran = false;
    } catch (e: unknown) {
      this.poruka = e instanceof Error ? e.message : 'Greška pri odblokiranju.';
    }
  }
}
