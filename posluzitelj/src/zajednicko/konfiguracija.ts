import dsPromise from "fs/promises";

type tipKonf = {
  tmdbApiKeyV3: string,
  tmdbApiKeyV4: string,
  tajniKljucSesija: string,
  stranicaLimit: number,
};

export class Konfiguracija {
  private konf: tipKonf;
  constructor() {
    this.konf = this.initKonf();
  }

  private initKonf (){
    return { 
      tmdbApiKeyV3: "",
       tmdbApiKeyV4: "", 
       tajniKljucSesija:"", 
       stranicaLimit: 20, 
      };
  }

  public dajKonf() {
    return this.konf;
  }

  public async ucitajKonfiguraciju(putanja: string) {
    console.log(this.konf);
    var podaci: string = await dsPromise.readFile(putanja, { 
      encoding: "utf-8",
    });
    this.pretvoriJSONkonfig(podaci);
    console.log(this.konf);
    this.provjeriPodatkeKonfiguracije();
  }

  private pretvoriJSONkonfig(podaci: string) {
    console.log(podaci);
    let konf:{[kljuc:string]:string | number} = {};
    var nizPodataka = podaci.split("\n");
    for (let podatak of nizPodataka) {
      var podatakNiz = podatak.split("$");
      var naziv = podatakNiz[0];
      if (typeof naziv != "string" || naziv == "") continue;
      var vrijednost: string = podatakNiz[1] ?? "";
      konf[naziv] = vrijednost;
    }
    if (konf["stranicaLimit"]) {
      konf["stranicaLimit"] = Number(konf["stranicaLimit"]);
    }
    this.konf = konf as tipKonf;
  }

  private provjeriPodatkeKonfiguracije(){
    if(this.konf.tmdbApiKeyV3==undefined || this.konf.tmdbApiKeyV3.trim() == ""){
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
