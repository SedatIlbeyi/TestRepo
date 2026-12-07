# Rittenstaat

Nederlandstalige webapp voor kilometerdeclaraties van medewerkers, gebaseerd op [issue #1](https://github.com/SedatIlbeyi/TestRepo/issues/1).

## Starten

Open `index.html` in een moderne browser. Er zijn geen dependencies of buildstappen nodig.

Je kunt de bestanden ook via een statische webserver aanbieden. Gebruik steeds dezelfde browser en hetzelfde adres: browseropslag is gekoppeld aan de oorsprong. Bij rechtstreeks openen van bestanden kan het opslaggedrag per browser verschillen.

## Gebruik

Vul datum, vertrekpunt, bestemming, aantal kilometers, totaalbedrag inclusief btw en btw-bedrag in. Bedragen zijn in euro's. Zonder btw vul je 0 in; btw mag niet hoger zijn dan het totaalbedrag. Een kilometertarief of btw-percentage wordt niet automatisch toegepast.

Klik op **Declaratie indienen**. De rit verschijnt als ingediend in het overzicht, met een bevestiging. Declaraties blijven na herladen bewaard als de browser lokale opslag toestaat.

**Dit is een lokale eerste versie, zonder inloggen of server.** Ingediend betekent opgeslagen in deze browser, niet verstuurd naar een werkgever. Declaraties worden niet gedeeld tussen medewerkers, browsers of apparaten. Het wissen van browsergegevens verwijdert de declaraties. Gebruik geen gedeeld browserprofiel voor vertrouwelijke gegevens.

Bij opslagfouten blijft de formulierinvoer behouden en verschijnt een foutmelding. Ongeldige opgeslagen gegevens worden niet overschreven.

## Handmatige controle

Open `tests.html` om de geautomatiseerde browsertests uit te voeren. Deze gebruiken tijdelijke opslag in een apart testvenster en veranderen je echte declaraties niet. Ze controleren validatie, indienen, exacte bedragen, veilige tekstweergave en opslagfouten. De app en tests moeten vanaf dezelfde oorsprong worden geopend; gebruik een statische webserver als je browser toegang tussen lokale bestanden blokkeert.

- Dien een volledige rit in, controleer alle velden in het overzicht en herlaad de pagina.
- Controleer verplichte velden, invoer met alleen spaties, negatieve kilometers, meer dan twee decimalen en btw hoger dan het totaalbedrag.
- Controleer dat btw 0 toegestaan is en dat meerdere ritten correct worden opgeteld.
- Test toetsenbordbediening en een smal scherm (375 pixels).
- Controleer bij geblokkeerde browseropslag dat een foutmelding verschijnt en de invoer behouden blijft.