"""Genera site/js/auth-config.js a partir dels secrets de GitHub (HU06).

Llegeix AQUA_USER i AQUA_PASSWORD de l'entorn (secrets del repositori) i
escriu només una sal aleatòria i el hash PBKDF2-SHA256. La contrasenya no
queda escrita a la web publicada, però el hash sí que és públic: és una
barrera de demostració, no seguretat real.

Ús:  python3 .github/scripts/auth_config.py [fitxer_de_sortida]
     (sense argument, escriu el resultat per la sortida estàndard)
"""
import hashlib
import json
import os
import sys
import unicodedata

ITERATIONS = 310_000
MIN_PASSWORD = 8
ON_ACTIONS = os.environ.get("GITHUB_ACTIONS") == "true"
WHERE = (
    "Defineix-los al repositori a Settings → Secrets and variables → Actions → "
    "New repository secret, amb els noms AQUA_USER i AQUA_PASSWORD."
)


def fail(title, msg):
    if ON_ACTIONS:  # anotació visible al resum de l'execució
        print(f"::error title={title}::{msg}", file=sys.stderr)
    sys.exit(f"ERROR: {msg}")


def nfc(text):
    return unicodedata.normalize("NFC", text)


user = nfc(os.environ.get("AQUA_USER", "").strip()).lower()
# Treu salts de línia accidentals en enganxar el secret.
password = nfc(os.environ.get("AQUA_PASSWORD", "").rstrip("\r\n"))

missing = [n for n, v in (("AQUA_USER", user), ("AQUA_PASSWORD", password)) if not v]
if missing:
    which = f"Falten els secrets {' i '.join(missing)}." if len(missing) > 1 else f"Falta el secret {missing[0]}."
    fail("Falten secrets del login", f"{which} {WHERE}")
if len(password) < MIN_PASSWORD:
    fail(
        "Contrasenya massa curta",
        f"AQUA_PASSWORD ha de tenir com a mínim {MIN_PASSWORD} caràcters. "
        "Canvia'l a Settings → Secrets and variables → Actions.",
    )

salt = os.urandom(16).hex()
digest = hashlib.pbkdf2_hmac(
    "sha256", f"{user}\n{password}".encode(), bytes.fromhex(salt), ITERATIONS
).hex()

config = {"salt": salt, "iterations": ITERATIONS, "hash": digest, "sessionMinutes": 30}
content = (
    "/* Generat pel workflow de GitHub Actions a partir dels secrets AQUA_USER i\n"
    " * AQUA_PASSWORD. No conté la contrasenya, només una sal i el hash PBKDF2. */\n"
    f"window.AUTH_CONFIG = {json.dumps(config)};\n"
)

if len(sys.argv) > 1:
    with open(sys.argv[1], "w", encoding="utf-8") as fh:
        fh.write(content)
    print(f"Login generat a {sys.argv[1]} (usuari configurat, hash PBKDF2-SHA256).")
else:
    sys.stdout.write(content)
