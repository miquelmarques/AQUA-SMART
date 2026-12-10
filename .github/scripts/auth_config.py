"""Genera site/js/auth-config.js a partir dels secrets de GitHub.

Llegeix AQUA_USER i AQUA_PASSWORD de l'entorn (secrets del repositori) i
escriu només una sal aleatòria i el hash PBKDF2-SHA256. La contrasenya mai
queda escrita a la web publicada.
"""
import hashlib
import json
import os
import sys

ITERATIONS = 310_000

user = os.environ.get("AQUA_USER", "").strip().lower()
password = os.environ.get("AQUA_PASSWORD", "")

if not user or not password:
    sys.exit(
        "Falten els secrets AQUA_USER i/o AQUA_PASSWORD.\n"
        "Afegeix-los a Settings → Secrets and variables → Actions → New repository secret."
    )
if len(password) < 8:
    sys.exit("AQUA_PASSWORD ha de tenir com a mínim 8 caràcters.")

salt = os.urandom(16).hex()
digest = hashlib.pbkdf2_hmac(
    "sha256", f"{user}\n{password}".encode(), bytes.fromhex(salt), ITERATIONS
).hex()

config = {"salt": salt, "iterations": ITERATIONS, "hash": digest, "sessionMinutes": 30}
print("/* Generat pel workflow de GitHub Actions. No conté la contrasenya. */")
print(f"window.AUTH_CONFIG = {json.dumps(config)};")
