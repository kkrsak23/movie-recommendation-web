import { KolekcijaI } from "../servisI/kolekcijeI.js";
import Baza from "../zajednicko/sqliteBaza.js";

export class KolekcijaDAO {
    private baza: Baza;

    constructor() {
        this.baza = new Baza("podaci/RWA2025kkrsak23.sqlite");
        this.baza.spoji();
    }

    async dohvatiSve(): Promise<Array<KolekcijaI>> {
        const sql = "SELECT * FROM Kolekcija;";
        const podaci = await this.baza.dajPodatke(sql, []);

        let rezultat = new Array<KolekcijaI>();
        for (let p of podaci) {
            let k: KolekcijaI = {
                id_kolekcija: p["id_kolekcija"],
                naziv: p["naziv"],
                opis: p["opis"],
                istaknuta_slika: p["istaknuta_slika"],
                datum_kreiranja: p["datum_kreiranja"],
                javno: p["javno"],
                kreator_id_korisnika: p["kreator_id_korisnika"]
            };
            rezultat.push(k);
        }
        return rezultat;
    }

    async dohvatiJavne(): Promise<Array<KolekcijaI>> {
        let sql = "SELECT * FROM Kolekcija WHERE javno = 1;";
        let podaci = (await this.baza.dajPodatke(sql, [])) as Array<KolekcijaI>;

        let rezultat = new Array<KolekcijaI>();
        for (let p of podaci) {
            let k: KolekcijaI = {
                id_kolekcija: p["id_kolekcija"],
                naziv: p["naziv"],
                opis: p["opis"],
                istaknuta_slika: p["istaknuta_slika"],
                datum_kreiranja: p["datum_kreiranja"],
                javno: p["javno"],
                kreator_id_korisnika: p["kreator_id_korisnika"]
            };
            rezultat.push(k);
        }
        return rezultat;
    }

    async dajJednu(id: number): Promise<KolekcijaI | null> {
        const sql = "SELECT * FROM Kolekcija WHERE id_kolekcija = ? AND javno = 1;";
        const podaci = (await this.baza.dajPodatke(sql, [id])) as Array<KolekcijaI>;
        if (podaci.length === 1 && podaci[0] !== undefined) {
            const k = podaci[0];
            return k;
        }
        return null;
    }

    async dajJednuSve(id: number): Promise<KolekcijaI | null> {
        const sql = "SELECT * FROM Kolekcija WHERE id_kolekcija = ?;";
        const podaci = await this.baza.dajPodatke(sql, [id]);
        if (podaci.length === 1) {
            return podaci[0];
        }
        return null;
    }

    async kreirajKolekciju(k: KolekcijaI, kreatorId: number): Promise<number> {
        const sql = `
            INSERT INTO Kolekcija 
            (naziv, opis, javno, istaknuta_slika, datum_kreiranja, kreator_id_korisnika)
            VALUES (?, ?, ?, ?, datetime('now'), ?)
        `;
        const params = [
            k.naziv,
            k.opis ?? null,
            k.javno ?? 0,
            k.istaknuta_slika ?? null,
            kreatorId
        ];
        const rezultat = await this.baza.ubaciAzurirajPodatke(sql, params);
        return rezultat.lastID; 
    }

    async promijeniJavnost(idKolekcije: number, javno: number): Promise<void> {
        const sql = `
            UPDATE Kolekcija
            SET javno = ?
            WHERE id_kolekcija = ?
        `;
        await this.baza.ubaciAzurirajPodatke(sql, [javno, idKolekcije]);
    }

    async postaviIstaknutuSliku(idKolekcije: number, putanja: string) {
        const sql = `
            UPDATE Kolekcija
            SET istaknuta_slika = ?
            WHERE id_kolekcija = ?
        `;

        await this.baza.ubaciAzurirajPodatke(sql, [putanja, idKolekcije]);
    }

}
