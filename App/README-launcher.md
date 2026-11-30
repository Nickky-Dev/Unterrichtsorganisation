# Lokaler Start mit Lade-Fenster

Dieses Paket enthält einen einfachen Python-Launcher (`app.py`), der:

1. Ein kleines Fenster öffnet (wie bei echten Desktop-Programmen)
2. Checks und Unit-Tests ausführt und live anzeigt
3. Die Datenbank prüft (falls `DATABASE_URL` in `.env` steht)
4. Den Vite Dev-Server startet
5. Den Browser automatisch öffnet, sobald alles bereit ist

## Einrichtung

1. Die Datei `app.py` in den Projektordner kopieren (neben `package.json`).
2. Optional eine `.env` anlegen (siehe `.env.example`).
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
- Die Datenbank-Prüfung ist optional. Ohne `DATABASE_URL` läuft die App mit pglite weiter.
- Zum Beenden einfach das Fenster schließen – der Server wird mit beendet.
