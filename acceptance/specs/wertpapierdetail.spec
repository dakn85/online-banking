# Wertpapierdetail

## Das Wertpapierdetail zeigt Kurs, Veränderung heute, Geld- und Briefkurs, Tageshoch und Tagestief

Tags: UC-029, PK-192

* Die Kundin meldet sich als "lena.hoffmann" an
* Die Kundin öffnet die Wertpapiersuche
* Die Kundin öffnet in der Trefferliste das Wertpapierdetail zu "AVS970"
* Das Wertpapierdetail zeigt Kurs, Veränderung heute, Geldkurs, Briefkurs, Tageshoch und Tagestief

## Der Kursverlauf hat je Zeitraum die festgelegte Auflösung

Tags: UC-029, PK-192, BR-0121

* Die Kundin meldet sich als "lena.hoffmann" an
* Die Kundin öffnet die Wertpapiersuche
* Die Kundin öffnet in der Trefferliste das Wertpapierdetail zu "AVS970"
* Der Kursverlauf zeigt je Zeitraum einen Punkt im Abstand des Schritts
| zeitraum | schritt    |
|----------|------------|
| TAG      | 15 Minuten |
| WOCHE    | 1 Stunde   |
| MONAT    | 1 Tag      |
| JAHR     | 1 Woche    |

## Ein Wertpapier außerhalb des festen Angebots wird mit 404 und Meldung abgewiesen

Tags: UC-029, PK-192, BR-0120

* Die Kundin meldet sich als "lena.hoffmann" an
* Der Aufruf von "GET /api/wertpapiere/XWKN99" antwortet mit Status "404" und der Meldung "Das Wertpapier gehört nicht zum festen Angebot."

## Das Wertpapierdetail zeigt den eigenen Bestand der Kundin

Tags: UC-029, PK-192

* Die Kundin meldet sich als "lena.hoffmann" an
* Die Kundin öffnet die Wertpapiersuche
* Die Kundin öffnet in der Trefferliste das Wertpapierdetail zu "QSW420"
* Das Wertpapierdetail zeigt als Bestand "12" Stück zum Einstandskurs "142,80 €"

## Ohne Position im Depot zeigt das Wertpapierdetail einen Hinweis statt des Bestands

Tags: UC-029, PK-192

* Die Kundin meldet sich als "jonas.weber" an
* Die Kundin öffnet die Wertpapiersuche
* Die Kundin öffnet in der Trefferliste das Wertpapierdetail zu "QSW420"
* Das Wertpapierdetail zeigt den Hinweis "Sie haben dieses Wertpapier nicht im Depot."

## Geldkurs liegt nicht über dem Briefkurs und der Kurs zwischen Tagestief und Tageshoch

Tags: UC-029, PK-192, BR-0122

* Die Kundin meldet sich als "lena.hoffmann" an
* Der Aufruf des Wertpapierdetails zu "AVS970" liefert einen Geldkurs, der nicht über dem Briefkurs liegt, und einen Kurs zwischen Tagestief und Tageshoch
