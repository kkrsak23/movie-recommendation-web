import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { APP_CONF, KonfiguracijaI } from '../../servisi/konfiguracija';

type Sadrzaj = {
  id_sadrzaja?: number;
  naziv: string;
  putanja?: string;
  autor?: string;
  tip_sadrzaja?: string;
  izvor?: string;
  velicina?: number;
  datum_kreiranja?: string;
};

type Kolekcija = {
  id_kolekcija: number;
  naziv: string;
  opis?: string;
  istaknuta_slika?: string;
  datum_kreiranja?: string;
  javna?: number | boolean;
  sadrzaj: Sadrzaj[];
};

type KolekcijaRaw = Omit<Kolekcija, 'sadrzaj'> & {
  javno?: number | boolean;
};

@Component({
  selector: 'app-kolekcija',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './kolekcija.html',
  styleUrls: ['./kolekcija.scss'],
})
export class KolekcijaStranica implements OnInit {
  private conf = inject<KonfiguracijaI>(APP_CONF);
  private route = inject(ActivatedRoute);

  ucitavanje = true;
  poruka = '';
  id = 0;
  kolekcija: Kolekcija | null = null;

  async ngOnInit() {
    const idParam = this.route.snapshot.paramMap.get('id');
    this.id = Number(idParam);
    if (!this.id || Number.isNaN(this.id)) {
      this.ucitavanje = false;
      this.poruka = 'Neispravan ID kolekcije.';
      return;
    }
    await this.ucitajKolekcijuISadrzaj();
  }

  private async ucitajKolekcijuISadrzaj() {
    this.ucitavanje = true;
    this.poruka = '';
    this.kolekcija = null;
    try {
      const resK = await fetch(`${this.conf.restServis}/kolekcije/${this.id}`, {
        method: 'GET',
        credentials: 'include',
      });
      if (resK.status === 404) {
        this.poruka = 'Kolekcija ne postoji.';
        return;
      }
      if (!resK.ok) {
        const txt = await resK.text().catch(() => '');
        this.poruka = `Greška (${resK.status}): ${txt.substring(0, 120)}`;
        return;
      }
      const raw = (await resK.json()) as KolekcijaRaw;
      const k: Kolekcija = {
        id_kolekcija: raw.id_kolekcija,
        naziv: raw.naziv,
        opis: raw.opis,
        istaknuta_slika: raw.istaknuta_slika,
        datum_kreiranja: raw.datum_kreiranja,
        javna: (raw.javna ?? raw.javno) ?? 0,
        sadrzaj: [],
      };
      const resS = await fetch(
        `${this.conf.restServis}/gost/kolekcije/${this.id}/sadrzaj`,
        { method: 'GET', credentials: 'include' }
      );
      if (resS.ok) {
        const s = (await resS.json()) as unknown;
        k.sadrzaj = Array.isArray(s) ? (s as Sadrzaj[]) : [];
      } else {
        k.sadrzaj = [];
      }
      this.kolekcija = k;
    } catch {
      this.poruka = 'Greška mreže (ne mogu se spojiti na backend).';
    } finally {
      this.ucitavanje = false;
    }
  }

  jeJavna(v: unknown): boolean {
    return v === true || v === 1 || v === '1';
  }
}
