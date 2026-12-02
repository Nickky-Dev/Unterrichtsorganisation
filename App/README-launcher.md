# Lokaler Start mit Lade-Fenster

Dieses Paket enthält einen einfachen Python-Launcher (`app.py`), der:

1. Ein kleines Fenster öffnet (wie bei echten Desktop-Programmen)
2. Checks und Unit-Tests ausführt und live anzeigt
3. Die gemeinsame PostgreSQL-Datenbank prüft (`DATABASE_URL` muss erreichbar sein)
4. Den Vite Dev-Server startet
5. Den Browser automatisch öffnet, sobald alles bereit ist

## Einrichtung

1. Die Datei `app.py` in den Projektordner kopieren (neben `package.json`).
2. Eine `.env` mit der vollständigen PostgreSQL-Verbindungszeichenfolge `DATABASE_URL` anlegen:

   ```env
   DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require
   ```

   Den echten Wert vom PostgreSQL-Anbieter verwenden und nicht committen. Eine Datenbank-ID allein reicht nicht aus.
   Wenn mehrere Rechner jeweils `app.py` starten, muss in jeder lokalen `.env` dieselbe `DATABASE_URL` stehen.
3. Python-Abhängigkeiten installieren (einmalig):

   ```bash
   pip install python-dotenv psycopg2-binary
   ```

## Starten

In VS Code oder Terminal im Projektordner:

```bash
python app.py
```

Das Lade-Fenster erscheint, zeigt die Tests und öffnet danach die Seite unter `http://localhost:8080`.

## Hinweise

- Node.js und npm müssen installiert und im PATH sein.
- Beim ersten Start kann `npm install` länger dauern.
- Ohne erreichbare `DATABASE_URL` startet die Website nicht; es gibt keinen lokalen Datenbank-Fallback.
- `http://localhost:8080` bezeichnet auf jedem Rechner dessen eigene App-Kopie. Die gemeinsamen Daten kommen nur dann zusammen, wenn alle Kopien dieselbe zentrale PostgreSQL-Datenbank verwenden.
- Zum Beenden einfach das Fenster schließen – der Server wird mit beendet.
