import dsPromise from "fs/promises";
export class Konfiguracija {
    konf;
    constructor() {
        this.konf = this.initKonf();
    }
    initKonf() {
        return {
            tmdbApiKeyV3: "",
            tmdbApiKeyV4: "",
            tajniKljucSesija: "",
            stranicaLimit: 20,
        };
    }
    dajKonf() {
        return this.konf;
    }
    async ucitajKonfiguraciju(putanja) {
        console.log(this.konf);
        var podaci = await dsPromise.readFile(putanja, {
            encoding: "utf-8",
        });
        this.pretvoriJSONkonfig(podaci);
        console.log(this.konf);
        this.provjeriPodatkeKonfiguracije();
    }
    pretvoriJSONkonfig(podaci) {
        console.log(podaci);
        let konf = {};
        var nizPodataka = podaci.split("\n");
        for (let podatak of nizPodataka) {
            var podatakNiz = podatak.split("$");
            var naziv = podatakNiz[0];
            if (typeof naziv != "string" || naziv == "")
                continue;
            var vrijednost = podatakNiz[1] ?? "";
            konf[naziv] = vrijednost;
        }
        if (konf["stranicaLimit"]) {
            konf["stranicaLimit"] = Number(konf["stranicaLimit"]);
        }
        this.konf = konf;
    }
    provjeriPodatkeKonfiguracije() {
        if (this.konf.tmdbApiKeyV3 == undefined || this.konf.tmdbApiKeyV3.trim() == "") {
            throw new Error("Fali TMDB API ključ u tmdbApiKeyV3");
        }
        if (!this.konf.tmdbApiKeyV4 || this.konf.tmdbApiKeyV4.trim() === "") {
            throw new Error("Fali TMDB API ključ u tmdbApiKeyV4");
        }
        if (!this.konf.tajniKljucSesija || this.konf.tajniKljucSesija.trim() === "") {
            throw new Error("Fali tajniKljucSesija!");
        }
        if (this.konf.tajniKljucSesija.length < 100 || this.konf.tajniKljucSesija.length > 200) {
            throw new Error("tajniKljucSesija mora imati 100-200 znakova!");
        }
        if (this.konf.tajniKljucSesija.includes("$")) {
            throw new Error("tajniKljucSesija NE SMIJE sadržavati znak $!");
        }
        if (isNaN(this.konf.stranicaLimit)) {
            throw new Error("stranicaLimit mora biti broj!");
        }
        if (this.konf.stranicaLimit < 10 || this.konf.stranicaLimit > 50) {
            throw new Error("stranicaLimit mora biti između 10 i 50!");
        }
    }
}
//# sourceMappingURL=konfiguracija.js.map