import { Request, Response } from "express";
import { KolekcijaDAO } from "./kolekcijaDAO.js";
import { KolekcijaI } from "../servisI/kolekcijeI.js";
import { KorisnikKolekcijaDAO } from "./korisnikKolekcijaDAO.js";
import { RWASession } from "../servisI/korisniciI.js";
import { KorisnikDAO } from "./korisnikDAO.js";
import { SadrzajDAO } from "./sadrzajDAO.js";
import { KolekcijaSadrzajDAO } from "./kolekcijaSadrzajDAO.js";

export class RestKolekcija {
    private kdao;
    private kkdao;
    private korisnikdao;
    private sdao;
    private ksdao;

    constructor() {
        this.kdao = new KolekcijaDAO();
        this.kkdao = new KorisnikKolekcijaDAO();
        this.korisnikdao = new KorisnikDAO();
        this.sdao = new SadrzajDAO();
        this.ksdao = new KolekcijaSadrzajDAO();
    }

    async getJavneKolekcije(zahtjev: Request, odgovor: Response) {
        odgovor.type("application/json");
        try {
            let kolekcije: Array<KolekcijaI> = await this.kdao.dohvatiJavne();
            odgovor.status(200).send(JSON.stringify(kolekcije));
        } catch (err) {
            console.log(err);
            odgovor.status(500);
            odgovor.send(JSON.stringify({ greska: "Greška pri dohvaćanju javnih kolekcija" }));
        }
    }

    async getSveKolekcije(zahtjev: Request, odgovor: Response) {
        odgovor.type("application/json");
        const sesija = zahtjev.session as RWASession;
        if (!sesija || sesija.uloga === null || (sesija.uloga !== 2 && sesija.uloga !== 3)) {
            return odgovor.status(403).json({ greska: "Nemaš ovlasti." });
        }
        try {
            const kolekcije = await this.kdao.dohvatiSve();
            return odgovor.json(kolekcije);
        } catch (err) {
            console.error(err);
            return odgovor.status(500).json({ greska: "Greška pri dohvaćanju kolekcija." });
        }
    }

    async getMojeKolekcije(zahtjev: Request, odgovor: Response) {
        odgovor.type("application/json");
        const sesija = zahtjev.session as RWASession;

        if (!sesija || sesija.id_korisnika == null) {
            return odgovor.status(401).json({ greska: "Korisnik nije prijavljen." });
        }

        const idKorisnika = sesija.id_korisnika;

        try {
            const kolekcije = await this.kkdao.dajKolekcijeZaKorisnika(idKorisnika);
            return odgovor.json(kolekcije);
        } catch (err) {
            console.error(err);
            return odgovor.status(500).json({ greska: "Greška pri dohvaćanju korisničkih kolekcija." });
        }
    }


    async getKolekcija(zahtjev: Request, odgovor: Response) {
        odgovor.type("application/json");
        const id = zahtjev.params["id"];
        if (!id) {
            odgovor.status(400).json({ greska: "Nedostaje ID kolekcije" });
            return;
        }
        const kolekcija = await this.kdao.dajJednuSve(Number(id));
        if (!kolekcija) {
            odgovor.status(404).json({ greska: "Kolekcija ne postoji ili nije javna" });
            return;
        }
        odgovor.json(kolekcija);
    }

    async kreirajKolekciju(zahtjev: Request, odgovor: Response) {
        odgovor.type("application/json");
        const sesija = zahtjev.session as RWASession;
        if (!sesija || sesija.uloga === null || (sesija.uloga !== 2 && sesija.uloga !== 3)) {
            odgovor.status(403).json({ greska: "Nemaš ovlasti za kreiranje kolekcije." });
            return;
        }
        if (sesija.id_korisnika === null) {
            odgovor.status(401).json({ greska: "Korisnik nije prijavljen." });
            return;
        }
        const kreatorId: number = sesija.id_korisnika;
        const podaci = zahtjev.body;
        if (!podaci.naziv) {
            odgovor.status(400).json({ greska: "Naziv kolekcije je obavezan." });
            return;
        }
        try {
            const noviId = await this.kdao.kreirajKolekciju(podaci, kreatorId);

            odgovor.json({
                poruka: "Kolekcija uspješno kreirana.",
                id: noviId,
                kreator_id_korisnika: kreatorId
            });
        } catch (err) {
            console.error(err);
            odgovor.status(500).json({ greska: "Greška pri kreiranju kolekcije." });
        }
    }

