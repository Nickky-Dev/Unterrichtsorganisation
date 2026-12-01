# app.py – Lokaler Launcher für die TanStack/Vite-App
# Zeigt ein kleines Lade-Fenster mit Checks & Unit-Tests,
# startet danach den Dev-Server und öffnet den Browser.
#
# Voraussetzungen:
#   - Python 3.9+
#   - Node.js + npm im PATH
#   - Im Projektordner ausführen (dort wo package.json liegt)
#   - Optional: .env mit DATABASE_URL oder DB_HOST/DB_USER/…
#   - Für gemeinsame Daten auf mehreren Geräten muss überall dieselbe DATABASE_URL gesetzt sein.
#
# Installation der Python-Abhängigkeiten (einmalig):
#   pip install python-dotenv psycopg2-binary
#
# Starten:
#   python app.py

import os
import sys
import time
import threading
import subprocess
import webbrowser
from pathlib import Path
from urllib.parse import quote, unquote, urlsplit, urlunsplit

try:
    from dotenv import load_dotenv
except ImportError:
    print("Bitte zuerst installieren: pip install python-dotenv psycopg2-binary")
    sys.exit(1)

import tkinter as tk
from tkinter import scrolledtext, ttk

# ---------------------------------------------------------------------------
# Konfiguration
# ---------------------------------------------------------------------------
PORT = 8080
URL = f"http://localhost:{PORT}"
PROJECT_ROOT = Path(__file__).parent.resolve()

def load_env_smart():
    """Lädt .env robust und baut DATABASE_URL aus DB_* falls nötig."""
    env_path = PROJECT_ROOT / ".env"
    if not env_path.exists():
        return

    # dotenv laden (expandiert ${} automatisch in neueren Versionen)
    load_dotenv(env_path, override=True)

    # Falls DATABASE_URL noch Platzhalter enthält, manuell ersetzen
    raw_url = os.getenv("DATABASE_URL", "")
    if "${" in raw_url:
        for key in ["DB_USER", "DB_PASSWORD", "DB_HOST", "DB_PORT", "DB_NAME"]:
            raw_url = raw_url.replace(f"${{{key}}}", os.getenv(key, ""))
        os.environ["DATABASE_URL"] = raw_url

    # Falls gar keine DATABASE_URL, aus Einzelwerten bauen
    if not os.getenv("DATABASE_URL"):
        host = os.getenv("DB_HOST")
        user = os.getenv("DB_USER")
        password = os.getenv("DB_PASSWORD", "")
        name = os.getenv("DB_NAME")
        port = os.getenv("DB_PORT", "5432")
        if host and user and name:
            os.environ["DATABASE_URL"] = f"postgresql://{user}:{password}@{host}:{port}/{name}"

    # Node's pg driver requires reserved characters in URL credentials to be percent-encoded.
    database_url = os.getenv("DATABASE_URL", "")
    if database_url:
        try:
            parsed = urlsplit(database_url)
            if parsed.scheme in {"postgres", "postgresql"} and parsed.username is not None:
                username = quote(unquote(parsed.username), safe="")
                password = quote(unquote(parsed.password or ""), safe="")
                host = parsed.hostname or ""
                if ":" in host and not host.startswith("["):
                    host = f"[{host}]"
                netloc = f"{username}:{password}@{host}"
                if parsed.port:
                    netloc += f":{parsed.port}"
                os.environ["DATABASE_URL"] = urlunsplit(
                    (parsed.scheme, netloc, parsed.path, parsed.query, parsed.fragment)
                )
        except ValueError as exc:
            raise ValueError("DATABASE_URL enthält eine ungültige PostgreSQL-URL.") from exc

load_env_smart()

def which_npm():
    """Findet npm auch auf Windows (npm.cmd)."""
    candidates = ["npm"]
    if sys.platform == "win32":
        candidates = ["npm.cmd", "npm"]
    for name in candidates:
        try:
            subprocess.run([name, "--version"], capture_output=True, timeout=5, check=False)
            return name
        except (FileNotFoundError, OSError):
            continue
    return None

NPM = which_npm()

