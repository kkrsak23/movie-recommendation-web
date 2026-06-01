import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { APP_CONF, KonfiguracijaI } from '../../servisi/konfiguracija';

type Kolekcija = { id_kolekcija: number; naziv: string };

type Film = {
  id: number;
  original_language?: string;
  title?: string;
  original_title?: string;
  overview?: string;
  poster_path?: string;
  release_date?: string;
};

@Component({
  selector: 'app-filmovi-pretrazivanje',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './filmovi-pretrazivanje.html',
  styleUrls: ['./filmovi-pretrazivanje.scss'],
})
export class FilmoviPretrazivanje implements OnInit {
  private conf = inject<KonfiguracijaI>(APP_CONF);

  poruka = '';
  kolekcije: Kolekcija[] = [];
  odabranaKolekcijaId: number | null = null;
  filter = '';
  filmovi: Film[] = [];
  page = 1;
  totalPages = 1;

  private filterTimer: ReturnType<typeof setTimeout> | null = null;

  async ngOnInit() {
    await this.napuniDropdownKolekcija();
    await this.dajFilmove(1);
  }

  onFilterChange() {
    if (this.filterTimer) clearTimeout(this.filterTimer);
    this.filterTimer = setTimeout(() => this.dajFilmove(1), 300);
  }

  private getTraziParam(): string {
    const t = (this.filter ?? '').trim();
    return t.length >= 3 ? t : '';
  }

  private async parseJsonOrExplain(res: Response): Promise<unknown | null> {
    const ct = res.headers.get('content-type') ?? '';
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      this.poruka = `Greška (${res.status}). ${txt ? txt.substring(0, 160) : ''}`.trim();
      return null;
    }
    if (!ct.includes('application/json')) {
      const txt = await res.text().catch(() => '');
      this.poruka =
        `API nije vratio JSON (dobio: ${ct || 'unknown'}). ` +
        `Početak odgovora: ${txt.substring(0, 120)}`;
      return null;
    }
    try {
      return await res.json();
    } catch {
      const txt = await res.text().catch(() => '');
      this.poruka = `Ne mogu parsirati JSON. Početak odgovora: ${txt.substring(0, 120)}`;
      return null;
    }
  }

  async dajFilmove(stranica: number) {
    this.poruka = '';
    const trazi = encodeURIComponent(this.getTraziParam());
    try {
      const res = await fetch(
        `${this.conf.restServis}/tmdb/filmovi?stranica=${stranica}&trazi=${trazi}`,
        { method: 'GET', credentials: 'include' }
      );
      if (res.status === 401) {
        this.filmovi = [];
        this.poruka = 'Neautorizirani pristup! Prijavite se!';
        return;
      }
      const podaci = await this.parseJsonOrExplain(res);
      if (!podaci || typeof podaci !== 'object') {
        this.filmovi = [];
        return;
      }
      const p = podaci as { results?: Film[]; page?: number; total_pages?: number };
      this.filmovi = p.results ?? [];
      this.page = p.page ?? stranica;
      this.totalPages = p.total_pages ?? 1;
    } catch {
      this.filmovi = [];
      this.poruka = 'Network/CORS problem: ne mogu se spojiti na backend.';
    }
  }

  async napuniDropdownKolekcija() {
    this.poruka = '';
    try {
      const res = await fetch(`${this.conf.restServis}/korisnik/kolekcije`, {
        method: 'GET',
        credentials: 'include',
      });
      if (res.status === 401) {
        this.kolekcije = [];
        this.odabranaKolekcijaId = null;
        this.poruka = 'Prijavite se da biste vidjeli svoje kolekcije.';
        return;
      }
      const podaci = await this.parseJsonOrExplain(res);
      if (!podaci) {
        this.kolekcije = [];
        this.odabranaKolekcijaId = null;
        return;
      }
      this.kolekcije = podaci as Kolekcija[];
      if (this.kolekcije.length === 0) {
        this.odabranaKolekcijaId = null;
      } 
    } catch {
      this.kolekcije = [];
      this.odabranaKolekcijaId = null;
      this.poruka = 'Network/CORS problem: ne mogu dohvatiti kolekcije.';
    }
  }

  async dodajFilmUKolekciju(idFilma: number) {
    this.poruka = '';
    if (this.odabranaKolekcijaId === null) {
      alert('Molim odaberite kolekciju!');
      return;
    }
    const film = this.filmovi.find((f) => f.id === idFilma);
    if (!film) {
      alert('Greška: film nije pronađen!');
      return;
    }
    const parametri: RequestInit = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        idKolekcije: this.odabranaKolekcijaId,
        film,
      }),
    };

    try {
      const res = await fetch(`${this.conf.restServis}/tmdb/dodaj-u-kolekciju`, parametri);
      if (res.status === 401) {
        this.poruka = 'Neautorizirani pristup! Prijavite se!';
        return;
      }
      if (!res.ok) {
        const txt = await res.text().catch(() => '');
        this.poruka = `Greška pri dodavanju filma! (${res.status}) ${txt.substring(0, 120)}`;
        return;
      }
      this.poruka = 'Film uspješno dodan u kolekciju!';
    } catch {
      this.poruka = 'Network/CORS problem: ne mogu dodati film.';
    }
  }

  get pagesToShow(): number[] {
    const max = 7;
    const total = this.totalPages || 1;
    const current = this.page || 1;
    let start = Math.max(1, current - Math.floor(max / 2));
    let end = Math.min(total, start + max - 1);
    start = Math.max(1, end - max + 1);
    const arr: number[] = [];
    for (let i = start; i <= end; i++) arr.push(i);
    return arr;
  }
}
