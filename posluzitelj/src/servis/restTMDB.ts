import { FilmoviTmdbI, ZanrTmdbI } from "../servisI/tmdbI.js";
import { dajNasumceBroj } from "../zajednicko/kodovi.js";
import { Request, Response } from "express";
import { TMDBklijent } from "./klijentTMDB.js";
import { RWASession } from "../servisI/korisniciI.js";

import { SadrzajDAO } from "./sadrzajDAO.js";
import { KolekcijaSadrzajDAO } from "./kolekcijaSadrzajDAO.js";
import { KorisnikKolekcijaDAO } from "./korisnikKolekcijaDAO.js";


export class RestTMDB {
	private tmdbKlijent: TMDBklijent;
	private sadrzajDAO: SadrzajDAO;
	private kolekcijaSadrzajDAO: KolekcijaSadrzajDAO;
	private korisnikKolekcijaDAO: KorisnikKolekcijaDAO;


	constructor(api_kljuc: string) {
		this.tmdbKlijent = new TMDBklijent(api_kljuc);
		this.sadrzajDAO = new SadrzajDAO();
		this.kolekcijaSadrzajDAO = new KolekcijaSadrzajDAO();
		this.korisnikKolekcijaDAO = new KorisnikKolekcijaDAO();


		console.log(api_kljuc);

		this.tmdbKlijent
			.dohvatiFilm(500)
			.then((podaci: any) => {
				if (podaci.status_code == 7) {
					console.log("Servis TMDB ne vraća podatke. Provjerite API ključ!");
				} else {
					console.log("Servis TMDB vraća podatke!");
				}
			})
			.catch(console.log);
	}

	getZanr(zahtjev: Request, odgovor: Response) {
		this.tmdbKlijent
			.dohvatiZanrove()
			.then((zanrovi: Array<ZanrTmdbI>) => {
				odgovor.type("application/json");
				odgovor.json(zanrovi);
			})
			.catch((greska) => {
				odgovor.json(greska);
			});
	}

	getFilmovi(zahtjev: Request, odgovor: Response) {
		odgovor.type("application/json");
		let sesija = zahtjev.session as RWASession;
		if (!sesija.korisnik) {
			odgovor.status(401).send({ greska: "Neautoriziran pristup!" });
			return;
		}
		let stranica = zahtjev.query["stranica"];
		let trazi = zahtjev.query["trazi"];
		if (
			!stranica ||
			!trazi ||
			typeof stranica != "string" ||
			typeof trazi != "string"
		) {
			odgovor.status(417).send({ greska: "neocekivani podaci" });
			return;
		}
		this.tmdbKlijent
			.pretraziFilmovePoNazivu(trazi, parseInt(stranica))
			.then((filmovi: FilmoviTmdbI) => {
				odgovor.send(filmovi);
			})
			.catch((greska) => odgovor.json(greska));
	}

	async dohvatiNasumceFilm(zahtjev: Request, odgovor: Response) {
		let zanr = zahtjev.query["zanr"] ?? "";
		if (typeof zanr != "string") {
			odgovor.json({ greska: "fali žanr" });
			return;
		}
		this.tmdbKlijent
			.pretraziFilmovePoNazivu(zanr, 1)
			.then((filmovi: FilmoviTmdbI) => {
				let rez = [
					filmovi.results[dajNasumceBroj(0, 20)],
					filmovi.results[dajNasumceBroj(0, 20)],
				];
				odgovor.json(rez);
			})
			.catch((greska) => odgovor.json(greska));
	}

	async dodajFilm(zahtjev: Request, odgovor: Response) {
		odgovor.type("application/json");
		let sesija = zahtjev.session as RWASession;
		if (!sesija.korime) {
			odgovor.status(401).json({ greska: "Neautoriziran pristup!" });
			return;
		}
		const { idKolekcije, film } = zahtjev.body;

		if (!idKolekcije || !film || !film.id || !film.title || !film.poster_path) {
			odgovor.status(400).json({ greska: "Neispravni podaci!" });
			return;
		}
		let korime = sesija.korime;
		let smije = await this.korisnikKolekcijaDAO.korisnikImaPravo(korime, idKolekcije);
		if (!smije) {
			odgovor.status(403).json({ greska: "Nemate pravo dodavati sadržaj u ovu kolekciju!" });
			return;
		}
		const noviSadrzaj = {
			naziv: film.title,
			autor: "TMDB",
			tip_sadrzaja: "film",
			putanja: "https://image.tmdb.org/t/p/w500" + film.poster_path,
			izvor: "tmdb",
			velicina: 0,
			javno: 1,
		};
		const rez = await this.sadrzajDAO.dodajTMDBSadrzaj(noviSadrzaj);
		const idSadrzaja = rez.lastID ?? rez;
		await this.kolekcijaSadrzajDAO.dodaj(idKolekcije, idSadrzaja);
		odgovor.json({ status: "OK" });
	}
}
