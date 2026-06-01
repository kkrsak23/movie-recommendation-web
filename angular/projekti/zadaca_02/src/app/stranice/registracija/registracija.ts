import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { APP_CONF, KonfiguracijaI } from '../../servisi/konfiguracija';

@Component({
  selector: 'app-registracija',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './registracija.html',
  styleUrls: ['./registracija.scss'],
})
export class Registracija {
  private conf = inject<KonfiguracijaI>(APP_CONF);
  private router = inject(Router);

  poruka = '';
  ime = '';
  prezime = '';
  email = '';
  korime = '';
  lozinka = '';
  grad = '';
  postanski_broj = '';
  adresa = '';

  async registriraj() {
    this.poruka = '';
    const data = {
      ime: this.ime.trim(),
      prezime: this.prezime.trim(),
      grad: this.grad.trim(),
      postanski_broj: this.postanski_broj.trim(),
      adresa: this.adresa.trim(),
      lozinka: this.lozinka,
      email: this.email.trim(),
      korime: this.korime.trim(),
    };

    if (!data.korime || !data.lozinka) {
      this.poruka = 'Korisničko ime i lozinka ne smiju biti prazni!';
      return;
    }

    const url = `${this.conf.restServis}/korisnici`; 

    const odgovor = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    });

    if (odgovor.ok) {
      this.poruka = 'Korisnik dodan! Možete se prijaviti!';
      this.ime = '';
      this.prezime = '';
      this.email = '';
      this.korime = '';
      this.lozinka = '';
      this.grad = '';
      this.postanski_broj = '';
      this.adresa = '';
      return;
    }

    let greska: any = {};
    try {
      greska = await odgovor.json();
    } catch {
      greska = {};
    }
    this.poruka = `${odgovor.status} - ${greska?.greska ?? 'Greška!'}`;
  }
}
