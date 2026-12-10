/* Dades de mostra del prototip AQUA-SMART (HydroSense IoT), alineades amb AC1 i AC2 */
const DATA = {
  sensors: [
    { id: "S-01", nom: "Humitat del sòl (30 cm)", tipus: "Sòl", ubi: "Parcel·la 1", valor: "32", unitat: "%", bat: 87, senyal: "−88 dBm", lectura: "fa 2 min", estat: "ok", com: "LoRaWAN", antena: "Antena_01", model: "Sonda capacitiva SM-150", x: 78, y: 70 },
    { id: "S-02", nom: "Humitat del sòl (60 cm)", tipus: "Sòl", ubi: "Parcel·la 1", valor: "41", unitat: "%", bat: 85, senyal: "−90 dBm", lectura: "fa 2 min", estat: "ok", com: "LoRaWAN", antena: "Antena_01", model: "Sonda capacitiva SM-150", x: 148, y: 140 },
    { id: "S-03", nom: "Temperatura ambient", tipus: "Ambient", ubi: "Parcel·la 2", valor: "18,6", unitat: "°C", bat: 92, senyal: "−85 dBm", lectura: "fa 1 min", estat: "ok", com: "LoRaWAN", antena: "Antena_01", model: "Estació meteo WS-20", x: 298, y: 60 },
    { id: "S-04", nom: "Radiació solar", tipus: "Ambient", ubi: "Parcel·la 2", valor: "412", unitat: "W/m²", bat: 92, senyal: "−86 dBm", lectura: "fa 1 min", estat: "ok", com: "LoRaWAN", antena: "Antena_01", model: "Piranòmetre SP-110", x: 388, y: 140 },
    { id: "S-05", nom: "pH aigua de reg", tipus: "Aigua", ubi: "Bassa 2", valor: "7,2", unitat: "pH", bat: 78, senyal: "−93 dBm", lectura: "fa 3 min", estat: "ok", com: "LoRaWAN", antena: "Antena_02", model: "Sonda pH PH-200", x: 518, y: 205 },
    { id: "S-06", nom: "Turbidesa", tipus: "Aigua", ubi: "Bassa 2", valor: "12,4", unitat: "NTU", bat: 76, senyal: "−94 dBm", lectura: "fa 1 min", estat: "crit", com: "LoRaWAN", antena: "Antena_02", model: "Turbidímetre TS-300", x: 588, y: 245, llindar: "10 NTU" },
    { id: "S-07", nom: "Conductivitat elèctrica", tipus: "Aigua", ubi: "Bassa 2", valor: "1,9", unitat: "mS/cm", bat: 14, senyal: "−95 dBm", lectura: "fa 3 min", estat: "warn", com: "LoRaWAN", antena: "Antena_02", model: "Conductímetre EC-40", x: 493, y: 270 },
    { id: "S-08", nom: "Temperatura aigua", tipus: "Aigua", ubi: "Pou 1", valor: "—", unitat: "°C", bat: null, senyal: "NB-IoT", lectura: "fa 25 min", estat: "off", com: "NB-IoT", antena: "Operador mòbil", model: "Sonda PT100 WT-10", x: 595, y: 375 },
    { id: "S-09", nom: "Humitat del sòl (30 cm)", tipus: "Sòl", ubi: "Parcel·la 4", valor: "28", unitat: "%", bat: 81, senyal: "−89 dBm", lectura: "fa 2 min", estat: "ok", com: "LoRaWAN", antena: "Antena_01", model: "Sonda capacitiva SM-150", x: 78, y: 290 },
    { id: "S-10", nom: "Humitat del sòl (60 cm)", tipus: "Sòl", ubi: "Parcel·la 4", valor: "36", unitat: "%", bat: 80, senyal: "−91 dBm", lectura: "fa 4 min", estat: "ok", com: "LoRaWAN", antena: "Antena_02", model: "Sonda capacitiva SM-150", x: 158, y: 370 },
    { id: "S-11", nom: "Humitat del sòl (30 cm)", tipus: "Sòl", ubi: "Parcel·la 5", valor: "30", unitat: "%", bat: 90, senyal: "−87 dBm", lectura: "fa 2 min", estat: "ok", com: "LoRaWAN", antena: "Antena_02", model: "Sonda capacitiva SM-150", x: 298, y: 290 },
    { id: "S-12", nom: "Pluviòmetre", tipus: "Ambient", ubi: "Parcel·la 5", valor: "0,0", unitat: "mm", bat: 88, senyal: "−90 dBm", lectura: "fa 5 min", estat: "ok", com: "LoRaWAN", antena: "Antena_02", model: "Pluviòmetre RG-15", x: 378, y: 380 }
  ],

  // Targetes del dashboard (8)
  cards: [
    { nom: "Humitat del sòl (30 cm)", tipus: "Sòl · LoRaWAN", valor: "32", unitat: "%", peu: "Parcel·la 1 · fa 2 min", bat: "Bat. 87%", estat: "ok", cat: "Sòl", sid: "S-01" },
    { nom: "Humitat del sòl (60 cm)", tipus: "Sòl · LoRaWAN", valor: "41", unitat: "%", peu: "Parcel·la 1 · fa 2 min", bat: "Bat. 85%", estat: "ok", cat: "Sòl", sid: "S-02" },
    { nom: "Temperatura ambient", tipus: "Ambient · LoRaWAN", valor: "18,6", unitat: "°C", peu: "Estació meteo · fa 1 min", bat: "Bat. 92%", estat: "ok", cat: "Ambient", sid: "S-03" },
    { nom: "Radiació solar", tipus: "Ambient · LoRaWAN", valor: "412", unitat: "W/m²", peu: "Estació meteo · fa 1 min", bat: "Bat. 92%", estat: "ok", cat: "Ambient", sid: "S-04" },
    { nom: "pH aigua de reg", tipus: "Aigua · LoRaWAN", valor: "7,2", unitat: "pH", peu: "Bassa 2 · fa 3 min", bat: "Bat. 78%", estat: "ok", cat: "Aigua", sid: "S-05" },
    { nom: "Turbidesa", tipus: "Aigua · LoRaWAN", valor: "12,4", unitat: "NTU", peu: "Bassa 2 · llindar 10 NTU", bat: "Bat. 76%", estat: "crit", cat: "Aigua", sid: "S-06" },
    { nom: "Conductivitat elèctrica", tipus: "Aigua · LoRaWAN", valor: "1,9", unitat: "mS/cm", peu: "Bassa 2 · fa 3 min", bat: "Bat. 14%", batWarn: true, estat: "warn", cat: "Aigua", sid: "S-07" },
    { nom: "Temperatura aigua", tipus: "Aigua · NB-IoT", valor: "—", unitat: "°C", peu: "Pou 1 · sense dades 25 min", bat: "Bat. —", estat: "off", cat: "Aigua", sid: "S-08" }
  ],

  connexions: [
    { grup: "CAMP (OT)" },
    { nom: "Antena_01", tec: "LoRaWAN · 868 MHz · 24 nodes", lat: "12 ms", sub: "Uptime 99,9%", estat: "ok" },
    { nom: "Antena_02", tec: "LoRaWAN · 868 MHz · 23 nodes", lat: "15 ms", sub: "Uptime 99,7%", estat: "ok" },
    { nom: "Gateway principal", tec: "Passarel·la IoT · LoRa → IP/MQTT", lat: "4 ms", sub: "Uptime 99,9%", estat: "ok" },
    { nom: "Gateway passiu", tec: "Redundància · en espera", lat: "—", sub: "Llest per failover", estat: "sb" },
    { grup: "XARXA IT / DMZ" },
    { nom: "Firewall IT/OT", tec: "Segmentació OT ↔ IT", lat: "1 ms", sub: "0 bloquejos (24h)", estat: "ok" },
    { nom: "Broker MQTT", tec: "DMZ · MQTT sobre TLS 1.3", lat: "8 ms", sub: "1.240 msg/min", estat: "ok" },
    { grup: "NÚVOL (AWS)" },
    { nom: "Túnel VPN site-to-site", tec: "IPsec · Customer GW ↔ VGW · 2 túnels (actiu + reserva)", lat: "180 ms", sub: "Llindar 100 ms", estat: "warn" },
    { nom: "API Gateway + ALB", tec: "HTTPS · WAF actiu · 2 servidors EC2", lat: "42 ms", sub: "Uptime 100%", estat: "ok" },
    { nom: "Amazon RDS (PostgreSQL)", tec: "Subxarxa privada · sèries temporals + relacional", lat: "6 ms", sub: "Snapshot automàtic RDS OK", estat: "ok" }
  ],

  recents: [
    { t: "Turbidesa alta a la Bassa 2", temps: "fa 4 min", d: "12,4 NTU (llindar 10). Electrovàlvula EV-03 tancada automàticament.", s: "crit" },
    { t: "Latència elevada al túnel VPN AWS", temps: "fa 9 min", d: "180 ms de mitjana els últims 15 min. Dades en buffer al gateway.", s: "warn" },
    { t: "Bateria baixa · Conductivitat elèctrica", temps: "fa 1 h", d: "Node S-07 al 14%. Revisar placa solar.", s: "warn" },
    { t: "Sense dades · Temperatura aigua (Pou 1)", temps: "fa 25 min", d: "Darrera lectura fa 25 min via NB-IoT.", s: "off" }
  ],

  alertesSensors: [
    { data: "03/12 15:52:08", sev: "crit", orig: "S-06 · Turbidesa", msg: "Turbidesa per sobre del llindar màxim (10 NTU). Regla R-02: EV-03 tancada.", val: "12,4 NTU", estat: "Activa" },
    { data: "03/12 15:21:40", sev: "off", orig: "S-08 · Temperatura aigua", msg: "Sense dades durant més de 20 min (NB-IoT)", val: "—", estat: "Reconeguda" },
    { data: "03/12 14:58:12", sev: "warn", orig: "S-07 · Conductivitat", msg: "Bateria per sota del 15%", val: "14%", estat: "Activa" },
    { data: "03/12 11:04:55", sev: "warn", orig: "S-01 · Humitat 30 cm", msg: "Humitat per sota del 25%. Regla R-01: reg activat a la Parcel·la 1.", val: "23 %", estat: "Resolta" },
    { data: "03/12 07:30:02", sev: "warn", orig: "S-05 · pH", msg: "pH fora del rang 6,0–8,5 durant 3 min", val: "8,7 pH", estat: "Resolta" },
    { data: "02/12 22:14:31", sev: "crit", orig: "S-06 · Turbidesa", msg: "Pic de turbidesa després de pluja intensa", val: "15,1 NTU", estat: "Resolta" }
  ],
  alertesXarxa: [
    { data: "03/12 15:43:10", sev: "warn", orig: "Túnel VPN AWS", msg: "Latència mitjana per sobre de 100 ms durant 15 min. Dades en buffer al gateway.", val: "180 ms", estat: "Activa" },
    { data: "03/12 13:02:47", sev: "warn", orig: "Firewall IT/OT", msg: "14 intents de connexió bloquejats des de la xarxa IT cap a la xarxa OT", val: "14 events", estat: "Resolta" },
    { data: "03/12 09:15:00", sev: "crit", orig: "Gateway principal", msg: "Pèrdua de connexió. Failover automàtic al gateway passiu.", val: "42 s", estat: "Resolta" },
    { data: "02/12 23:00:05", sev: "warn", orig: "Amazon RDS", msg: "Ús de disc al 80% de la capacitat", val: "80%", estat: "Reconeguda" },
    { data: "02/12 18:27:19", sev: "warn", orig: "Broker MQTT", msg: "El certificat TLS caduca d'aquí a 7 dies", val: "7 dies", estat: "Reconeguda" },
    { data: "02/12 03:12:44", sev: "off", orig: "Antena_02", msg: "Antena sense resposta. Reinici automàtic correcte.", val: "3 min", estat: "Resolta" }
  ],

  dispositius: [
    { grup: "CAMP (OT)", items: [["Tots els sensors (48)", 1920], ["Antena_01", 112], ["Antena_02", 98, true], ["Gateway principal", 236, true], ["Gateway passiu", 14], ["Càmeres (6)", 48], ["Electrovàlvules (4)", 86]] },
    { grup: "XARXA IT / DMZ", items: [["Firewall IT/OT", 64], ["Edge computing Platform", 31], ["Broker MQTT", 152]] },
    { grup: "NÚVOL (AWS)", items: [["Túnel VPN", 22], ["API Gateway", 75], ["Amazon RDS", 18], ["Amazon S3", 9]] },
    { grup: "USUARIS", items: [["Accessos i accions", 41]] }
  ],
  logs: [
    ["03/12 15:58:02", "INFO", "Gateway principal", "Dades", "Uplink reenviat al broker MQTT (48 paquets, 0 errors)"],
    ["03/12 15:55:41", "INFO", "Antena_02", "Xarxa", "Join LoRaWAN acceptat · node S-07"],
    ["03/12 15:52:08", "WARN", "Gateway principal", "Regles", "Regla R-02 executada: tancar electrovàlvula EV-03"],
    ["03/12 15:50:00", "INFO", "Gateway principal", "Sistema", "Heartbeat OK · CPU 23% · RAM 41% · temp. 48 °C"],
    ["03/12 15:43:10", "WARN", "Gateway principal", "Xarxa", "Latència VPN 180 ms; 312 missatges al buffer local"],
    ["03/12 15:21:40", "WARN", "Antena_02", "Xarxa", "RSSI baix del node S-07 (−95 dBm)"],
    ["03/12 14:02:13", "INFO", "Gateway principal", "Configuració", "Llindars de qualitat actualitzats per m.marques"],
    ["03/12 12:30:00", "INFO", "Antena_02", "Sistema", "Sincronització horària NTP correcta"],
    ["03/12 09:15:42", "INFO", "Gateway principal", "Sistema", "Servei restablert; tornada des del gateway passiu"],
    ["03/12 09:15:00", "ERROR", "Gateway principal", "Xarxa", "Pèrdua de connexió amb el firewall IT/OT durant 42 s"],
    ["03/12 09:14:58", "ERROR", "Gateway principal", "Sistema", "Reinici inesperat del procés lora-pkt-fwd"],
    ["03/12 06:00:00", "INFO", "Gateway principal", "Sistema", "Còpia de seguretat de la configuració pujada a S3"],
    ["03/12 03:12:44", "WARN", "Antena_02", "Xarxa", "Sense resposta durant 3 min · reinici automàtic"],
    ["03/12 02:40:11", "DEBUG", "Gateway principal", "Dades", "Cua MQTT buidada (0 pendents)"],
    ["03/12 01:05:37", "INFO", "Antena_01", "Xarxa", "Join LoRaWAN acceptat · node S-03"]
  ],

  regles: [
    { id: "R-01", nom: "Reg per humitat baixa · Parcel·la 1", si: "Humitat sòl S-01 < 25 % i hora entre 06:00 i 10:00", ll: "Obrir EV-01 durant 20 min", nota: "Última execució fa 4 h · 2 cops avui", on: true,
      sensor: "S-01 · Humitat sòl 30 cm · Parcel·la 1", op: "més petit que", val: "25 %", dur: "5 min", act: "EV-01 · Electrovàlvula Parcel·la 1", accio: "Obrir", fins: "20 min", prio: "Mitjana" },
    { id: "R-02", nom: "Tall per qualitat de l'aigua", pill: ["ACTIVADA ARA", "p-crit"], si: "Turbidesa S-06 > 10 NTU durant 1 min", ll: "Tancar EV-03 i notificar operaris (push)", nota: "Activada fa 4 min", on: true,
      sensor: "S-06 · Turbidesa · Bassa 2", op: "més gran que", val: "10 NTU", dur: "1 min", act: "EV-03 · Electrovàlvula Bassa 2", accio: "Tancar", fins: "Que la turbidesa baixi de 8 NTU", prio: "Alta" },
    { id: "R-03", nom: "pH fora de rang", si: "pH S-05 < 6,0 o > 8,5 durant 3 min", ll: "Tancar EV-03 i enviar alerta", nota: "Última execució fa 8 h", on: true,
      sensor: "S-05 · pH aigua de reg · Bassa 2", op: "fora del rang", val: "6,0 – 8,5", dur: "3 min", act: "EV-03 · Electrovàlvula Bassa 2", accio: "Tancar", fins: "Que el pH torni al rang", prio: "Alta" },
    { id: "R-04", nom: "Bloqueig per pluja prevista", si: "Previsió de pluja > 5 mm en les properes 6 h", ll: "Bloquejar el reg automàtic de totes les parcel·les", nota: "Última execució ahir", on: true,
      sensor: "API meteorològica · previsió 6 h", op: "més gran que", val: "5 mm", dur: "—", act: "Totes les electrovàlvules", accio: "Tancar", fins: "Fi de la previsió de pluja", prio: "Mitjana" },
    { id: "R-05", nom: "Reg de suport · Parcel·la 4", pill: ["EN CURS", "p-ok"], si: "Humitat sòl S-09 < 22 %", ll: "Obrir EV-02 durant 15 min i bomba B-1 al 70%", nota: "En execució · 9 min restants", on: true,
      sensor: "S-09 · Humitat sòl 30 cm · Parcel·la 4", op: "més petit que", val: "22 %", dur: "5 min", act: "EV-02 · Electrovàlvula Parcel·la 4", accio: "Obrir", fins: "15 min", prio: "Mitjana" },
    { id: "R-06", nom: "Refrescament per calor", si: "Temperatura ambient S-03 > 35 °C", ll: "Microaspersió 5 min (EV-04)", nota: "Desactivada per l'administrador", on: false,
      sensor: "S-03 · Temperatura ambient · Parcel·la 2", op: "més gran que", val: "35 °C", dur: "10 min", act: "EV-04 · Microaspersió Parcel·la 2", accio: "Obrir", fins: "5 min", prio: "Baixa" }
  ],
  actuadors: [
    { id: "EV-01", tipus: "Electrovàlvula · Parcel·la 1", pill: ["Tancada", "p-off"], m: "Última obertura fa 4 h (20 min)", btn: "Obrir manualment" },
    { id: "EV-02", tipus: "Electrovàlvula · Parcel·la 4", pill: ["Oberta", "p-ok"], m: "Reg en curs · 9 min restants · 3,2 m³/h", btn: "Tancar" },
    { id: "EV-03", tipus: "Electrovàlvula · Bassa 2", pill: ["Bloquejada per R-02", "p-crit"], m: "Tancada automàticament fa 4 min", btn: "Forçar obertura", alarm: true },
    { id: "B-1", tipus: "Bomba amb regulador de cabal · Pou 1", pill: ["En marxa · 70%", "p-blue"], m: "4,1 bar · 2,3 kW · 6,8 m³/h", btn: "Aturar" }
  ],

  cameres: [
    { id: "CAM-01", lloc: "Parcel·la 1", sub: "fa 12 min", estat: "ok" },
    { id: "CAM-02", lloc: "Parcel·la 2", sub: "Captura per esdeveniment (IA) · fa 5 min", estat: "ok", ia: true },
    { id: "CAM-03", lloc: "Parcel·la 3", sub: "Sense connexió fa 3 h", estat: "off" },
    { id: "CAM-04", lloc: "Bassa 2", sub: "fa 12 min", estat: "ok" },
    { id: "CAM-05", lloc: "Pou 1 i bomba B-1", sub: "fa 12 min", estat: "ok" },
    { id: "CAM-06", lloc: "Parcel·la 5", sub: "fa 12 min", estat: "ok" }
  ],

  usuaris: [
    { ini: "MM", color: "#0e7c66", nom: "Miquel Marquès", mail: "m.marques@aquasmart.local", rol: "Administrador", zones: "Totes", acces: "Web · App", ultim: "fa 2 min", fa: true, actiu: true },
    { ini: "DH", color: "#2563eb", nom: "Dani Haro", mail: "d.haro@aquasmart.local", rol: "Administrador", zones: "Totes", acces: "Web · App", ultim: "fa 1 h", fa: true, actiu: true },
    { ini: "LP", color: "#7c3aed", nom: "Laia Puig", mail: "l.puig@aquasmart.local", rol: "Tècnic", zones: "Totes", acces: "Web · App", ultim: "fa 3 h", fa: true, actiu: true },
    { ini: "JV", color: "#d97706", nom: "Jordi Vidal", mail: "j.vidal@aquasmart.local", rol: "Operari de camp", zones: "Parcel·les 1–2", acces: "App", ultim: "fa 12 min", fa: false, actiu: true },
    { ini: "MS", color: "#0891b2", nom: "Marta Soler", mail: "m.soler@aquasmart.local", rol: "Operari de camp", zones: "Parcel·les 3–4", acces: "App", ultim: "fa 25 min", fa: false, actiu: true },
    { ini: "PF", color: "#db2777", nom: "Pau Ferrer", mail: "p.ferrer@aquasmart.local", rol: "Operari de camp", zones: "P5 · Bassa 2", acces: "App", ultim: "fa 2 h", fa: false, actiu: true },
    { ini: "NR", color: "#65a30d", nom: "Núria Roca", mail: "n.roca@aquasmart.local", rol: "Operari de camp", zones: "Pou 1", acces: "App", ultim: "ahir", fa: false, actiu: true },
    { ini: "ÀS", color: "#64748b", nom: "Àlex Serra", mail: "a.serra@aquasmart.local", rol: "Operari de camp", zones: "Parcel·les 1–5", acces: "App", ultim: "fa 14 dies", fa: false, actiu: false },
    { ini: "SM", color: "#9333ea", nom: "Sergi Mas", mail: "s.mas@aquasmart.local", rol: "Consulta", zones: "Totes", acces: "Web · App", ultim: "fa 3 dies", fa: false, actiu: true }
  ],
  permisos: [
    ["Veure dashboard i sensors", 1, 1, 1, 1],
    ["Consultar històric i logs", 1, 1, 1, 1],
    ["Veure càmeres", 1, 1, 1, 1],
    ["Reconèixer alertes", 1, 1, 1, 0],
    ["Actuació manual de vàlvules", 1, 1, 1, 0],
    ["Registrar i editar sensors", 1, 0, 0, 0],
    ["Configurar regles de reg", 1, 0, 0, 0],
    ["Configurar xarxa i còpies", 1, 0, 0, 0],
    ["Exportar dades", 1, 1, 0, 1],
    ["Gestionar usuaris i rols", 1, 0, 0, 0]
  ]
};
