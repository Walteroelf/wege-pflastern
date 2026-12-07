# Wege pflastern (Prototyp)

Digitale Fassung der Arbeitsvorlage „Welche Wege müssen befestigt werden?“: Zehn Häuser, zwanzig Wege aus Wegplatten.
Die Kinder pflastern Platte für Platte per Tipp, bis jedes Haus erreichbar ist, und zwar mit so wenig Platten wie möglich
(kürzester Verbindungsbaum, ohne dass das Wort fällt). Läuft nach dem ersten Öffnen offline, speichert nichts.

- **Platten antippen:** Jede Platte wird einzeln gelegt und wieder weggenommen. Ein Weg zählt erst, wenn alle seine Platten liegen. Häuser, die so zusammenhängen, färben sich gleich.
- **Prüfen:** sagt, ob noch Gruppen getrennt sind, ob es einen Rundweg gibt (orange) oder ob es mit weniger Platten geht.
  Bei der besten Lösung wird alles grün.
- **Tipp:** zeigt gelb den nächsten kurzen Weg, der zwei getrennte Gruppen verbindet.
- **Für die Lehrkraft:** „Eine Lösung zeigen“.

**Karte ändern:** Haus- und Wegdaten stehen in `js/karte.js`. Die Zahl der Platten eines Wegs ist die Zahl seiner Mittelpunkte.

**Layout:** Im Querformat (ab 860 px Breite) passt alles ohne Scrollen auf den Bildschirm: Karte links, Bedienung rechts.

**Aufs iPad:** Seite in Safari öffnen, „Teilen → Zum Home-Bildschirm“, einmal mit Internet öffnen
und auf „Bereit für offline.“ warten.

**Bei Änderungen:** Versionsnummer in `sw.js` erhöhen.
