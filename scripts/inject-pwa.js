// Añade manifest e iconos a dist/index.html tras el export (Expo "single" ignora +html.tsx)
const fs = require('fs');
const p = 'dist/index.html';
let h = fs.readFileSync(p, 'utf8');
const tags = '<link rel="manifest" href="/manifest.json" crossorigin="use-credentials"><link rel="icon" href="/icon-192.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><meta name="theme-color" content="#208AEF">';
h = h.replace(/<link rel="icon"[^>]*>/g, '').replace('</head>', tags + '</head>');
h = h.replace(/<title>[^<]*<\/title>/, '<title>Repite y Aprende</title>');
fs.writeFileSync(p, h);
console.log('PWA tags injected');
