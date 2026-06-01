import { RestKorisnik } from "./restKorisnik.js";
import { RestKolekcija } from "./restKolekcija.js";
import { RestTMDB } from "./restTMDB.js";
import { RestSadrzaj } from "./restSadrzaj.js";
import { Konfiguracija } from "../zajednicko/konfiguracija.js";
import { Application } from "express";

export function pripremiPutanjeResursTMDB(
	server: Application,
	konf: Konfiguracija
) {
	let restTMDB = new RestTMDB(konf.dajKonf()["tmdbApiKeyV3"]);
	server.get("/api/tmdb/zanr", restTMDB.getZanr.bind(restTMDB));
	server.get("/api/tmdb/filmovi", restTMDB.getFilmovi.bind(restTMDB));
	server.get(
		"/api/tmdb/nasumceFilm",
		restTMDB.dohvatiNasumceFilm.bind(restTMDB)
	);
	server.post("/api/tmdb/dodaj-u-kolekciju", restTMDB.dodajFilm.bind(restTMDB));
	server.post("/api/tmdb/dodajFilm", restTMDB.dodajFilm.bind(restTMDB));
}

export function pripremiPutanjeResursKorisnika(
	server: Application,
	konf: Konfiguracija
) {
	let restKorisnik = new RestKorisnik();
	server.get("/api/korisnici", restKorisnik.getKorisnici.bind(restKorisnik));
	server.post("/api/korisnici", restKorisnik.postKorisnici.bind(restKorisnik));
	server.put("/api/korisnici", restKorisnik.putKorisnici.bind(restKorisnik));
	server.delete(
		"/api/korisnici",
		restKorisnik.deleteKorisnici.bind(restKorisnik)
	);
	server.get(
		"/api/korisnici/trenutni",
		restKorisnik.getTrenutniKorisnik.bind(restKorisnik)
	);
	server.post("/api/korisnici/odjava", restKorisnik.odjava.bind(restKorisnik));
	server.get(
		"/api/korisnici/:korime",
		restKorisnik.getKorisnik.bind(restKorisnik)
	);
	server.post(
		"/api/korisnici/:korime/prijava",
		restKorisnik.getKorisnikPrijava.bind(restKorisnik)
	);
	server.post(
		"/api/korisnici/:korime",
		restKorisnik.postKorisnik.bind(restKorisnik)
	);
	server.put(
		"/api/korisnici/:korime",
		restKorisnik.putKorisnik.bind(restKorisnik)
	);
	server.delete(
		"/api/korisnici/:korime",
		restKorisnik.deleteKorisnik.bind(restKorisnik)
	);
	server.put("/api/korisnici/:korime/blokiraj", restKorisnik.blokiraj.bind(restKorisnik));
	server.put("/api/korisnici/:korime/odblokiraj", restKorisnik.odblokiraj.bind(restKorisnik));
	server.put("/api/korisnici/:korime/uloga", restKorisnik.promijeniUlogu.bind(restKorisnik));
}

export function pripremiPutanjeResursKolekcija(
	server: Application,
	konf: Konfiguracija
) {
	let restKolekcija = new RestKolekcija();
	let restSadrzaj = new RestSadrzaj();
	server.get(
		"/api/moderator/kolekcije",
		restKolekcija.getSveKolekcije.bind(restKolekcija)
	);
	server.get(
		"/api/gost/kolekcije",
		restKolekcija.getJavneKolekcije.bind(restKolekcija)
	);
	server.get(
		"/api/kolekcije/:id", 
		restKolekcija.getKolekcija.bind(restKolekcija)
	);
	server.post(
		"/api/kolekcije",
		restKolekcija.kreirajKolekciju.bind(restKolekcija)
	);
	server.post(
		"/api/kolekcije/:id/korisnici",
		restKolekcija.dodajKorisnikaUKolekciju.bind(restKolekcija)
	);
	server.get(
		"/api/kolekcije/:id/korisnici",
		restKolekcija.getKorisniciKolekcije.bind(restKolekcija)
	);
	server.get(
		"/api/korisnik/kolekcije",
		restKolekcija.getMojeKolekcije.bind(restKolekcija)
	);
	server.put(
		"/api/kolekcije/:id/javnost",
		restKolekcija.promijeniJavnost.bind(restKolekcija)
	);
	server.get(
		"/api/kolekcije/:id/sadrzaj",
		restSadrzaj.getSadrzajKolekcije.bind(restSadrzaj)
	);
	server.put(
    "/api/kolekcije/:id/istaknuta-slika",
    	restKolekcija.postaviIstaknutuSliku.bind(restKolekcija)
	);
	server.delete(
		"/api/kolekcije/:id/sadrzaj/:idSadrzaja",
		restKolekcija.obrisiSadrzaj.bind(restKolekcija)
	);
	server.put(
		"/api/kolekcije/:id/sadrzaj/:idSadrzaja/javnost",
		restSadrzaj.promijeniJavnostSadrzaja.bind(restSadrzaj)
	);
	server.get(
		"/api/gost/kolekcije/:id/sadrzaj", 
		restSadrzaj.getJavniSadrzajKolekcije.bind(restSadrzaj)
	);
	server.get(
		"/api/sadrzaj/javni",
		restSadrzaj.pretraziJavniSadrzajPoNazivu.bind(restSadrzaj)
	);
	server.get(
		"/api/sadrzaj/javni/autori",
		restSadrzaj.getAutoriJavnogSadrzaja.bind(restSadrzaj)
	);
	server.get(
		"/api/sadrzaj/javni/filter",
		restSadrzaj.filtrirajJavniSadrzaj.bind(restSadrzaj)
	);

}
