# GeoBIM Viewer

Ein webbasierter BIM-Viewer auf Basis von [xeokit-sdk](https://xeokit.io/).

## Features

- **IFC-Direktimport** – Lädt IFC-Dateien ohne Vorkonvertierung
- **Automatische Modell-Erkennung** – Scannt das `models/`-Verzeichnis
- **Baumstruktur** – Navigiere durch die IFC-Hierarchie
- **Eigenschaften-Panel** – Zeigt BIM-Metadaten an
- **Schnittebenen** – Interaktive Schnitte durch das Modell
- **Messungen** – Distanzmessungen im 3D-Raum
- **Ansichtsmodi** – Orbit, Begehung, Ortho, Perspektive
- **X-Ray-Modus** – Transparente Darstellung

## Installation

### 1. Dateien auf Webserver kopieren

```
/var/www/html/geobim/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
├── api/
│   └── list-models.php
└── models/
    └── (IFC-Dateien hier ablegen)
```

### 2. PHP aktivieren

Der Server muss PHP unterstützen (für die API).

### 3. IFC-Dateien ablegen

Lege deine `.ifc`-Dateien im `models/`-Verzeichnis ab.

### 4. Im Browser öffnen

```
https://geobim.app/
```

## Tastenkürzel

| Taste | Funktion |
|-------|----------|
| `F` | Gesamtansicht |
| `W` | Begehungsmodus |
| `O` | Orthogonal |
| `P` | Perspektive |
| `S` | Schnittebene |
| `M` | Messmodus |
| `X` | X-Ray-Modus |
| `H` | Auswahl ausblenden |
| `A` | Alles zeigen |
| `ESC` | Auswahl aufheben |

## Konfiguration

In `js/app.js` kannst du folgende Einstellungen anpassen:

```javascript
const CONFIG = {
    modelsPath: "./models/",           // Pfad zu den IFC-Dateien
    apiEndpoint: "./api/list-models.php", // API-Endpunkt
    backgroundColor: [0.05, 0.06, 0.07, 1.0] // Hintergrundfarbe
};
```

## Hinweise

### Performance bei großen Dateien

Bei großen IFC-Dateien (>50 MB) kann das Laden länger dauern, da die Datei direkt im Browser geparst wird. Für bessere Performance:

1. **XKT-Konvertierung** – Konvertiere IFC zu xeokit's nativem `.xkt`-Format
2. **LOD-Optimierung** – Reduziere die Detailstufe für große Modelle

### Browser-Unterstützung

- Chrome/Edge 90+
- Firefox 90+
- Safari 15+

WebGL 2.0 wird benötigt.

## Technologie

- [xeokit-sdk](https://xeokit.io/) – 3D BIM Viewer
- [web-ifc](https://github.com/IFCjs/web-ifc) – IFC Parser
- Vanilla JavaScript (keine Build-Tools nötig)

## Lizenz

MIT License

---

Erstellt für [geobim.app](https://geobim.app)
