import { Routes } from '@angular/router';
import { Pocetna } from './stranice/pocetna/pocetna';
import { Prijava } from './stranice/prijava/prijava';
import { Dokumentacija } from './stranice/dokumentacija/dokumentacija';
import { FilmoviPretrazivanje } from './stranice/filmovi-pretrazivanje/filmovi-pretrazivanje';
import { Registracija } from './stranice/registracija/registracija';
import { KolekcijaStranica } from './stranice/kolekcija/kolekcija';
import { KorisnikStranica } from './stranice/korisnik/korisnik';
import { KorisnikKolekcijaStranica } from './stranice/korisnik-kolekcija/korisnik-kolekcija';
import { ModeratorStranica } from './stranice/moderator/moderator';
import { AdminStranica } from './stranice/admin/admin';
import { JavniSadrzajStranica } from './stranice/javni-sadrzaj/javni-sadrzaj';

export const routes: Routes = [
  { path: '', component: Pocetna},
  { path: 'prijava', component: Prijava },
  { path: 'dokumentacija', component: Dokumentacija },
  { path: 'filmovi-pretrazivanje', component: FilmoviPretrazivanje},
  { path: 'registracija', component: Registracija },
  { path: 'kolekcija/:id', component: KolekcijaStranica },
  { path: 'korisnik', component: KorisnikStranica },
  { path: 'korisnik-kolekcija/:id', component: KorisnikKolekcijaStranica },
  { path: 'moderator', component: ModeratorStranica },
  { path: 'admin', component: AdminStranica },
  { path: 'javni-sadrzaj', component: JavniSadrzajStranica }
];
