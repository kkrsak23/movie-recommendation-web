import Baza from "../zajednicko/sqliteBaza.js";

export class KolekcijaSadrzajDAO {
    private baza: Baza;

    constructor() {
        this.baza = new Baza("podaci/RWA2025kkrsak23.sqlite");
        this.baza.spoji();
    }

    async dodaj(idKolekcije: number, idSadrzaja: number) {
        const sql = `
            INSERT INTO KolekcijaSadrzaj
                (Kolekcija_id_kolekcija, Multimedijski_sadrzaj_id_sadrzaja, datum_dodavanja)
            VALUES (?, ?, datetime('now'))
        `;

        await this.baza.ubaciAzurirajPodatke(sql, [idKolekcije, idSadrzaja]);
    }

    async postoji(idKolekcije: number, idSadrzaja: number): Promise<boolean> {
        const sql = `
            SELECT 1
            FROM KolekcijaSadrzaj
            WHERE Kolekcija_id_kolekcija = ? 
              AND Multimedijski_sadrzaj_id_sadrzaja = ?
        `;

        const r = await this.baza.dajPodatke(sql, [idKolekcije, idSadrzaja]);
        return r.length > 0;
    }

    async obrisi(idKolekcije: number, idSadrzaja: number) {
        const sql = `
            DELETE FROM KolekcijaSadrzaj
            WHERE Kolekcija_id_kolekcija = ?
            AND Multimedijski_sadrzaj_id_sadrzaja = ?
        `;

        await this.baza.ubaciAzurirajPodatke(sql, [idKolekcije, idSadrzaja]);
    }
}
