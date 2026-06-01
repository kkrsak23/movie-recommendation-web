import Baza from "../zajednicko/sqliteBaza.js";
import { SadrzajI } from "../servisI/sadrzajI.js";

export class SadrzajDAO {
    private baza: Baza;

    constructor() {
        this.baza = new Baza("podaci/RWA2025kkrsak23.sqlite");
        this.baza.spoji();
    }

    async dajSadrzajKolekcije(idKolekcije: number): Promise<Array<SadrzajI>> {
        const sql = `
            SELECT s.*
            FROM KolekcijaSadrzaj ks
            JOIN Multimedijski_sadrzaj s
                ON ks.Multimedijski_sadrzaj_id_sadrzaja = s.id_sadrzaja
            WHERE ks.Kolekcija_id_kolekcija = ?
        `;
        const podaci = await this.baza.dajPodatke(sql, [idKolekcije]);
        const rezultat: Array<SadrzajI> = [];
        for (let p of podaci) {
            rezultat.push({
                id_sadrzaja: p["id_sadrzaja"],
                naziv: p["naziv"],
                autor: p["autor"],
                tip_sadrzaja: p["tip_sadrzaja"],
                putanja: p["putanja"],
                izvor: p["izvor"],
                velicina: p["velicina"],
                datum_kreiranja: p["datum_kreiranja"],
                javno: p["javno"]
            });
        }
        return rezultat;
    }

    async dodajTMDBSadrzaj(podaci: any) {
        let putanja = podaci.putanja;
        if (putanja && !putanja.startsWith("http")) {
            putanja = "https://image.tmdb.org/t/p/w500" + putanja;
        }
        const sql = `
            INSERT INTO Multimedijski_sadrzaj
                (naziv, autor, tip_sadrzaja, putanja, izvor, velicina, javno, datum_kreiranja)
            VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))
        `;
        const rezultat = await this.baza.ubaciAzurirajPodatke(sql, [
            podaci.naziv,
            podaci.autor,
            podaci.tip_sadrzaja,
            putanja,
            podaci.izvor,
            podaci.velicina,
            podaci.javno
        ]);

        return rezultat;
    }

    async dajSadrzaj(idSadrzaja: number) {
        const sql = `SELECT * FROM Multimedijski_sadrzaj WHERE id_sadrzaja = ?`;
        const r = await this.baza.dajPodatke(sql, [idSadrzaja]);
        if (r.length === 0) return null;
        const s = r[0];
        if (s.putanja && !s.putanja.startsWith("http")) {
            s.putanja = "https://image.tmdb.org/t/p/w500" + s.putanja;
        }

        return s;
    }

    async dajJavniSadrzaj(idKolekcije: number): Promise<any[]> {
    const sql = `
        SELECT s.*
        FROM KolekcijaSadrzaj ks
        JOIN Multimedijski_sadrzaj s
            ON ks.Multimedijski_sadrzaj_id_sadrzaja = s.id_sadrzaja
        WHERE ks.Kolekcija_id_kolekcija = ? AND s.javno = 1
    `;

    const podaci = await this.baza.dajPodatke(sql, [idKolekcije]);

    const rezultat: Array<any> = [];
    for (let p of podaci) {
        rezultat.push({
            id_sadrzaja: p["id_sadrzaja"],
            naziv: p["naziv"],
            autor: p["autor"],
            tip_sadrzaja: p["tip_sadrzaja"],
            putanja: p["putanja"],
            izvor: p["izvor"],
            velicina: p["velicina"],
            datum_kreiranja: p["datum_kreiranja"],
            javno: p["javno"]
        });
    }
    return rezultat;
}



    async promijeniJavnostSadrzaja(idSadrzaja: number, javno: number) {
        const sql = `UPDATE Multimedijski_sadrzaj
                    SET javno = ?
                    WHERE id_sadrzaja = ?`;
        try {
            await this.baza.ubaciAzurirajPodatke(sql, [javno, idSadrzaja]);
        } catch (error) {
            console.error("Greška pri ažuriranju javnosti sadržaja:", error);
            throw new Error("Greška pri ažuriranju javnosti sadržaja.");
        }
    }

    async pretraziJavniSadrzajPoNazivu(trazi: string): Promise<SadrzajI[]> {
        const like = `%${trazi}%`;

        const sql = `
            SELECT
            id_sadrzaja,
            naziv,
            autor,
            tip_sadrzaja,
            putanja,
            izvor,
            velicina,
            datum_kreiranja,
            javno
            FROM Multimedijski_sadrzaj
            WHERE javno = 1 AND LOWER(naziv) LIKE LOWER(?)
            ORDER BY datum_kreiranja DESC
            LIMIT 50
        `;

        const podaci = await this.baza.dajPodatke(sql, [like]);

        const rezultat: SadrzajI[] = [];
        for (const p of podaci) {
            rezultat.push({
            id_sadrzaja: Number(p["id_sadrzaja"]),
            naziv: String(p["naziv"] ?? ""),
            autor: String(p["autor"] ?? ""),
            tip_sadrzaja: String(p["tip_sadrzaja"] ?? ""),
            putanja: String(p["putanja"] ?? ""),
            izvor: String(p["izvor"] ?? ""),
            velicina: Number(p["velicina"] ?? 0),
            datum_kreiranja: String(p["datum_kreiranja"] ?? ""),
            javno: Number(p["javno"] ?? 0),
            });
        }

        return rezultat;
    }

    async dajAutoreJavnogSadrzaja(): Promise<string[]> {
        const sql = `
        SELECT DISTINCT autor
        FROM Multimedijski_sadrzaj
        WHERE javno = 1 AND autor IS NOT NULL AND TRIM(autor) <> ''
        ORDER BY autor ASC
        `;
        const podaci = await this.baza.dajPodatke(sql, []) as Record<string, unknown>[];
        return podaci.map(p => String(p["autor"]));
    }

  async filtrirajJavniSadrzaj(
    autor?: string,
    datumOd?: string,
    datumDo?: string
  ): Promise<SadrzajI[]> {
    const where: string[] = ["javno = 1"];
    const params: (string | number)[] = [];

    if (autor && autor.trim().length > 0) {
      where.push("autor = ?");
      params.push(autor.trim());
    }

    if (datumOd && datumOd.trim().length > 0) {
      where.push("date(datum_kreiranja) >= date(?)");
      params.push(datumOd.trim());
    }

    if (datumDo && datumDo.trim().length > 0) {
      where.push("date(datum_kreiranja) <= date(?)");
      params.push(datumDo.trim());
    }

    const sql = `
      SELECT
        id_sadrzaja,
        naziv,
        autor,
        tip_sadrzaja,
        putanja,
        izvor,
        velicina,
        datum_kreiranja,
        javno
      FROM Multimedijski_sadrzaj
      WHERE ${where.join(" AND ")}
      ORDER BY datum_kreiranja DESC
      LIMIT 50
    `;

    const podaci = await this.baza.dajPodatke(sql, params);

    const rezultat: SadrzajI[] = [];
    for (const p of podaci) {
      rezultat.push({
        id_sadrzaja: Number(p["id_sadrzaja"]),
        naziv: String(p["naziv"] ?? ""),
        autor: String(p["autor"] ?? ""),
        tip_sadrzaja: String(p["tip_sadrzaja"] ?? ""),
        putanja: String(p["putanja"] ?? ""),
        izvor: String(p["izvor"] ?? ""),
        velicina: Number(p["velicina"] ?? 0),
        datum_kreiranja: String(p["datum_kreiranja"] ?? ""),
        javno: Number(p["javno"] ?? 0),
      });
    }

    return rezultat;
  }

}
