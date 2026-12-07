# Wege pflastern (Prototyp)

Digitale Fassung der Arbeitsvorlage „Welche Wege müssen befestigt werden?“: Häuser und Wege aus Wegplatten.
Die Kinder pflastern Platte für Platte per Tipp, bis jedes Haus erreichbar ist, und zwar mit so wenig Platten wie möglich
(kürzester Verbindungsbaum, ohne dass das Wort fällt). Läuft nach dem ersten Öffnen offline, speichert nichts.

- **13 Level**, oben als Zahlen 1 bis 13 (ein Haken zeigt, was geschafft ist): 1 Vier Häuser, 2 Fünf Häuser, 3 Sechs Häuser, 4 Acht Häuser, 5 **Das Dorf** (die Arbeitsvorlage, 10 Häuser), 6 Große Stadt (12 Häuser), 7 bis 10 immer größer und mit mehr Wegen (15, 16, 20 und 25 Häuser in Reihen, je nur eine beste Lösung), 11 bis 13 mit frei verstreuten Häusern, verschiedenen Hausgrößen und ungleichmäßigen Wegen (14, 20 und 24 Häuser, je nur eine beste Lösung). Nach „Geschafft“ erscheint „Nächstes Level“. Fortschritt wird nicht gespeichert.
- **Platten antippen:** Jede Platte wird einzeln gelegt und wieder weggenommen. Ein Weg zählt erst, wenn alle seine Platten liegen. Häuser, die so zusammenhängen, färben sich gleich.
- **Prüfen:** sagt, ob noch Gruppen getrennt sind, ob es einen Rundweg gibt (orange) oder ob es mit weniger Platten geht.
  Bei der besten Lösung wird alles grün.
- **Für die Lehrkraft:** „Eine Lösung zeigen“.

**Karte ändern:** Haus- und Wegdaten aller Level stehen in `js/karte.js`. Die Zahl der Platten eines Wegs ist die Zahl seiner Mittelpunkte.

**Layout:** Im Querformat (ab 860 px Breite) passt alles ohne Scrollen auf den Bildschirm: Karte links, Bedienung rechts.

**Aufs iPad:** Seite in Safari öffnen, „Teilen → Zum Home-Bildschirm“, einmal mit Internet öffnen
und auf „Bereit für offline.“ warten.

**Bei Änderungen:** Versionsnummer in `sw.js` erhöhen.
