import { Request, Response } from "express";
import { SadrzajDAO } from "./sadrzajDAO.js";
import { RWASession } from "../servisI/korisniciI.js";

export class RestSadrzaj {
    private sdao;
    constructor() {
        this.sdao = new SadrzajDAO();
    }

    async getSadrzajKolekcije(zahtjev: Request, odgovor: Response) {
        odgovor.type("application/json");
        const sesija = zahtjev.session as RWASession;
        if (!sesija || sesija.id_korisnika == null) {
            return odgovor.status(401).json({ greska: "Korisnik nije prijavljen." });
        }
        const idKolekcije = Number(zahtjev.params["id"]);
        if (!idKolekcije) {
            return odgovor.status(400).json({ greska: "Nedostaje ID kolekcije." });
        }
        try {
            const sadrzaji = await this.sdao.dajSadrzajKolekcije(idKolekcije);
            return odgovor.json(sadrzaji);
        } catch (err) {
            console.error(err);
            return odgovor.status(500).json({ greska: "Greška pri dohvaćanju sadržaja kolekcije." });
        }
    }

    async getJavniSadrzajKolekcije(zahtjev: Request, odgovor: Response) {
        odgovor.type("application/json");

        const idKolekcije = Number(zahtjev.params["id"]);
        if (!idKolekcije) {
            return odgovor.status(400).json({ greska: "Nedostaje ID kolekcije." });
        }

        try {
            const sadrzaji = await this.sdao.dajJavniSadrzaj(idKolekcije); 
            return odgovor.json(sadrzaji);
        } catch (err) {
            console.error(err);
            return odgovor.status(500).json({ greska: "Greška pri dohvaćanju javnog sadržaja kolekcije." });
        }
    }

    async promijeniJavnostSadrzaja(zahtjev: Request, odgovor: Response) {
        const idSadrzaja = Number(zahtjev.params["idSadrzaja"]);
        const { javno } = zahtjev.body;

        console.log(`Promjena javnosti sadržaja ID: ${idSadrzaja} na: ${javno}`);

        if (javno !== 0 && javno !== 1) {
            console.error("Neispravna vrijednost 'javno':", javno);
            return odgovor.status(400).json({ greska: "Neispravna vrijednost 'javno'!" });
        }

        try {
            await this.sdao.promijeniJavnostSadrzaja(idSadrzaja, javno);
            return odgovor.json({ status: "OK" });
        } catch (err) {
            console.error("Greška pri promjeni javnosti sadržaja:", err);
            return odgovor.status(500).json({ greska: "Greška pri promjeni javnosti sadržaja." });
        }
    }

    async pretraziJavniSadrzajPoNazivu(zahtjev: Request, odgovor: Response) {
        odgovor.type("application/json");

        const sesija = zahtjev.session as RWASession;
        if (!sesija || sesija.id_korisnika == null) {
            return odgovor.status(401).json({ greska: "Korisnik nije prijavljen." });
        }

        const trazi = String(zahtjev.query["trazi"] ?? "").trim();
        if (trazi.length < 3) {
            return odgovor.json([]);
        }

        try {
            const rezultat = await this.sdao.pretraziJavniSadrzajPoNazivu(trazi);
            return odgovor.json(rezultat);
        } catch (err) {
            console.error(err);
            return odgovor.status(500).json({ greska: "Greška pri pretraživanju sadržaja." });
        }
    }

    async getAutoriJavnogSadrzaja(zahtjev: Request, odgovor: Response) {
        odgovor.type("application/json");

        const sesija = zahtjev.session as RWASession;
        if (!sesija || sesija.id_korisnika == null) {
            return odgovor.status(401).json({ greska: "Korisnik nije prijavljen." });
        }

        try {
            const autori = await this.sdao.dajAutoreJavnogSadrzaja();
            return odgovor.json(autori);
        } catch (err) {
            console.error(err);
            return odgovor.status(500).json({ greska: "Greška pri dohvaćanju autora." });
        }
        }

    async filtrirajJavniSadrzaj(zahtjev: Request, odgovor: Response) {
        odgovor.type("application/json");

        const sesija = zahtjev.session as RWASession;
        if (!sesija || sesija.id_korisnika == null) {
            return odgovor.status(401).json({ greska: "Korisnik nije prijavljen." });
        }

        const autor = String(zahtjev.query["autor"] ?? "").trim();
        const datumOd = String(zahtjev.query["datumOd"] ?? "").trim();
        const datumDo = String(zahtjev.query["datumDo"] ?? "").trim();

        if (!autor && !datumOd && !datumDo) {
            return odgovor.json([]);
        }

        try {
            const rezultat = await this.sdao.filtrirajJavniSadrzaj(
            autor || undefined,
            datumOd || undefined,
            datumDo || undefined
            );
            return odgovor.json(rezultat);
        } catch (err) {
            console.error(err);
            return odgovor.status(500).json({ greska: "Greška pri filtriranju sadržaja." });
        }
    }
}
