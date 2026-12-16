# Secret Agent

Webapp estática (HTML + CSS + JS, sin build) desplegada en Vercel.

- `index.html` — página principal
- `css/style.css` — estilos
- `js/main.js` — lógica (el mensaje está en la constante `MENSAJE`)

Cada push a `main` se despliega solo en la URL fija del proyecto en Vercel.

## Recorrido

1. **Canal seguro**: indicativo del agente (Águila) y muelle de la entrega (4), los datos del audio del knob. Tres fallos bloquean el canal 30 s.
2. **Paquete interceptado**: anagrama con el nombre de la artista, con pistas a petición.
3. **Premio**: la entrada del concierto, una cuenta atrás, un botón para añadirlo al calendario (`evento-la-nau.ics`) y el disco «Ojo de pez» en el reproductor de Spotify.

El progreso se guarda en el navegador. Para empezar de cero:

- abre la web con `#reiniciar` al final de la URL (también funciona con la página ya abierta), o
- en la pantalla del premio, toca cinco veces seguidas «// MISIÓN CUMPLIDA».

El disco se intenta reproducir al tocar la última letra del anagrama. Safari en iPhone puede bloquearlo; entonces el reproductor late para invitar a darle al play.

Probar en local:

```bash
npx serve .
```