    async dodajKorisnikaUKolekciju(zahtjev: Request, odgovor: Response) {
        odgovor.type("application/json");
        const sesija = zahtjev.session as RWASession;
        if (!sesija || sesija.uloga === null || (sesija.uloga !== 2 && sesija.uloga !== 3)) {
            return odgovor.status(403).json({ greska: "Nemaš ovlasti." });
        }
        const idKolekcije = Number(zahtjev.params["id"]);
        if (!idKolekcije) {
            return odgovor.status(400).json({ greska: "Nedostaje ID kolekcije." });
        }
        const korime = zahtjev.body.korime;
        if (!korime) {
            return odgovor.status(400).json({ greska: "Nedostaje korime korisnika." });
        }
        const korisnik = await this.korisnikdao.daj(korime);
        if (!korisnik) {
            return odgovor.status(404).json({ greska: "Korisnik ne postoji." });
        }
        const idKorisnika = korisnik.id;
        const kolekcija = await this.kdao.dajJednuSve(idKolekcije);
        if (!kolekcija) {
            return odgovor.status(404).json({ greska: "Kolekcija ne postoji." });
        }
        const vecDodan = await this.kkdao.korisnikVecUDodan(idKorisnika, idKolekcije);
        if (vecDodan) {
            return odgovor.status(409).json({ greska: "Korisnik je već dodan." });
        }
        await this.kkdao.dodajKorisnikaUKolekciju(idKorisnika, idKolekcije);
        return odgovor.json({ poruka: "Korisnik dodan u kolekciju." });
    }

    async getKorisniciKolekcije(zahtjev: Request, odgovor: Response) {
        odgovor.type("application/json");
        const idKolekcije = Number(zahtjev.params["id"]);
        if (!idKolekcije) {
            odgovor.status(400).json({ greska: "Nedostaje ID kolekcije." });
            return;
        }
        try {
            const korisnici = await this.kkdao.dajKorisnikeZaKolekciju(idKolekcije);
            odgovor.json(korisnici);
        } catch (err) {
            console.error(err);
            odgovor.status(500).json({ greska: "Greška pri dohvaćanju korisnika kolekcije." });
        }
    }

    async promijeniJavnost(zahtjev: Request, odgovor: Response) {
        odgovor.type("application/json");
        const sesija = zahtjev.session as RWASession;
        if (!sesija || !sesija.id_korisnika) {
            return odgovor.status(401).json({ greska: "Nisi prijavljen." });
        }
        const idKolekcije = Number(zahtjev.params["id"]);
        if (!idKolekcije) {
            return odgovor.status(400).json({ greska: "Nedostaje ID kolekcije." });
        }
        const { javno } = zahtjev.body;
        if (javno === undefined || (javno !== 0 && javno !== 1)) {
            return odgovor.status(400).json({ greska: "Neispravan parametar 'javno'." });
        }
        try {
            const kolekcija = await this.kdao.dajJednuSve(idKolekcije);
            if (!kolekcija) {
                return odgovor.status(404).json({ greska: "Kolekcija ne postoji." });
            }
            const korisnikId = sesija.id_korisnika;
            const imaPravo = await this.kkdao.korisnikVecUDodan(korisnikId, idKolekcije);
            if (!imaPravo) {
                return odgovor.status(403).json({ greska: "Nemaš ovlasti za uređivanje ove kolekcije." });
            }
            await this.kdao.promijeniJavnost(idKolekcije, javno);
            return odgovor.json({ poruka: "Javnost kolekcije ažurirana." });
        } catch (err) {
            console.error(err);
            return odgovor.status(500).json({ greska: "Greška u spremanju." });
        }
    }

    async postaviIstaknutuSliku(zahtjev: Request, odgovor: Response) {
        const idKolekcije = Number(zahtjev.params["id"]);
        const { idSadrzaja } = zahtjev.body;

        if (!idSadrzaja) {
            odgovor.status(400).json({ greska: "Nedostaje idSadrzaja!" });
            return;
        }
        const sadrzaj = await this.sdao.dajSadrzaj(idSadrzaja);

        if (!sadrzaj || !sadrzaj.putanja) {
            odgovor.status(404).json({ greska: "Sadržaj ne postoji!" });
            return;
        }

        await this.kdao.postaviIstaknutuSliku(idKolekcije, sadrzaj.putanja);
        odgovor.json({ status: "OK" });
    }

    async obrisiSadrzaj(zahtjev: Request, odgovor: Response) {
        const idKolekcije = Number(zahtjev.params["id"]);
        const idSadrzaja = Number(zahtjev.params["idSadrzaja"]);
        if (!idKolekcije || !idSadrzaja) {
            return odgovor.status(400).json({ greska: "Nedostaju parametri." });
        }
        const sesija = zahtjev.session as RWASession;
        if (!sesija?.id_korisnika) {
            return odgovor.status(401).json({ greska: "Niste prijavljeni." });
        }
        const imaPravo = await this.kkdao.korisnikVecUDodan(sesija.id_korisnika, idKolekcije);
        if (!imaPravo) {
            return odgovor.status(403).json({ greska: "Nemaš ovlasti za uređivanje ove kolekcije." });
        }
        await this.ksdao.obrisi(idKolekcije, idSadrzaja);
        return odgovor.json({ status: "OK" });
    }

}