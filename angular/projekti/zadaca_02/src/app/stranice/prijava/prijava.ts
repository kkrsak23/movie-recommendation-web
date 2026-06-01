import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { APP_CONF, KonfiguracijaI } from '../../servisi/konfiguracija';
import { Router } from '@angular/router';

@Component({
  selector: 'app-prijava',
  imports: [CommonModule, FormsModule],
  templateUrl: './prijava.html',
  styleUrls: ['./prijava.scss'],
})
export class Prijava {
  private conf = inject<KonfiguracijaI>(APP_CONF);

  korime = '';
  lozinka = '';
  poruka = '';

  constructor(private router: Router) {}
  async prijava(event: Event): Promise<void> {
    event.preventDefault();
    this.poruka = '';
    const korime = this.korime.trim();
    const lozinka = this.lozinka;
    if (!korime || !lozinka) {
      this.poruka = 'Unesite korisničko ime i lozinku.';
      return;
    }
    try {
      const url = `${this.conf.restServis}/korisnici/${encodeURIComponent(
        korime
      )}/prijava`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ lozinka }),
      });
      if (!res.ok) {
        const text = await res.text();
        this.poruka = text || 'Neispravni podaci za prijavu';
        return;
      }
      await this.router.navigate(['/']);
    } catch (e: any) {
      this.poruka = e?.message ?? 'Greška pri prijavi';
    }
  }
}
