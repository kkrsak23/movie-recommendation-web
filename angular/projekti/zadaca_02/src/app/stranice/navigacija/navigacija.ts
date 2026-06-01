import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter, Subscription } from 'rxjs';
import { APP_CONF, KonfiguracijaI } from '../../servisi/konfiguracija';

type Uloga = 'gost' | 'korisnik' | 'moderator' | 'admin' | 0 | 1 | 2 | 3;

interface TrenutniKorisnik {
  korime?: string;
  uloga?: Uloga;
}

@Component({
  selector: 'app-navigacija',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navigacija.html',
  styleUrls: ['./navigacija.scss'],
})
export class Navigacija implements OnInit, OnDestroy {
  private conf = inject<KonfiguracijaI>(APP_CONF);
  private sub?: Subscription;
  korisnik: TrenutniKorisnik | null = null;
  constructor(private router: Router) {}
  ngOnInit(): void {
    this.ucitajTrenutnog();
    this.sub = this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe(() => this.ucitajTrenutnog());
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  get jeUlogiran(): boolean {
    return !!this.korisnik?.korime;
  }

  get ulogaNorm(): 'gost' | 'korisnik' | 'moderator' | 'admin' {
    const u = this.korisnik?.uloga;
    if (u === 1 || u === 'korisnik') return 'korisnik';
    if (u === 2 || u === 'moderator') return 'moderator';
    if (u === 3 || u === 'admin') return 'admin';
    return 'gost';
  }

  get jeModerator(): boolean {
    return this.ulogaNorm === 'moderator' || this.ulogaNorm === 'admin';
  }

  get jeAdmin(): boolean {
    return this.ulogaNorm === 'admin';
  }

  async ucitajTrenutnog(): Promise<void> {
    try {
      const res = await fetch(`${this.conf.restServis}/korisnici/trenutni`, {
        method: 'GET',
        credentials: 'include',
      });
      if (!res.ok) {
        this.korisnik = null;
        return;
      }
      this.korisnik = (await res.json()) as TrenutniKorisnik;
    } catch {
      this.korisnik = null;
    }
  }

  async odjava(): Promise<void> {
    try {
      await fetch(`${this.conf.restServis}/korisnici/odjava`, {
        method: 'POST',
        credentials: 'include',
      });
    } finally {
      this.korisnik = null;
      await this.router.navigate(['/']);
      await this.ucitajTrenutnog(); 
    }
  }
}
