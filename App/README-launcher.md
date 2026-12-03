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

## WebUntis-Test nach Schul-Leitfaden

Die manuelle Testfunktion befindet sich in der Administration unter **Datenbankverbindung**. Sie verwendet das in `UNTIS_USER` angegebene lokale Konto (Standard: `API_User`) und sendet nur nach ausdrücklicher Bestätigung genau eine Nachricht. Als Test-Empfänger sind im Code ausschließlich die IDs `37` und `136` zugelassen. Die automatische Portal-Weiterleitung ist separat konfigurierbar und standardmäßig ausgeschaltet.

Die bekannten Schulwerte aus dem Leitfaden sind bereits als Vorgaben hinterlegt. Bei Bedarf können sie durch Umgebungsvariablen überschrieben werden. Das echte Kontopasswort wird nur lokal in der serverseitigen `.env` abgelegt:

```env
UNTIS_PASSWORD=
```

`UNTIS_PASSWORD` muss lokal durch das echte Passwort der Lehrkraft ersetzt werden; es gehört weder in den Quellcode noch in Chats oder Logs. Voreingestellt sind Host `tgbbz1-sb.webuntis.com`, Schule `tgbbz1-sb`, Mandant `2226600`, Benutzer `API_User`, Client `Unterrichtsorganisation-Elias` und Schuljahr-ID `44`. Die Schuljahr-ID gilt laut Leitfaden für 2026/27 und muss beim Schuljahreswechsel überprüft werden. Diese Methode verwendet interne, nicht offiziell dokumentierte WebUntis-Endpunkte; sie kann sich mit WebUntis-Updates ändern. Verwende sie nur mit ausdrücklicher Freigabe und Zustimmung des Testempfängers.

Bei einem Loginfehler erscheinen im Terminal, in dem der App-Server läuft, sichere Diagnosedaten unter `[WebUntis] Authenticate rejected` (HTTP-Status, JSON-RPC-Fehlercode und ob die Felder gesetzt sind). Benutzername, Passwort, Session-ID, JWT und Anfrageinhalt werden nicht protokolliert. Bei `-8504` muss `UNTIS_USER` exakt dem WebUntis-Login entsprechen; `UNTIS_CLIENT` ist nur der Anwendungsname.

## Automatische Untis-Benachrichtigungen im Antragsablauf

Die Automatik ist standardmäßig ausgeschaltet. Nach der Datenbankmigration kann die Administration unter **Datenbankverbindung → Automatische Untis-Benachrichtigungen** Tenant-ID, Schuljahr-ID und Empfänger-User-IDs konfigurieren: Sekretariat, Abteilungsleitungen je Abteilung (EMT/IPT/BBWQ), stellvertretende Schulleitung und Schulleitung. Vor dem Aktivieren müssen alle Zuordnungen mit von der Schule bestätigten WebUntis-User-IDs gefüllt sein. Die Test-IDs `37` und `136` sind keine Produktionszuordnungen.

Die App erstellt WebUntis-Postfachnachrichten passend zu den bereits bestehenden Portalbenachrichtigungen; die Freigabereihenfolge wird dadurch nicht geändert. Ob WebUntis zusätzlich E-Mail- oder Push-Benachrichtigungen verschickt, hängt von den Kontoeinstellungen ab und wird von der App nicht garantiert. Das Konto `UNTIS_USER` und sein Passwort `UNTIS_PASSWORD` müssen auf dem Server für das Senden konfiguriert sein.

Die Migrationen `migrations/0004_untis_workflow_notifications.sql` und `migrations/0005_untis_notification_preview_log.sql` müssen auf derjenigen PostgreSQL-Datenbank ausgeführt werden, die die App tatsächlich verwendet. Vorher `DATABASE_URL` prüfen und ein Backup erstellen. `npm run db:migrate` wirkt auf diese konfigurierte Datenbank; `npm run build` führt die Migration ebenfalls aus. Die Migrationen hier wurden nicht gegen eine externe Datenbank ausgeführt.

Wenn die Automatik ausgeschaltet ist, zeigt das **Demo-Protokoll** im Adminbereich bei den nächsten Antrags- und Freigabeschritten die erzeugten Betreffzeilen, Nachrichtentexte und Zielrollen an. Das ist eine lokale Vorschau: Es findet dabei kein Untis-Login und kein Versand statt. Ist die Automatik eingeschaltet, sind die echten Versandversuche im Versandprotokoll einsehbar. Bei unklarem Versandstatus wird nicht automatisch erneut gesendet: Erst den Untis-Posteingang prüfen und nur dann **Nach Prüfung erneut versuchen** verwenden. Das verhindert versehentliche Doppelnachrichten.
