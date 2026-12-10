# AQUA-SMART · Dashboard de sensors i connexions

Prototip web estàtic del projecte **AQUA-SMART / HydroSense** (Digitalització, ASIX 2n A — Dani Haro i Miquel Marquès).
Reprodueix en HTML, CSS i JavaScript les 8 pantalles del prototip de Figma *AQUA SMART · Dashboard sensors i connexions*.

🌐 **Web publicada:** https://miquelmarques.github.io/AQUA-SMART/

## Pantalles i històries d'usuari

| Pantalla | Què mostra | HU |
|---|---|---|
| Login | Accés amb usuari i contrasenya definits als secrets de GitHub, missatge d'error genèric, caducitat de 30 min | HU06 |
| Dashboard | KPIs, recorregut de les dades, targetes de sensors en temps real, connexions i alertes | HU07 |
| Sensors | Mapa de la xarxa, detall del sensor i taula filtrable | HU07 |
| Connexions | Salut del sistema (semàfors, CPU, memòria), configuració LoRaWAN, nodes enllaçats, registre de sensors i còpies de seguretat | HU01, HU02, HU04, HU05 |
| Alertes | Alertes de sensors i de xarxa, reconeixement i incidències rebudes de l'app | HU04, HU12, HU15 |
| Històric | Mesures dels sensors per rang de dates (gràfic, KPIs, export CSV/Excel) i logs del sistema | HU08 |
| Regles de reg | Regles SI/LLAVORS, editor i control manual dels actuadors | HU09, HU13 |
| Càmeres | Visor amb detecció IA, galeria i imatges a pantalla completa | HU10 |
| Usuaris | Alta d'usuaris, canvi de rol i estat, matriu de permisos | HU03 |
| App mòbil | Simulador de l'app de l'operari: login ràpid, push, sensors, actuadors i incidències | HU11–HU15 |

## Funciona de debò

- Navegació entre pantalles (hash `#sensors`, `#alertes`…).
- Filtres i cerques a les taules (sensors, alertes, logs, usuaris).
- Clic a un sensor (mapa, taula o targeta) → n'obre el detall.
- Activar/desactivar regles, editar-les i desar.
- Obrir/tancar electrovàlvules i aturar la bomba (amb confirmació a l'obertura forçada).
- Reconèixer alertes (s'actualitza el comptador del menú).
- Registrar sensors (amb validació de codi duplicat), configurar el gateway LoRaWAN i llançar còpies de seguretat.
- Exportar sensors, alertes i logs a CSV/JSON.
- Responsive (menú plegable en mòbil).

Les dades són de mostra (les mateixes del Figma); no hi ha backend.

## Estructura

```
site/
├── index.html        # Estructura i menú lateral
├── css/styles.css    # Estils (colors i mides del Figma)
├── js/data.js        # Dades de mostra
├── js/app.js         # Pantalles, router i interaccions
└── img/mapa-connexions.png
.github/workflows/pages.yml   # Desplegament automàtic a GitHub Pages
```

## Login (HU06)

Les credencials **no** són al codi. Es defineixen com a secrets del repositori a
**Settings → Secrets and variables → Actions**:

- `AQUA_USER`: usuari o correu
- `AQUA_PASSWORD`: contrasenya (mínim 8 caràcters)

En publicar, el workflow genera `site/js/auth-config.js` amb una sal i un hash PBKDF2-SHA256.
Si falten els secrets, el desplegament s'atura amb un error. En local (`auth-config.js` = `null`) el login està desactivat.

> ⚠️ És una barrera de demostració: la web és estàtica, així que el hash és públic i els fitxers es poden obrir per URL. Per a dades reals caldria autenticació al servidor (p. ex. el backend amb JWT de l'arquitectura).

## Incoherències AC1 ↔ AC2

Revisió dels dos documents i de la web: [`docs/incoherencies-ac1-ac2.md`](docs/incoherencies-ac1-ac2.md).

## Desplegament

Cada `push` a `main` executa el workflow **Desplegar a GitHub Pages**, que publica la carpeta `site/`.
La primera vegada, comprova a **Settings → Pages** que la font sigui **GitHub Actions**.

Per provar-ho en local:

```bash
cd site && python3 -m http.server 8000
# obre http://localhost:8000
```
