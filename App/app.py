# app.py – Lokaler Launcher für die TanStack/Vite-App
# Zeigt ein kleines Lade-Fenster mit Checks & Unit-Tests,
# startet danach den Dev-Server und öffnet den Browser.
#
# Voraussetzungen:
#   - Python 3.9+
#   - Node.js + npm im PATH
#   - Im Projektordner ausführen (dort wo package.json liegt)
#   - .env mit DATABASE_URL oder DB_HOST/DB_USER/… für PostgreSQL
#   - Für gemeinsame Daten auf mehreren Geräten muss überall dieselbe DATABASE_URL gesetzt sein.
#
# Installation der Python-Abhängigkeiten (einmalig):
#   pip install python-dotenv psycopg2-binary
#
# Starten:
#   python app.py

import os
import re
import sys
import time
import threading
import subprocess
import webbrowser
from pathlib import Path
from urllib.parse import quote, unquote, urlsplit, urlunsplit

try:
    from dotenv import load_dotenv
except ImportError as exc:
    load_dotenv = None
    DOTENV_ERROR = str(exc)
else:
    DOTENV_ERROR = None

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
    if load_dotenv is None:
        return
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
        self.results = {"passed": 0, "failed": 0, "warnings": 0, "skipped": 0}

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
        self.status_label = tk.Label(
            self.root,
            textvariable=self.status_var,
            font=("Segoe UI", 11),
            fg="#cccccc",
            bg="#1e1e1e",
        )
        self.status_label.pack(pady=(0, 8))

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
            self.log.tag_configure(color, foreground=color)
            self.log.insert(tk.END, text + "\n", color)
            self.log.see(tk.END)
            self.log.config(state="disabled")
        self.root.after(0, _do)

    def set_status(self, text: str, progress: int | None = None):
        def _do():
            self.status_var.set(text)
            self.status_label.config(
                fg="#f48771" if "fehlgeschlagen" in text.lower() or "fehler" in text.lower()
                else "#6a9955" if text.lower() == "bereit!"
                else "#dcdcaa"
            )
            if progress is not None:
                self.progress["value"] = progress
        self.root.after(0, _do)

    def _result(self, name: str, status: str, detail: str = ""):
        styles = {
            "pass": ("#4ec9b0", "✓"),
            "fail": ("#f48771", "✗"),
            "warn": ("#dcdcaa", "⚠"),
            "skip": ("#9da2a6", "–"),
        }
        color, icon = styles[status]
        result_key = {"pass": "passed", "fail": "failed", "warn": "warnings", "skip": "skipped"}[status]
        self.results[result_key] += 1
        suffix = f" — {detail}" if detail else ""
        self.log_line(f"{icon} {name}{suffix}", color)

    def _summary(self):
        counts = self.results
        color = "#f48771" if counts["failed"] else "#dcdcaa" if counts["warnings"] else "#4ec9b0"
        self.log_line(
            "\n=== Prüfübersicht: "
            f"{counts['passed']} erfolgreich, {counts['failed']} fehlgeschlagen, "
            f"{counts['warnings']} Warnungen, {counts['skipped']} übersprungen ===",
            color,
        )

    def open_browser(self):
        webbrowser.open(URL)

    def run_checks(self):
        try:
            self.set_status("Lade Umgebung…", 5)
            self.log_line("=== Starte Checks ===")
            self.log_line(f"Projektordner: {PROJECT_ROOT}")

            if DOTENV_ERROR:
                self._result(
                    "Python-Abhängigkeit python-dotenv",
                    "fail",
                    f"nicht installiert; pip install python-dotenv ({DOTENV_ERROR})",
                )
                raise RuntimeError("Die .env-Konfiguration kann ohne python-dotenv nicht geladen werden.")
            self._result("Python-Abhängigkeit python-dotenv", "pass")

            env_path = PROJECT_ROOT / ".env"
            if env_path.exists():
                self._result(".env-Datei", "pass", str(env_path))
            else:
                self._result(".env-Datei", "warn", "fehlt")

            # A shared PostgreSQL database is mandatory; local persistence is disabled.
            db_url = os.getenv("DATABASE_URL")
            if not db_url:
                self._result(
                    "Datenbankmodus",
                    "fail",
                    "DATABASE_URL fehlt; lokaler Datenbankbetrieb ist deaktiviert",
                )
                raise RuntimeError("Ohne erreichbare PostgreSQL-Datenbank wird die Website nicht gestartet.")
            safe = db_url
            if "@" in safe:
                parts = safe.split("@")
                safe = parts[0].split(":")[0] + ":***@" + parts[1]
            self.log_line(f"DATABASE_URL: {safe}")
            self._result("Datenbankmodus", "pass", "gemeinsame PostgreSQL-Datenbank")

            # 2. Node / npm
            self.set_status("Prüfe Node.js…", 15)
            node_ok = self._check_command("node", "--version")
            npm_ok = self._check_command(NPM, "--version") if NPM else False
            if not NPM:
                self._result("npm", "fail", "nicht gefunden; Node.js/npm installieren")
            if not node_ok or not npm_ok:
                raise RuntimeError("Node.js oder npm ist nicht verfügbar.")

            # 3. node_modules
            self.set_status("Prüfe Abhängigkeiten…", 25)
            if not (PROJECT_ROOT / "node_modules").exists():
                self.log_line("node_modules fehlt; führe npm install aus…", "#dcdcaa")
                if not self._run([NPM, "install"], "npm install"):
                    raise RuntimeError("npm install ist fehlgeschlagen.")
            else:
                self._result("Node-Abhängigkeiten", "pass", "node_modules vorhanden")

            # 4. Apply additive schema updates to the shared database.
            self.set_status("Aktualisiere Datenbankschema…", 34)
            if not self._run([NPM, "run", "db:migrate"], "Datenbankmigration", timeout=120):
                raise RuntimeError("Die Datenbankmigration ist fehlgeschlagen; die Website wird nicht gestartet.")

            # 5. Verify the shared database and required application schema.
            self.set_status("Prüfe Datenbank…", 40)
            if not self._check_database(db_url):
                raise RuntimeError("Die PostgreSQL-Datenbank ist nicht bereit; die Website wird nicht gestartet.")

            # 5. Unit-Tests
            self.set_status("Führe alle Unit-Tests aus…", 40)
            self.log_line("\n=== Unit-Tests ===")
            self._run([NPM, "test"], "Unit-Tests")

            # 6. TypeScript, lint and production bundle checks
            self.set_status("Prüfe TypeScript…", 52)
            self._run([NPM, "run", "typecheck"], "TypeScript-Prüfung")

            self.set_status("Prüfe Code-Stil…", 62)
            self._run([NPM, "run", "lint"], "ESLint")

            self.set_status("Baue Testversion…", 72)
            vite_script = PROJECT_ROOT / "node_modules" / "vite" / "bin" / "vite.js"
            if vite_script.exists():
                self._run(
                    ["node", str(vite_script), "build", "--mode", "development"],
                    "Vite-Testbuild",
                    timeout=300,
                )
            else:
                self._result("Vite-Testbuild", "fail", "lokale Vite-Installation fehlt")

            # 7. Dev-Server starten
            self.set_status("Starte Dev-Server…", 82)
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
                    self._result("Vite", "pass", "Startdatei gefunden")
                    break

            if not vite_cmd:
                self._result("Lokales Vite", "warn", "nicht gefunden; npx-Fallback wird versucht")
                if sys.platform == "win32":
                    cmd = "npx --yes vite dev --host 0.0.0.0 --port 8080"
                    self.server_process = subprocess.Popen(
                        cmd, cwd=PROJECT_ROOT, stdout=subprocess.PIPE,
                        stderr=subprocess.STDOUT, text=True, encoding="utf-8",
                        errors="replace", bufsize=1,
                        shell=True, env=env,
                    )
                else:
                    self.server_process = subprocess.Popen(
                        ["npx", "--yes", "vite", "dev", "--host", "0.0.0.0", "--port", "8080"],
                        cwd=PROJECT_ROOT, stdout=subprocess.PIPE,
                        stderr=subprocess.STDOUT, text=True, encoding="utf-8",
                        errors="replace", bufsize=1, env=env,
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
                        stderr=subprocess.STDOUT, text=True, encoding="utf-8",
                        errors="replace", bufsize=1,
                        shell=True, env=env,
                    )
                else:
                    # Ohne Quotes für non-Windows
                    clean_args = [a.strip('"') for a in args]
                    self.server_process = subprocess.Popen(
                        clean_args, cwd=PROJECT_ROOT, stdout=subprocess.PIPE,
                        stderr=subprocess.STDOUT, text=True, encoding="utf-8",
                        errors="replace", bufsize=1, env=env,
                    )

            # Warte auf Bereitschaft
            self.set_status("Warte auf Server…", 85)
            ready = self._wait_for_server(timeout=90)
            if ready:
                self._result("Webserver", "pass", URL)
                self.ready = True
                if self.results["failed"]:
                    self.set_status("Server läuft – Prüffehler vorhanden", 100)
                elif self.results["warnings"]:
                    self.set_status("Bereit – bitte Warnungen prüfen", 100)
                else:
                    self.set_status("Bereit!", 100)
                self.root.after(0, lambda: self.open_btn.config(state="normal"))
                time.sleep(0.8)
                self.root.after(0, self.open_browser)
                self.log_line("Browser wird geöffnet…", "#4ec9b0")
            else:
                self.set_status("Server-Start fehlgeschlagen", 100)
                self._result("Webserver", "fail", "keine Antwort innerhalb von 90 Sekunden")
                self.log_line("Prüfe die Serverausgabe oder starte manuell mit: npm run dev", "#f48771")
            self._summary()

        except Exception as e:
            self.log_line(f"\n✗ Fehler: {e}", "#f48771")
            self.set_status("Fehler beim Start", 100)
            if self.results["failed"] == 0:
                self._result("Startvorgang", "fail", str(e))
            self._summary()

    def _check_command(self, cmd: str, *args) -> bool:
        try:
            res = subprocess.run(
                [cmd, *args],
                capture_output=True,
                text=True,
                encoding="utf-8",
                errors="replace",
                cwd=PROJECT_ROOT,
                timeout=10,
            )
            version = res.stdout.strip() or res.stderr.strip()
            if res.returncode == 0:
                self._result(cmd, "pass", version)
                return True
            self._result(cmd, "fail", version or f"Exit-Code {res.returncode}")
            return False
        except Exception as e:
            self._result(cmd, "fail", f"nicht gefunden oder Fehler ({e})")
            return False

    def _check_database(self, url: str) -> bool:
        try:
            import psycopg2
            self.log_line("Verbinde mit PostgreSQL…")
            conn = psycopg2.connect(url, connect_timeout=8)
            try:
                with conn.cursor() as cur:
                    cur.execute("SELECT 1")
                    cur.fetchone()
                    expected = [
                        "rollen", "benutzer", "antraege", "log_eintraege",
                        "nachrichten", "portal_meta", "datenbank_profil",
                    ]
                    cur.execute(
                        "SELECT table_name FROM information_schema.tables "
                        "WHERE table_schema = 'public' AND table_name = ANY(%s)",
                        (expected,),
                    )
                    found = {row[0] for row in cur.fetchall()}
                missing = sorted(set(expected) - found)
                if missing:
                    self._result("PostgreSQL-Verbindung", "fail", "App-Tabellen fehlen: " + ", ".join(missing))
                    return False
                self._result("PostgreSQL-Verbindung und Schema", "pass", "Verbindung und 7 App-Tabellen")
                return True
            finally:
                conn.close()
        except ImportError:
            self._result("PostgreSQL-Treiber", "fail", "psycopg2 fehlt; pip install psycopg2-binary")
            return False
        except Exception as e:
            self._result("PostgreSQL-Verbindung", "fail", str(e))
            return False

    def _run(self, cmd: list, name: str, timeout: int = 180) -> bool:
        try:
            self.log_line(f"→ {' '.join(cmd)}")
            proc = subprocess.run(
                cmd,
                cwd=PROJECT_ROOT,
                capture_output=True,
                text=True,
                encoding="utf-8",
                errors="replace",
                timeout=timeout,
            )
            output = (proc.stdout or "") + (proc.stderr or "")
            if name == "Unit-Tests":
                self._log_test_summary(output)
            else:
                lines = output.strip().splitlines()
                if len(lines) > 40:
                    self.log_line("… Ausgabe gekürzt …", "#9da2a6")
                    lines = lines[-30:]
                for line in lines:
                    lower = line.lower()
                    color = (
                        "#f48771" if "error" in lower or "failed" in lower
                        else "#dcdcaa" if "warn" in lower
                        else "#d4d4d4"
                    )
                    self.log_line(line, color)
            if proc.returncode == 0:
                has_build_warnings = name == "Vite-Testbuild" and bool(
                    re.search(r"\bwarning\b|MODULE_LEVEL_DIRECTIVE", output, re.IGNORECASE)
                )
                if has_build_warnings:
                    self._result(name, "warn", "Build erfolgreich; Bundler-Warnungen siehe Ausgabe")
                    return True
                self._result(name, "pass")
                return True
            self._result(name, "fail", f"Exit-Code {proc.returncode}")
            return False
        except subprocess.TimeoutExpired:
            self._result(name, "fail", f"Zeitlimit von {timeout} Sekunden überschritten")
            return False
        except Exception as e:
            self._result(name, "fail", str(e))
            return False

    def _log_test_summary(self, output: str):
        sections = re.split(
            r"^=== (JavaScript|TypeScript) tests \((\d+) files\) ===\s*$",
            output,
            flags=re.MULTILINE,
        )
        if len(sections) >= 4:
            found_summary = False
            for index in range(1, len(sections), 3):
                language = sections[index]
                counts = {}
                for key, value in re.findall(
                    r"^# (tests|pass|fail|skipped) (\d+)$",
                    sections[index + 2],
                    re.MULTILINE,
                ):
                    counts[key] = counts.get(key, 0) + int(value)
                if "tests" not in counts:
                    continue
                found_summary = True
                self.log_line(
                    f"{language}-Tests: {counts.get('pass', 0)} bestanden, "
                    f"{counts.get('fail', 0)} fehlgeschlagen, "
                    f"{counts.get('skipped', 0)} übersprungen (gesamt {counts['tests']})",
                    "#f48771" if counts.get("fail", 0) else "#4ec9b0",
                )
                failures = re.findall(
                    r"^\s*not ok \d+ - (.+)$",
                    sections[index + 2],
                    re.MULTILINE,
                )
                for failure in failures:
                    self.log_line(f"  ✗ {failure}", "#f48771")
            if found_summary:
                return

        counts = {}
        for key, value in re.findall(r"^# (tests|pass|fail|skipped) (\d+)$", output, re.MULTILINE):
            counts[key] = counts.get(key, 0) + int(value)
        if "tests" in counts:
            self.log_line(
                f"Testergebnis: {counts.get('pass', 0)} bestanden, "
                f"{counts.get('fail', 0)} fehlgeschlagen, "
                f"{counts.get('skipped', 0)} übersprungen "
                f"(gesamt {counts['tests']})",
                "#f48771" if counts.get("fail", 0) else "#4ec9b0",
            )
            failures = re.findall(r"^\s*not ok \d+ - (.+)$", output, re.MULTILINE)
            for failure in failures:
                self.log_line(f"  ✗ {failure}", "#f48771")
        else:
            for line in output.strip().splitlines()[-25:]:
                self.log_line(line, "#f48771")

    def _wait_for_server(self, timeout: int = 90) -> bool:
        import socket
        from urllib.error import URLError
        from urllib.request import urlopen

        start = time.time()
        last_log = 0
        while time.time() - start < timeout:
            try:
                with socket.create_connection(("127.0.0.1", PORT), timeout=1):
                    with urlopen(URL, timeout=2) as response:
                        if response.status == 200 and (
                            self.server_process is None or self.server_process.poll() is None
                        ):
                            return True
                time.sleep(0.8)
            except (OSError, URLError):
                time.sleep(0.8)
            if time.time() - start < timeout:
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