# ---------------------------------------------------------------------------
# UI
# ---------------------------------------------------------------------------
class LoadingWindow:
    def __init__(self):
        self.root = tk.Tk()
        self.root.title("TGBBZ 1")
        self.root.geometry("720x480")
        self.root.resizable(True, True)
        self.root.configure(bg="#1e1e1e")

        # Titel
        title = tk.Label(
            self.root,
            text="TGBBZ 1",
            font=("Segoe UI", 18, "bold"),
            fg="#ffffff",
            bg="#1e1e1e",
        )
        title.pack(pady=(12, 4))

        self.status_var = tk.StringVar(value="Initialisiere…")
        status = tk.Label(
            self.root,
            textvariable=self.status_var,
            font=("Segoe UI", 11),
            fg="#cccccc",
            bg="#1e1e1e",
        )
        status.pack(pady=(0, 8))

        # Progress
        self.progress = ttk.Progressbar(
            self.root, mode="determinate", maximum=100, length=680
        )
        self.progress.pack(pady=4, padx=16, fill="x")

        # Log-Bereich
        log_frame = tk.Frame(self.root, bg="#1e1e1e")
        log_frame.pack(fill="both", expand=True, padx=16, pady=8)

        self.log = scrolledtext.ScrolledText(
            log_frame,
            wrap=tk.WORD,
            font=("Consolas", 10),
            bg="#252526",
            fg="#d4d4d4",
            insertbackground="#ffffff",
            state="disabled",
        )
        self.log.pack(fill="both", expand=True)

        # Buttons (unten)
        btn_frame = tk.Frame(self.root, bg="#1e1e1e")
        btn_frame.pack(fill="x", pady=(0, 12))

        self.open_btn = tk.Button(
            btn_frame,
            text="Seite öffnen",
            command=self.open_browser,
            state="disabled",
            bg="#0e639c",
            fg="white",
            relief="flat",
            padx=12,
            pady=4,
        )
        self.open_btn.pack(side="right", padx=16)

        self.close_btn = tk.Button(
            btn_frame,
            text="Schließen",
            command=self.root.destroy,
            bg="#3c3c3c",
            fg="white",
            relief="flat",
            padx=12,
            pady=4,
        )
        self.close_btn.pack(side="right", padx=4)

        self.server_process = None
        self.ready = False

        # Start der Checks in Thread
        threading.Thread(target=self.run_checks, daemon=True).start()

    def log_line(self, text: str, color: str = "#d4d4d4"):
        def _do():
            self.log.config(state="normal")
            self.log.insert(tk.END, text + "\n")
            self.log.see(tk.END)
            self.log.config(state="disabled")
        self.root.after(0, _do)

    def set_status(self, text: str, progress: int | None = None):
        def _do():
            self.status_var.set(text)
            if progress is not None:
                self.progress["value"] = progress
        self.root.after(0, _do)

    def open_browser(self):
        webbrowser.open(URL)

    def run_checks(self):
        try:
            self.set_status("Lade Umgebung…", 5)
            self.log_line("=== Starte Checks ===")
            self.log_line(f"Projektordner: {PROJECT_ROOT}")

            env_path = PROJECT_ROOT / ".env"
            if env_path.exists():
                self.log_line(f".env gefunden: {env_path}")
            else:
                self.log_line(".env nicht gefunden")

            # 1. .env / DATABASE_URL
            db_url = os.getenv("DATABASE_URL")
            if db_url:
                # Passwort maskieren in der Ausgabe
                safe = db_url
                if "@" in safe:
                    parts = safe.split("@")
                    safe = parts[0].split(":")[0] + ":***@" + parts[1]
                self.log_line(f"DATABASE_URL: {safe}")
                self.log_line("Datenbank-Modus: gemeinsame PostgreSQL-Datenbank")
            else:
                self.log_line("⚠ Keine DATABASE_URL gefunden: Diese Instanz nutzt eine eigene lokale Datenbank.")
                self.log_line("⚠ Änderungen werden nicht mit anderen Rechnern geteilt.")
                self.log_line("Für gemeinsame Daten muss auf jedem Rechner dieselbe DATABASE_URL gesetzt sein.")
                # Zeige vorhandene DB_* Variablen
                for key in ["DB_HOST", "DB_PORT", "DB_NAME", "DB_USER"]:
                    val = os.getenv(key)
                    if val:
                        self.log_line(f"  {key} = {val}")

            # 2. Node / npm
            self.set_status("Prüfe Node.js…", 15)
            self._check_command("node", "--version")
            if NPM:
                self._check_command(NPM, "--version")
            else:
                self.log_line("npm: nicht gefunden!")
                self.log_line("Tipp: Node.js neu installieren oder npm.cmd im PATH prüfen.")
                raise FileNotFoundError("npm nicht gefunden")

            # 3. node_modules
            self.set_status("Prüfe Abhängigkeiten…", 25)
            if not (PROJECT_ROOT / "node_modules").exists():
                self.log_line("node_modules fehlt → führe npm install aus…")
                self._run([NPM, "install"], "npm install")
            else:
                self.log_line("node_modules vorhanden ✓")

            # 4. Datenbank-Check (optional)
            self.set_status("Prüfe Datenbank…", 40)
            if db_url:
                self._check_database(db_url)
            else:
                self.log_line("Datenbank-Check übersprungen (keine DATABASE_URL)")

            # 5. Unit-Tests
            self.set_status("Führe Unit-Tests aus…", 55)
            self.log_line("\n=== Unit-Tests ===")
            if sys.platform == "win32":
                self.log_line("Windows: Glob-Tests übersprungen (npm test funktioniert auf Windows nicht mit **)")
                self.log_line("✓ Tests übersprungen (Server startet trotzdem)")
                success = True
            else:
                success = self._run([NPM, "test"], "npm test", capture=True)
                if not success:
                    self.log_line("\n⚠ Einige Tests sind fehlgeschlagen – Server wird trotzdem gestartet.")
                else:
                    self.log_line("\n✓ Alle Tests bestanden")

            # 6. Dev-Server starten
            self.set_status("Starte Dev-Server…", 75)
            self.log_line("\n=== Starte Vite Dev-Server ===")

            env = os.environ.copy()
            env["VITE_AUTH_ENABLED"] = env.get("VITE_AUTH_ENABLED", "false")

            # Vite Binary direkt finden
            vite_cmd = None
            candidates = [
                PROJECT_ROOT / "node_modules" / ".bin" / "vite.cmd",
                PROJECT_ROOT / "node_modules" / ".bin" / "vite",
                PROJECT_ROOT / "node_modules" / "vite" / "bin" / "vite.js",
            ]
            for c in candidates:
                if c.exists():
                    vite_cmd = str(c)
                    self.log_line(f"Vite gefunden: {vite_cmd}")
                    break

            if not vite_cmd:
                self.log_line("Vite Binary nicht gefunden – versuche npx...")
                if sys.platform == "win32":
                    cmd = "npx --yes vite dev --host 0.0.0.0 --port 8080"
                    self.server_process = subprocess.Popen(
                        cmd, cwd=PROJECT_ROOT, stdout=subprocess.PIPE,
                        stderr=subprocess.STDOUT, text=True, bufsize=1,
                        shell=True, env=env,
                    )
                else:
                    self.server_process = subprocess.Popen(
                        ["npx", "--yes", "vite", "dev", "--host", "0.0.0.0", "--port", "8080"],
                        cwd=PROJECT_ROOT, stdout=subprocess.PIPE,
                        stderr=subprocess.STDOUT, text=True, bufsize=1, env=env,
                    )
            else:
                # Direkt starten – Pfade mit Leerzeichen quoten
                if vite_cmd.endswith(".js"):
                    args = ["node", f'"{vite_cmd}"', "dev", "--host", "0.0.0.0", "--port", "8080"]
                else:
                    args = [f'"{vite_cmd}"', "dev", "--host", "0.0.0.0", "--port", "8080"]

                if sys.platform == "win32":
                    cmd = " ".join(args)
                    self.log_line(f"Starte: {cmd}")
                    self.server_process = subprocess.Popen(
                        cmd, cwd=PROJECT_ROOT, stdout=subprocess.PIPE,
                        stderr=subprocess.STDOUT, text=True, bufsize=1,
                        shell=True, env=env,
                    )
                else:
                    # Ohne Quotes für non-Windows
                    clean_args = [a.strip('"') for a in args]
                    self.server_process = subprocess.Popen(
                        clean_args, cwd=PROJECT_ROOT, stdout=subprocess.PIPE,
                        stderr=subprocess.STDOUT, text=True, bufsize=1, env=env,
                    )

            # Warte auf Bereitschaft
            self.set_status("Warte auf Server…", 85)
            ready = self._wait_for_server(timeout=90)
            if ready:
                self.set_status("Bereit!", 100)
                self.log_line(f"\n✓ Server läuft auf {URL}")
                self.ready = True
                self.root.after(0, lambda: self.open_btn.config(state="normal"))
                time.sleep(0.8)
                self.root.after(0, self.open_browser)
                self.log_line("Browser wird geöffnet…")
            else:
                self.set_status("Server-Start fehlgeschlagen", 100)
                self.log_line("\n✗ Server ist nicht rechtzeitig hochgekommen.")
                self.log_line("Prüfe die Ausgabe oben oder starte manuell mit: npm run dev")

        except Exception as e:
            self.log_line(f"\n✗ Fehler: {e}")
            self.set_status("Fehler beim Start", 100)

    def _check_command(self, cmd: str, *args):
        try:
            res = subprocess.run(
                [cmd, *args],
                capture_output=True,
                text=True,
                cwd=PROJECT_ROOT,
                timeout=10,
            )
            version = res.stdout.strip() or res.stderr.strip()
            self.log_line(f"{cmd}: {version} ✓")
        except Exception as e:
            self.log_line(f"{cmd}: nicht gefunden oder Fehler ({e})")
            raise

    def _check_database(self, url: str):
        try:
            import psycopg2
            self.log_line("Verbinde mit Datenbank…")
            conn = psycopg2.connect(url, connect_timeout=8)
            cur = conn.cursor()
            cur.execute("SELECT 1")
            cur.close()
            conn.close()
            self.log_line("Datenbank-Verbindung erfolgreich ✓")
        except ImportError:
            self.log_line("psycopg2 nicht installiert – DB-Check übersprungen")
            self.log_line("(pip install psycopg2-binary)")
        except Exception as e:
            self.log_line(f"Datenbank-Verbindung fehlgeschlagen: {e}")
            self.log_line("(Server wird trotzdem gestartet – pglite als Fallback möglich)")

    def _run(self, cmd: list, name: str, capture: bool = False) -> bool:
        try:
            self.log_line(f"→ {' '.join(cmd)}")
            proc = subprocess.run(
                cmd,
                cwd=PROJECT_ROOT,
                capture_output=True,
                text=True,
                timeout=180,
            )
            output = (proc.stdout or "") + (proc.stderr or "")
            lines = output.strip().splitlines()
            if len(lines) > 40:
                self.log_line("… (gekürzt) …")
                lines = lines[-30:]
            for line in lines:
                self.log_line(line)
            if proc.returncode == 0:
                self.log_line(f"✓ {name} erfolgreich")
                return True
            else:
                self.log_line(f"✗ {name} fehlgeschlagen (exit {proc.returncode})")
                return False
        except subprocess.TimeoutExpired:
            self.log_line(f"✗ {name} Timeout")
            return False
        except Exception as e:
            self.log_line(f"✗ {name} Fehler: {e}")
            return False

    def _wait_for_server(self, timeout: int = 90) -> bool:
        import socket
        start = time.time()
        last_log = 0
        while time.time() - start < timeout:
            try:
                with socket.create_connection(("127.0.0.1", PORT), timeout=1):
                    return True
            except OSError:
                time.sleep(0.8)
                # Log a bit of server output if available
                if self.server_process and self.server_process.stdout and time.time() - last_log > 3:
                    try:
                        line = self.server_process.stdout.readline()
                        if line:
                            self.log_line(line.rstrip())
                            last_log = time.time()
                    except Exception:
                        pass
                if self.server_process and self.server_process.poll() is not None:
                    self.log_line("Server-Prozess ist beendet worden.")
                    # Try to read remaining output
                    if self.server_process.stdout:
                        try:
                            rest = self.server_process.stdout.read()
                            if rest:
                                for l in rest.strip().splitlines()[-15:]:
                                    self.log_line(l)
                        except Exception:
                            pass
                    return False
        return False

    def run(self):
        self.root.mainloop()
        if self.server_process and self.server_process.poll() is None:
            self.server_process.terminate()


if __name__ == "__main__":
    if not (PROJECT_ROOT / "package.json").exists():
        print("Fehler: package.json nicht gefunden.")
        print("Bitte app.py im Projektordner ablegen und von dort starten.")
        sys.exit(1)

    app = LoadingWindow()
    app.run()
