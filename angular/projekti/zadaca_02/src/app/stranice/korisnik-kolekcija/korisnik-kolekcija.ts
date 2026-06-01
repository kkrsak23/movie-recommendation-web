import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { APP_CONF, KonfiguracijaI } from '../../servisi/konfiguracija';
import { FormsModule } from '@angular/forms';

type Kolekcija = {
  id_kolekcija: number;
  naziv: string;
  javno: number;
};

type Sadrzaj = {
  id_sadrzaja: number;
  putanja: string;
  naziv: string;
  autor: string;
  tip_sadrzaja: string;
  izvor: string;
  velicina: number;
  datum_kreiranja: string;
  javno: number;
};

@Component({
  selector: 'app-korisnik-kolekcija',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './korisnik-kolekcija.html',
  styleUrls: ['./korisnik-kolekcija.scss'],
})
export class KorisnikKolekcijaStranica implements OnInit {
  private conf = inject<KonfiguracijaI>(APP_CONF);
  private route = inject(ActivatedRoute);

  id = 0;
  ucitavanje = true;
  poruka = '';
  kolekcija: Kolekcija | null = null;
  javnaKolekcija = false;
  ucitavanjeSadrzaja = true;
  porukaSadrzaj = '';
  sadrzaji: Sadrzaj[] = [];

  async ngOnInit() {
    const idParam = this.route.snapshot.paramMap.get('id');
    this.id = Number(idParam);
    if (!this.id || Number.isNaN(this.id)) {
      this.poruka = 'Nije proslijeđen ispravan ID kolekcije!';
      this.ucitavanje = false;
      this.ucitavanjeSadrzaja = false;
      return;
    }
    await this.ucitajKolekciju();
    await this.ucitajSadrzaj();
  }

  private async ucitajKolekciju() {
    this.ucitavanje = true;
    this.poruka = '';
    this.kolekcija = null;
    const res = await fetch(`${this.conf.restServis}/kolekcije/${this.id}`, {
      method: 'GET',
      credentials: 'include',
    });
    if (res.status === 401) {
      this.poruka = 'Moraš biti prijavljen.';
      this.ucitavanje = false;
      return;
    }
    if (!res.ok) {
      this.poruka = 'Greška pri dohvaćanju kolekcije.';
      this.ucitavanje = false;
      return;
    }
    this.kolekcija = (await res.json()) as Kolekcija;
    this.javnaKolekcija = this.kolekcija.javno == 1;
    this.ucitavanje = false;
  }

  async spremiJavnostKolekcije() {
    if (!this.kolekcija) return;
    const novoStanje = this.javnaKolekcija ? 1 : 0;
    const res = await fetch(`${this.conf.restServis}/kolekcije/${this.id}/javnost`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ javno: novoStanje }),
    });
    if (res.ok) {
      alert('Promjena uspješno spremljena!');
      return;
    }
    let greska: any = {};
    try { greska = await res.json(); } catch {}
    alert('Greška: ' + (greska?.greska ?? 'Greška'));
  }

  private async ucitajSadrzaj() {
    this.ucitavanjeSadrzaja = true;
    this.porukaSadrzaj = '';
    this.sadrzaji = [];
    const res = await fetch(`${this.conf.restServis}/kolekcije/${this.id}/sadrzaj`, {
      method: 'GET',
      credentials: 'include',
    });

    if (res.status === 401) {
      this.porukaSadrzaj = 'Moraš biti prijavljen.';
      this.ucitavanjeSadrzaja = false;
      return;
    }

    if (!res.ok) {
      this.porukaSadrzaj = 'Greška pri dohvaćanju sadržaja.';
      this.ucitavanjeSadrzaja = false;
      return;
    }

    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) {
      this.porukaSadrzaj = 'Kolekcija je prazna.';
      this.ucitavanjeSadrzaja = false;
      return;
    }
    this.sadrzaji = data as Sadrzaj[];
    this.ucitavanjeSadrzaja = false;
  }

  async spremiJavnostSadrzaja(idSadrzaja: number, javno: boolean) {
    const res = await fetch(
      `${this.conf.restServis}/kolekcije/${this.id}/sadrzaj/${idSadrzaja}/javnost`,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ javno: javno ? 1 : 0 }),
      }
    );
    if (!res.ok) {
      let greska: any = {};
      try { greska = await res.json(); } catch {}
      alert('Greška: ' + (greska?.greska ?? 'Greška'));
      return;
    }
    alert('Promjena uspješno spremljena!');
  }

  async postaviIstaknutu(idSadrzaja: number) {
    const res = await fetch(`${this.conf.restServis}/kolekcije/${this.id}/istaknuta-slika`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ idSadrzaja }),
    });
    if (res.ok) {
      alert('Istaknuta slika postavljena!');
      return;
    }
    let greska: any = {};
    try { greska = await res.json(); } catch {}
    alert('Greška: ' + (greska?.greska ?? 'Greška'));
  }

  async obrisiSadrzaj(idSadrzaja: number) {
    if (!confirm('Jeste li sigurni da želite obrisati ovaj sadržaj?')) return;
    const res = await fetch(`${this.conf.restServis}/kolekcije/${this.id}/sadrzaj/${idSadrzaja}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    if (res.ok) {
      this.sadrzaji = this.sadrzaji.filter(s => s.id_sadrzaja !== idSadrzaja);
      alert('Sadržaj obrisan!');
      return;
    }
    let greska: any = {};
    try { greska = await res.json(); } catch {}
    alert('Greška: ' + (greska?.greska ?? 'Greška'));
  }
}
