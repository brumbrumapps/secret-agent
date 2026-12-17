# Secret Agent

Webapp estática (HTML + CSS + JS, sin build) desplegada en Vercel.

- `index.html` — página principal
- `css/style.css` — estilos
- `js/main.js` — lógica (el mensaje está en la constante `MENSAJE`)

Cada push a `main` se despliega solo en la URL fija del proyecto en Vercel.

## Recorrido

1. **Canal seguro**: indicativo del agente (Águila) y muelle de la entrega (4), los datos del audio del knob. Tres fallos bloquean el canal 30 s.
2. **Videojuego «Operación Folículo»** (`juego/index.html`): aventura 2D en la clínica capilar. En la sala de espera hay una agente misteriosa que no recuerda quién es. Aiara ayuda al equipo a conseguir las cuatro cifras de la caja fuerte del laboratorio (combinación en `CONFIG.code`); dentro están los informes, que revelan que es Yoly Saa, y ella la invita a su concierto. Foli, el ratón de la clínica, chiva a quién falta ayudar. Sin pasar el canal seguro, `/juego/` vuelve a la portada.
3. **Premio**: la entrada del concierto, una cuenta atrás, un botón para añadirlo al calendario (`evento-la-nau.ics`) y el disco «Ojo de pez» en el reproductor de Spotify.

El progreso (y la partida del videojuego) se guarda en el navegador. Para empezar de cero:

- abre la web con `#reiniciar` al final de la URL (también funciona con la página ya abierta), o
- en la pantalla del premio, toca cinco veces seguidas «// MISIÓN CUMPLIDA».

El navegador no deja que el disco suene solo: el reproductor late para invitar a darle al play.

Probar en local:

```bash
npx serve .
```
