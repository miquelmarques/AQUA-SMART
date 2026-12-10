# AQUA-SMART · Dashboard de sensors i connexions

Prototip web estàtic del projecte **AQUA-SMART / HydroSense** (Digitalització, ASIX 2n A — Dani Haro i Miquel Marquès).
Reprodueix en HTML, CSS i JavaScript les 8 pantalles del prototip de Figma *AQUA SMART · Dashboard sensors i connexions*.

🌐 **Web publicada:** https://miquelmarques.github.io/AQUA-SMART/

## Pantalles

| Pantalla | Què mostra | Històries d'usuari |
|---|---|---|
| Dashboard | KPIs, recorregut de les dades, targetes de sensors, connexions i alertes recents | HU07 |
| Sensors | Mapa de la xarxa, detall del sensor i taula filtrable | HU07 |
| Connexions | Mapa de la xarxa, configuració LoRaWAN, nodes enllaçats, registre de sensors i còpies de seguretat | HU01, HU02, HU04, HU05 |
| Alertes | Alertes de sensors i de xarxa, filtres i reconeixement | HU04, HU12 |
| Històric | Logs filtrables per dispositiu i nivell, exportació CSV/JSON | HU04, HU08 |
| Regles de reg | Regles SI/LLAVORS, editor i control manual dels actuadors | HU09, HU13 |
| Càmeres | Visor amb detecció IA, captures i llistat de càmeres | HU10 |
| Usuaris | Usuaris, rols, matriu de permisos i seguretat d'accés | HU03 |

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

## Desplegament

Cada `push` a `main` executa el workflow **Desplegar a GitHub Pages**, que publica la carpeta `site/`.
La primera vegada, comprova a **Settings → Pages** que la font sigui **GitHub Actions**.

Per provar-ho en local:

```bash
cd site && python3 -m http.server 8000
# obre http://localhost:8000
```
