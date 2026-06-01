export interface KolekcijaI {
    id_kolekcija: number;
    naziv: string;
    opis: string | null;
    istaknuta_slika: string | null;
    datum_kreiranja: string;
    javno: number;
    kreator_id_korisnika: number;
}
