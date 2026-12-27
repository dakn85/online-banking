# PK-214: Use Case UC-002 „Überweisung vom Girokonto“: Rückmeldung aus PK-213

**Art:** Änderung · **Priorität:** Niedrig · **Systeme:** Online-Banking

## Story

Rückmeldung aus PK-213 (Platform Admin (Agent „coding laptop“)):
Nicht beschrieben ist, was geschieht, wenn der Abruf des Namensabgleichs beim „Weiter“ scheitert (Netz, 5xx). Die Zusammenfassung zeigt dann „Der Name konnte nicht geprüft werden.“ und lässt die Freigabe zu.

Vorschlag: A14 um den Auslöser „Dienst antwortet nicht“ ergänzen.
Element: usecase UC-002
Beleg: public/seiten/ueberweisung.js, Funktion abgleichen

## Herkunft

Rückmeldung an PK-213 (Platform Admin (Agent „coding laptop“)).

## Aufgaben für die Umsetzung

- [ ] Fehlende Steps der Akzeptanztests mit Tag PK-214 implementieren
- [ ] Alle Akzeptanztests mit Tag PK-214 grün
