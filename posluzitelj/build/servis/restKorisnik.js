import { KorisnikDAO } from "./korisnikDAO.js";
import * as kodovi from "../zajednicko/kodovi.js";
export class RestKorisnik {
    kdao;
    constructor() {
        this.kdao = new KorisnikDAO();
    }
    getKorisnici(zahtjev, odgovor) {
        odgovor.type("application/json");
        this.kdao.dajSve().then((korisnici) => {
            console.log(korisnici);
            odgovor.send(JSON.stringify(korisnici));
        });
    }
    async postKorisnici(zahtjev, odgovor) {
        odgovor.type("application/json");
        let podaci = zahtjev.body;
        if (zahtjev.body.korime == undefined || zahtjev.body.korime == "") {
            odgovor.status(417);
            odgovor.json({ greska: "Nevaljano korisničko ime" });
        }
        else {
            let korisnik = await this.kdao.daj(zahtjev.body.korime);
            if (korisnik == null) {
                let sol = kodovi.dajNasumceZnakove(16);
                let hash = kodovi.kreirajSHA256(zahtjev.body.lozinka, sol);
                podaci.sol = sol;
                podaci.lozinkaHash = hash;
                let poruka = this.kdao.dodaj(podaci);
                odgovor.send(JSON.stringify(poruka));
            }
            else {
                odgovor.status(417);
                odgovor.json({ greska: "Korisničko ime zauzeto!" });
            }
        }
    }
    deleteKorisnici(zahtjev, odgovor) {
        odgovor.type("application/json");
        odgovor.status(501);
        let poruka = { greska: "metoda nije implementirana" };
        odgovor.send(JSON.stringify(poruka));
    }
    putKorisnici(zahtjev, odgovor) {
        odgovor.type("application/json");
        odgovor.status(501);
        let poruka = { greska: "metoda nije implementirana" };
        odgovor.send(JSON.stringify(poruka));
    }
    async getKorisnik(zahtjev, odgovor) {
        odgovor.type("application/json");
        let korime = zahtjev.params["korime"];
        if (korime == undefined) {
            odgovor.send({ greska: "Nepostojeće korime" });
            return;
        }
        let korisnik = await this.kdao.daj(korime);
        console.log(korisnik);
        odgovor.send(JSON.stringify(korisnik));
    }
    getKorisnikPrijava(zahtjev, odgovor) {
        odgovor.type("application/json");
        let korime = zahtjev.params["korime"];
        if (!korime) {
            odgovor.status(401);
            odgovor.send(JSON.stringify({ greska: "Krivi podaci!" }));
            return;
        }
        this.kdao.daj(korime).then(async (korisnik) => {
            console.log(korisnik);
            console.log(zahtjev.body);
            if (!korisnik) {
                odgovor.status(401);
                odgovor.send(JSON.stringify({ greska: "Krivi podaci!" }));
                return;
            }
            if (korisnik.blokiran === 1) {
                odgovor.status(403);
                odgovor.send(JSON.stringify({ greska: "Korisnik je blokiran!" }));
                return;
            }
            let lozinka = kodovi.kreirajSHA256(zahtjev.body.lozinka, korisnik.sol);
            if (korisnik.lozinkaHash !== lozinka) {
                await this.kdao.povecajNeuspjesne(korime);
                let noviKorisnik = await this.kdao.daj(korime);
                if (noviKorisnik && noviKorisnik.neuspjesne_prijave >= 3) {
                    await this.kdao.blokiraj(korime);
                    odgovor.status(403);
                    odgovor.send(JSON.stringify({
                        greska: "Korisnik je blokiran zbog 3 neuspješne prijave!",
                    }));
                    return;
                }
                odgovor.status(401);
                odgovor.send(JSON.stringify({ greska: "Krivi podaci!" }));
                return;
            }
            await this.kdao.resetirajNeuspjesne(korime);
            let sesija = zahtjev.session;
            sesija.korisnik = korisnik.ime + " " + korisnik.prezime;
            sesija.korime = korisnik.korime;
            sesija.uloga = korisnik.Tip_korisnika_id;
            sesija.id_korisnika = korisnik.id;
            let odgovorKorisnik = {
                ime: korisnik.ime,
                prezime: korisnik.prezime,
                grad: korisnik.grad,
                postanski_broj: korisnik.postanski_broj,
                adresa: korisnik.adresa,
                email: korisnik.email,
                korime: korisnik.korime,
                blokiran: korisnik.blokiran,
                Tip_korisnika_id: korisnik.Tip_korisnika_id,
            };
            odgovor.send(JSON.stringify(odgovorKorisnik));
        });
    }
    postKorisnik(zahtjev, odgovor) {
        odgovor.type("application/json");
        odgovor.status(405);
        let poruka = { greska: "metoda nije dopuštena" };
        odgovor.send(JSON.stringify(poruka));
    }
    deleteKorisnik(zahtjev, odgovor) {
        odgovor.type("application/json");
        if (zahtjev.params["korime"] != undefined) {
            this.kdao.obrisi(zahtjev.params["korime"]);
            let poruka = { ok: "obrisan" };
            odgovor.send(JSON.stringify(poruka));
            return;
        }
        odgovor.status(407);
        let poruka = { greska: "Nedostaje podatak" };
        odgovor.send(JSON.stringify(poruka));
    }
    putKorisnik(zahtjev, odgovor) {
        odgovor.type("application/json");
        let korime = zahtjev.params["korime"];
        if (korime == undefined) {
            odgovor.status(401);
            odgovor.send(JSON.stringify({ greska: "Krivi podaci!" }));
            return;
        }
        let podaci = zahtjev.body;
        let poruka = this.kdao.azuriraj(korime, podaci);
        odgovor.send(JSON.stringify(poruka));
    }
    async blokiraj(zahtjev, odgovor) {
        let korime = zahtjev.params["korime"];
        if (!korime) {
            odgovor.status(400).json({ greska: "Nedostaje korisničko ime" });
            return;
        }
        let sesija = zahtjev.session;
        if (sesija.korime === korime) {
            odgovor.status(403).json({ greska: "Admin ne može blokirati sam sebe!" });
            return;
        }
        await this.kdao.blokiraj(korime);
        odgovor.json({ poruka: "Korisnik blokiran" });
    }
    async odblokiraj(zahtjev, odgovor) {
        let korime = zahtjev.params["korime"];
        if (!korime) {
            odgovor.status(400).json({ greska: "Nedostaje korisničko ime" });
            return;
        }
        let sesija = zahtjev.session;
        if (sesija.korime === korime) {
            odgovor.status(403).json({ greska: "Admin ne može odblokirati sam sebe!" });
            return;
        }
        await this.kdao.odblokiraj(korime);
        odgovor.json({ poruka: "Korisnik odblokiran" });
    }
    async promijeniUlogu(zahtjev, odgovor) {
        let korime = zahtjev.params["korime"];
        if (!korime) {
            odgovor.status(400).json({ greska: "Nedostaje korisničko ime" });
            return;
        }
        let sesija = zahtjev.session;
        if (sesija.korime === korime) {
            odgovor.status(403).json({ greska: "Admin ne može promijeniti svoju ulogu!" });
            return;
        }
        let korisnik = await this.kdao.daj(korime);
        if (!korisnik) {
            odgovor.status(404).json({ greska: "Korisnik ne postoji" });
            return;
        }
        let novaUloga = korisnik.Tip_korisnika_id === 1 ? 2 : 1;
        await this.kdao.postaviUlogu(korime, novaUloga);
        odgovor.json({ poruka: "Uloga promijenjena" });
    }
    getTrenutniKorisnik(zahtjev, odgovor) {
        odgovor.setHeader("Cache-Control", "no-store");
        const sesija = zahtjev.session;
        if (!sesija || !sesija.korime) {
            return odgovor.json(null);
        }
        return odgovor.json({
            korime: sesija.korime,
            uloga: sesija.uloga,
        });
    }
    odjava(zahtjev, odgovor) {
        const sesija = zahtjev.session;
        if (!sesija) {
            odgovor.clearCookie("connect.sid", { path: "/" });
            odgovor.json({ status: "odjavljen" });
            return;
        }
        sesija.korisnik = null;
        sesija.korime = null;
        sesija.uloga = null;
        sesija.id_korisnika = null;
        zahtjev.session.destroy((err) => {
            if (err) {
                odgovor.status(500).json({ greska: "Ne mogu obrisati sesiju" });
                return;
            }
            odgovor.clearCookie("connect.sid", { path: "/" });
            odgovor.json({ status: "odjavljen" });
        });
    }
}
//# sourceMappingURL=restKorisnik.js.map