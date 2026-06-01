import cors from "cors";
import express from "express";
import { dajPort } from "./zajednicko/esmPomocnik.js";
import { Konfiguracija } from "./zajednicko/konfiguracija.js";
import { pripremiPutanjeResursTMDB, pripremiPutanjeResursKorisnika, pripremiPutanjeResursKolekcija, } from "./servis/servis.js";
import sesija from "express-session";
import kolacici from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
main(process.argv);
async function main(argv) {
    let port = dajPort("kkrsak23");
    if (argv[3] != undefined) {
        port = parseInt(argv[3]);
    }
    let konf = null;
    try {
        konf = await inicjalizirajKonfiguraciju();
    }
    catch (greska) {
        if (process.argv.length == 2)
            console.error("Potrebno je dati naziv datoteke");
        else if (greska.path != undefined)
            console.error("Nije moguće otvoriti datoteku: " + greska.path);
        else
            console.log(greska.message);
        process.exit();
    }
    const server = express();
    inicjalizirajPostavkeServera(server, konf);
    pripremiPutanjeServera(server, konf, port);
    pokreniServer(server, port);
}
async function inicjalizirajKonfiguraciju() {
    let konf = new Konfiguracija();
    await konf.ucitajKonfiguraciju("podaci/kkrsak23_konfiguracija.csv");
    return konf;
}
function pripremiPutanjeServera(server, konf, port) {
    pripremiPutanjeResursKorisnika(server, konf);
    pripremiPutanjeResursTMDB(server, konf);
    pripremiPutanjeResursKolekcija(server, konf);
    const angularDir = path.resolve(__dirname, "../angular/browser");
    const indexHtml = path.join(angularDir, "index.html");
    server.use(express.static(angularDir));
    server.get(/^\/(?!api).*/, (req, res) => {
        res.sendFile(indexHtml);
    });
    server.use("/api", (zahtjev, odgovor) => {
        odgovor.status(404);
        odgovor.send(JSON.stringify({ greska: "nepostojeći resurs" }));
    });
}
function inicjalizirajPostavkeServera(server, konf) {
    server.use(express.json());
    server.use(express.urlencoded({ extended: true }));
    server.use(cors({
        origin: (origin, povratniPoziv) => {
            console.log(origin);
            if (!origin ||
                origin.startsWith("http://spider.foi.hr:") ||
                origin.startsWith("http://localhost:")) {
                povratniPoziv(null, true);
            }
            else {
                povratniPoziv(new Error("Nije dozvoljeno zbog CORS"));
            }
        },
        credentials: true,
        optionsSuccessStatus: 200,
    }));
    server.use(kolacici());
    server.use(sesija({
        secret: konf.dajKonf().tajniKljucSesija,
        saveUninitialized: true,
        cookie: { maxAge: 1000 * 60 * 60 * 3 },
        resave: false,
    }));
}
function pokreniServer(server, port) {
    server.listen(port, () => {
        console.log(`Server pokrenut na portu: ${port}`);
    });
}
//# sourceMappingURL=server.js.map