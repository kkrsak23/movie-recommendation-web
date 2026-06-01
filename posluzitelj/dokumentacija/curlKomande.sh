#!/bin/bash

HOST="http://localhost"
PORT="12222"

echo "--------------------------------------------"
echo "1) JAVNI DIO – Dohvat javnih kolekcija"
echo "--------------------------------------------"

echo "# Pozitivan scenarij"
curl -i "$HOST:$PORT/api/gost/kolekcije"

echo ""
echo "# Negativan – kriva putanja"
curl -i "$HOST:$PORT/api/gost/kolekcija"

echo ""
echo "--------------------------------------------"
echo "2) JAVNI DIO – Dohvat javnog sadržaja kolekcije"
echo "--------------------------------------------"

echo "# Pozitivan scenarij – zamijeni 1 s postojećim ID-om"
curl -i "$HOST:$PORT/api/gost/kolekcije/1/sadrzaj"

echo ""
echo "# Negativan – nedostaje ID"
curl -i "$HOST:$PORT/api/gost/kolekcije//sadrzaj"

echo ""
echo "# Negativan – kolekcija ne postoji"
curl -i "$HOST:$PORT/api/gost/kolekcije/999/sadrzaj"


echo ""
echo "--------------------------------------------"
echo "3) JAVNI DIO – Registracija korisnika"
echo "--------------------------------------------"

echo "# Pozitivno – ispravni podaci"
curl -i -X POST "$HOST:$PORT/api/korisnici" \
     -H "Content-Type: application/json" \
     -d '{"ime":"Test","prezime":"User","korime":"test123","lozinka":"pass","email":"test@mail.com"}'

echo ""
echo "# Negativno – korisničko ime prazno"
curl -i -X POST "$HOST:$PORT/api/korisnici" \
     -H "Content-Type: application/json" \
     -d '{"korime":"","lozinka":"pass"}'

echo ""
echo "# Negativno – korisnik već postoji"
curl -i -X POST "$HOST:$PORT/api/korisnici" \
     -H "Content-Type: application/json" \
     -d '{"ime":"AA","prezime":"BB","korime":"test123","lozinka":"pass"}'


echo ""
echo "--------------------------------------------"
echo "4) JAVNI DIO – Prijava korisnika"
echo "--------------------------------------------"

echo "# Pozitivno – ispravno korisničko ime i lozinka"
curl -c cookies.txt -i -X POST "$HOST:$PORT/api/korisnici/test123/prijava" \
    -H "Content-Type: application/json" \
    -d '{"lozinka":"pass"}'

echo ""
echo "# Negativno – kriva lozinka"
curl -i -X POST "$HOST:$PORT/api/korisnici/test123/prijava" \
    -H "Content-Type: application/json" \
    -d '{"lozinka":"krivo"}'

echo ""
echo "# Negativno – korisnik ne postoji"
curl -i -X POST "$HOST:$PORT/api/korisnici/nepostoji/prijava" \
    -H "Content-Type: application/json" \
    -d '{"lozinka":"pass"}'


echo ""
echo "--------------------------------------------"
echo "5) JAVNI DIO – Dohvat trenutnog korisnika"
echo "--------------------------------------------"

echo "# Pozitivno – nakon uspješne prijave (koristi cookies.txt)"
curl -b cookies.txt -i "$HOST:$PORT/api/korisnici/trenutni"

echo ""
echo "# Negativno – bez sesije (korisnik nije prijavljen)"
curl -i "$HOST:$PORT/api/korisnici/trenutni"


echo ""
echo "--------------------------------------------"
echo "6) JAVNI DIO – Pogrešna putanja (404 test)"
echo "--------------------------------------------"
curl -i "$HOST:$PORT/api/gost/nesto-nepostojece"
