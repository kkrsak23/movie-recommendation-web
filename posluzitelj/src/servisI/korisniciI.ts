import { Session } from "express-session";

export interface KorisnikI {
    id: number;
	ime: string;
    prezime: string;
    grad: string;
    postanski_broj: number; 
    adresa: string;
    korime: string;
    lozinkaHash: string;
    sol: string;
    email: string;
    neuspjesne_prijave: number;
    blokiran: number;
    Tip_korisnika_id: number;
}

export interface RWASession extends Session {
	korisnik: string | null;
	korime: string | null;
    uloga: number | null;
    id_korisnika: number | null;
}
