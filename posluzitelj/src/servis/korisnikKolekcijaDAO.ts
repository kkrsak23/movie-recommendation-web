import Baza from "../zajednicko/sqliteBaza.js";
import { KolekcijaI } from "../servisI/kolekcijeI.js";

export class KorisnikKolekcijaDAO {
    private baza: Baza;
    constructor() {
        this.baza = new Baza("podaci/RWA2025kkrsak23.sqlite");
        this.baza.spoji();
    }

    async dodajKorisnikaUKolekciju(idKorisnika: number, idKolekcije: number): Promise<void> {
        const sql = `
            INSERT INTO KorisnikKolekcija
            (Korisnik_id_korisnika, Kolekcija_id_kolekcija, datum_dodjele)
            VALUES (?, ?, datetime('now'))
        `;
        await this.baza.ubaciAzurirajPodatke(sql, [
            idKorisnika,
            idKolekcije
        ]);
    }

    async korisnikVecUDodan(idKorisnika: number, idKolekcije: number): Promise<boolean> {
        const sql = `
            SELECT 1 FROM KorisnikKolekcija
            WHERE Korisnik_id_korisnika = ? AND Kolekcija_id_kolekcija = ?
        `;
        const podaci = await this.baza.dajPodatke(sql, [idKorisnika, idKolekcije]);
        return podaci.length > 0;
    }

    async dajKorisnikeZaKolekciju(idKolekcije: number): Promise<any[]> {
        const sql = `
            SELECT k.id_korisnika, k.ime, k.prezime, k.korime, k.email
            FROM KorisnikKolekcija kk
            JOIN Korisnik k ON kk.Korisnik_id_korisnika = k.id_korisnika
            WHERE kk.Kolekcija_id_kolekcija = ?
        `;
        return await this.baza.dajPodatke(sql, [idKolekcije]);
    }

    async dajKolekcijeZaKorisnika(idKorisnika: number): Promise<Array<KolekcijaI>> {
        const sql = `
            SELECT k.*
            FROM KorisnikKolekcija kk
            JOIN Kolekcija k ON kk.Kolekcija_id_kolekcija = k.id_kolekcija
            WHERE kk.Korisnik_id_korisnika = ?
        `;

        const podaci = await this.baza.dajPodatke(sql, [idKorisnika]);

        const rezultat: Array<KolekcijaI> = [];
        for (const p of podaci) {
            rezultat.push({
                id_kolekcija: p["id_kolekcija"],
                naziv: p["naziv"],
                opis: p["opis"],
                istaknuta_slika: p["istaknuta_slika"],
                datum_kreiranja: p["datum_kreiranja"],
                javno: p["javno"],
                kreator_id_korisnika: p["kreator_id_korisnika"]
            });
        }
        return rezultat;
    }

    async korisnikImaPravo(korime: string, idKolekcije: number): Promise<boolean> {
        const sql = `
            SELECT 1
            FROM KorisnikKolekcija kk
            JOIN Korisnik k ON kk.Korisnik_id_korisnika = k.id_korisnika
            WHERE k.korime = ? AND kk.Kolekcija_id_kolekcija = ?
        `;

        const podaci = await this.baza.dajPodatke(sql, [korime, idKolekcije]);
        return podaci.length > 0;
    }

}
