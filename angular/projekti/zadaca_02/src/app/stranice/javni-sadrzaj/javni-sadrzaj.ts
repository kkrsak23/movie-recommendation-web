import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { APP_CONF, KonfiguracijaI } from '../../servisi/konfiguracija';

type JavniSadrzajApi = {
  id_sadrzaja: number;
  naziv: string;
  putanja: string;
  autor: string;
  tip_sadrzaja: string;
  izvor: string;
  velicina: number;
  datum_kreiranja: string;
  javno: number;
};

type JavniSadrzaj = {
  id: number;
  naziv: string;
  slikaUrl?: string;
  autor?: string;
  tip?: string;
  izvor?: string;
  velicinaKb?: number;
  datum?: string;
};

@Component({
  selector: 'app-javni-sadrzaj',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './javni-sadrzaj.html',
  styleUrls: ['./javni-sadrzaj.scss'],
})
export class JavniSadrzajStranica implements OnInit, OnDestroy {
  private conf = inject<KonfiguracijaI>(APP_CONF);

  poruka = '';
  ucitavanje = false;
  filter = '';
  rezultat: JavniSadrzaj[] = [];
  autori: string[] = [];
  odabraniAutor = '';
  datumOd = '';
  datumDo = '';

  private timer: ReturnType<typeof setTimeout> | null = null;

  get filterTrim(): string {
    return (this.filter ?? '').trim();
  }

  async ngOnInit(): Promise<void> {
    await this.ucitajAutore();
  }

  ngOnDestroy(): void {
    if (this.timer) clearTimeout(this.timer);
  }

  onFilterChange(): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => void this.pretraziPoNazivu(), 300);
  }

  private async ucitajAutore(): Promise<void> {
    try {
      const res = await fetch(`${this.conf.restServis}/sadrzaj/javni/autori`, {
        method: 'GET',
        credentials: 'include',
      });
      if (res.status === 401) {
        this.autori = [];
        return;
      }
      if (!res.ok) {
        this.autori = [];
        return;
      }
      const raw = (await res.json()) as unknown;
      this.autori = Array.isArray(raw) ? raw.filter((x) => typeof x === 'string') : [];
    } catch {
      this.autori = [];
    }
  }

  private async pretraziPoNazivu(): Promise<void> {
    const q = this.filterTrim;
    this.poruka = '';
    if (q.length < 3) {
      this.rezultat = [];
      return;
    }
    this.ucitavanje = true;
    try {
      const url = `${this.conf.restServis}/sadrzaj/javni?trazi=${encodeURIComponent(q)}`;
      const res = await fetch(url, { method: 'GET', credentials: 'include' });
      if (res.status === 401) {
        this.rezultat = [];
        this.poruka = 'Neautorizirano. Prijavi se.';
        return;
      }
      if (!res.ok) {
        const txt = await res.text().catch(() => '');
        this.rezultat = [];
        this.poruka = `Greška (${res.status}) ${txt.substring(0, 160)}`.trim();
        return;
      }
      const raw = (await res.json()) as unknown;
      const arr = Array.isArray(raw) ? (raw as JavniSadrzajApi[]) : [];
      this.rezultat = arr.map(this.map);
    } catch {
      this.rezultat = [];
      this.poruka = 'Greška mreže: ne mogu se spojiti na backend.';
    } finally {
      this.ucitavanje = false;
    }
  }

  async filtriraj(): Promise<void> {
    this.poruka = '';
    const autor = (this.odabraniAutor ?? '').trim();
    const od = (this.datumOd ?? '').trim();
    const doDat = (this.datumDo ?? '').trim();
    if (!autor && !od && !doDat) {
      this.rezultat = [];
      return;
    }
    this.ucitavanje = true;
    try {
      const params = new URLSearchParams();
      if (autor) params.set('autor', autor);
      if (od) params.set('datumOd', od);
      if (doDat) params.set('datumDo', doDat);
      const url = `${this.conf.restServis}/sadrzaj/javni/filter?${params.toString()}`;
      const res = await fetch(url, { method: 'GET', credentials: 'include' });
      if (res.status === 401) {
        this.rezultat = [];
        this.poruka = 'Neautorizirano. Prijavi se.';
        return;
      }
      if (!res.ok) {
        const txt = await res.text().catch(() => '');
        this.rezultat = [];
        this.poruka = `Greška (${res.status}) ${txt.substring(0, 160)}`.trim();
        return;
      }
      const raw = (await res.json()) as unknown;
      const arr = Array.isArray(raw) ? (raw as JavniSadrzajApi[]) : [];
      this.rezultat = arr.map(this.map);
    } catch {
      this.rezultat = [];
      this.poruka = 'Greška mreže: ne mogu se spojiti na backend.';
    } finally {
      this.ucitavanje = false;
    }
  }

  ocistiFiltere(): void {
    this.odabraniAutor = '';
    this.datumOd = '';
    this.datumDo = '';
    this.poruka = '';
    this.rezultat = [];
  }

  private map = (x: JavniSadrzajApi): JavniSadrzaj => ({
    id: x.id_sadrzaja,
    naziv: x.naziv,
    slikaUrl: x.putanja || undefined,
    autor: x.autor || undefined,
    tip: x.tip_sadrzaja || undefined,
    izvor: x.izvor || undefined,
    velicinaKb: x.velicina ?? 0,
    datum: x.datum_kreiranja || undefined,
  });
}
