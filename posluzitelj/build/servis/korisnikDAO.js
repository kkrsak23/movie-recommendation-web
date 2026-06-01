import Baza from "../zajednicko/sqliteBaza.js";
export class KorisnikDAO {
    baza;
    constructor() {
        this.baza = new Baza("podaci/RWA2025kkrsak23.sqlite");
        this.baza.spoji();
    }
    async dajSve() {
        let sql = "SELECT * FROM korisnik;";
        var podaci = (await this.baza.dajPodatke(sql, []));
        let rezultat = new Array();
        for (let p of podaci) {
            let k = {
                id: p["id_korisnika"],
                ime: p["ime"],
                prezime: p["prezime"],
                grad: p["grad"],
                postanski_broj: p["postanski_broj"],
                adresa: p["adresa"],
                korime: p["korime"],
                lozinkaHash: p["lozinkaHash"],
                sol: p["sol"],
                email: p["email"],
                neuspjesne_prijave: p["neuspjesne_prijave"],
                blokiran: p["blokiran"],
                Tip_korisnika_id: p["Tip_korisnika_id"]
            };
            rezultat.push(k);
        }
        return rezultat;
    }
    async daj(korime) {
        let sql = "SELECT * FROM korisnik WHERE korime=?;";
        var podaci = (await this.baza.dajPodatke(sql, [
            korime,
        ]));
        if (podaci.length == 1 && podaci[0] != undefined) {
            let p = podaci[0];
            let k = {
                id: p["id_korisnika"],
                ime: p["ime"],
                prezime: p["prezime"],
                grad: p["grad"],
                postanski_broj: p["postanski_broj"],
                adresa: p["adresa"],
                korime: p["korime"],
                lozinkaHash: p["lozinkaHash"],
                sol: p["sol"],
                email: p["email"],
                neuspjesne_prijave: p["neuspjesne_prijave"],
                blokiran: p["blokiran"],
                Tip_korisnika_id: p["Tip_korisnika_id"]
            };
            return k;
        }
        return null;
    }
    dodaj(korisnik) {
        console.log(korisnik);
        let sql = `INSERT INTO korisnik 
					(ime,prezime,grad,postanski_broj,adresa,korime,lozinkaHash,sol,email,neuspjesne_prijave,blokiran,tip_korisnika_id)
					VALUES (?,?,?,?,?,?,?,?,?,0,0,?)`;
        let podaci = [
            korisnik.ime,
            korisnik.prezime,
            korisnik.grad,
            korisnik.postanski_broj,
            korisnik.adresa,
            korisnik.korime,
            korisnik.lozinkaHash,
            korisnik.sol,
            korisnik.email,
            1
        ];
        this.baza.ubaciAzurirajPodatke(sql, podaci);
        return true;
    }
    obrisi(korime) {
        let sql = "DELETE FROM korisnik WHERE korime=?";
        this.baza.ubaciAzurirajPodatke(sql, [korime]);
        return true;
    }
    azuriraj(korime, korisnik) {
        let sql = `UPDATE korisnik SET ime=?, prezime=?, lozinka=?, email=? WHERE korime=?`;
        let podaci = [
            korisnik.ime,
            korisnik.prezime,
            korisnik.adresa,
            korisnik.email,
            korisnik.blokiran,
            korisnik.Tip_korisnika_id,
            korime,
        ];
        this.baza.ubaciAzurirajPodatke(sql, podaci);
        return true;
    }
    async povecajNeuspjesne(korime) {
        let sql = `
			UPDATE korisnik
			SET neuspjesne_prijave = neuspjesne_prijave + 1
			WHERE korime = ?
		`;
        await this.baza.ubaciAzurirajPodatke(sql, [korime]);
    }
    async resetirajNeuspjesne(korime) {
        let sql = `
			UPDATE korisnik
			SET neuspjesne_prijave = 0
			WHERE korime = ?
		`;
        await this.baza.ubaciAzurirajPodatke(sql, [korime]);
    }
    async blokiraj(korime) {
        let sql = `
			UPDATE korisnik
			SET blokiran = 1
			WHERE korime = ?
		`;
        await this.baza.ubaciAzurirajPodatke(sql, [korime]);
    }
    async odblokiraj(korime) {
        let sql = `
			UPDATE korisnik
			SET blokiran = 0, neuspjesne_prijave = 0
			WHERE korime = ?
		`;
        await this.baza.ubaciAzurirajPodatke(sql, [korime]);
    }
    async postaviUlogu(korime, novaUloga) {
        let sql = `
			UPDATE korisnik
			SET Tip_korisnika_id = ?
			WHERE korime = ?
		`;
        await this.baza.ubaciAzurirajPodatke(sql, [novaUloga, korime]);
    }
}
//# sourceMappingURL=korisnikDAO.js.map