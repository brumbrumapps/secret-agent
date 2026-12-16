// Web final del juego de espías.
//
// 1. Canal seguro: el jugador confirma la entrega con los datos del audio del knob
//    ("Aquí Águila, la entrega será en el muelle 4"): indicativo + muelle en el mapa.
// 2. Paquete interceptado: ordena las letras de la etiqueta para descubrir el premio.
// 3. Premio: la entrada del concierto, cuenta atrás, calendario y el disco en Spotify.
//
// La respuesta no está en claro: se compara su SHA-256. El premio va en base64 para
// que no se lea a simple vista en el código.
{
  const INTRO = "Agente, has encontrado el punto de contacto. Confirma quién transmite y dónde será la entrega.";

  // SHA-256 de "<indicativo normalizado>|<muelle>".
  const HASH_CLAVE = "8c6d0a5093bcaba77a27f5d33b11e4375543011f4c080f44cf63c683f9a175f8";
  const MUELLES = 6;
  const INTENTOS_ANTES_DE_BLOQUEO = 3;
  const SEGUNDOS_BLOQUEO = 30;

  // Etiqueta del paquete: las palabras de la solución, y las pistas que se piden de una en una.
  const ETIQUETA = ["YOLY", "SAA"];
  const PISTAS = [
    "Es una artista, y canta.",
    "Su último disco se llama «Ojo de Pez».",
    "Actúa en La Nau, en Barcelona, el 13 de mayo de 2027.",
    "La primera palabra empieza por Y y la segunda por S.",
  ];
  const PREMIO = "eyJhcnRpc3RhIjoiWW9seSBTYWEiLCJmZWNoYSI6Ikp1ZXZlcyAxMyBkZSBtYXlvIGRlIDIwMjciLCJob3JhIjoiMjE6MzAgKHB1ZXJ0YXMgYSBsYXMgMjE6MDApIiwibHVnYXIiOiJMYSBOYXUgwrcgQy8gw4BsYWJhIDMwIMK3IEJhcmNlbG9uYSIsImRpc2NvIjoiT2pvIGRlIFBleiIsInVybCI6Imh0dHBzOi8vbGFuYXViYXJjZWxvbmEuZXMvYWdlbmRhL3lvbHktc2FhLTEzLTA1LTIwMjcvIn0=";

  const $ = (id) => document.getElementById(id);
  const PROGRESO = "secret-agent-progreso";

  function guardar(fase) {
    try { localStorage.setItem(PROGRESO, fase); } catch (e) { /* sin almacenamiento */ }
  }
  function leer() {
    try { return localStorage.getItem(PROGRESO); } catch (e) { return null; }
  }

  function mostrar(id) {
    for (const p of document.querySelectorAll(".pantalla")) p.hidden = p.id !== id;
    window.scrollTo(0, 0);
  }

  function escribir(el, texto, ms = 40) {
    el.textContent = "";
    let i = 0;
    const paso = () => {
      if (i < texto.length) { el.textContent += texto[i++]; setTimeout(paso, ms); }
    };
    paso();
  }

  // ---------- Pantalla 1: canal seguro ----------

  // Quita acentos, espacios y palabras de relleno: "Aquí Águila" -> "aguila".
  function normalizar(texto) {
    let t = texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    t = t.replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(Boolean)
         .filter((w) => !["aqui", "agente", "el", "la", "soy", "indicativo"].includes(w)).join("");
    return t;
  }

  async function sha256(texto) {
    const datos = new TextEncoder().encode(texto);
    const hash = await crypto.subtle.digest("SHA-256", datos);
    return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  let muelle = 0;
  let fallos = 0;

  function dibujarMuelles() {
    const ancho = 34, hueco = (320 - MUELLES * ancho) / (MUELLES + 1);
    $("muelles").innerHTML = Array.from({ length: MUELLES }, (_, i) => {
      const n = i + 1, x = hueco + i * (ancho + hueco), alto = 70 + (n % 3) * 18;
      return `<g class="muelle" data-n="${n}" tabindex="0" role="button" aria-label="Muelle ${n}">
        <rect x="${x}" y="46" width="${ancho}" height="${alto}" rx="2"/>
        <text x="${x + ancho / 2}" y="${46 + alto - 10}" text-anchor="middle">M${n}</text></g>`;
    }).join("");
    for (const g of document.querySelectorAll(".muelle")) {
      const elegir = () => {
        muelle = Number(g.dataset.n);
        for (const o of document.querySelectorAll(".muelle")) o.classList.toggle("activo", o === g);
        $("elegido").textContent = `Muelle ${muelle} marcado`;
      };
      g.addEventListener("click", elegir);
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); elegir(); } });
    }
  }

  function estado(id, texto, error) {
    const el = $(id);
    el.textContent = texto;
    el.classList.toggle("error", !!error);
  }

  function bloquear() {
    let quedan = SEGUNDOS_BLOQUEO;
    $("transmitir").disabled = true;
    const tic = () => {
      if (quedan <= 0) {
        $("transmitir").disabled = false;
        fallos = 0;
        estado("estado", "Canal restablecido. Puedes volver a transmitir.");
        return;
      }
      estado("estado", `Demasiados intentos. Canal bloqueado ${quedan--} s`, true);
      setTimeout(tic, 1000);
    };
    tic();
  }

  $("form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const indicativo = normalizar($("indicativo").value);
    if (!indicativo) return estado("estado", "Falta el indicativo del agente.", true);
    if (!muelle) return estado("estado", "Marca el muelle de la entrega en el mapa.", true);

    estado("estado", "Transmitiendo…");
    const ok = (await sha256(`${indicativo}|${muelle}`)) === HASH_CLAVE;
    if (ok) {
      estado("estado", "Identidad confirmada.");
      guardar("paquete");
      setTimeout(abrirPaquete, 900);
      return;
    }
    fallos++;
    $("form").classList.remove("temblor");
    void $("form").offsetWidth;
    $("form").classList.add("temblor");
    if (fallos >= INTENTOS_ANTES_DE_BLOQUEO) bloquear();
    else estado("estado", "Datos incorrectos. El enemigo podría estar escuchando.", true);
  });

  // ---------- Pantalla 2: paquete interceptado ----------

  const solucion = ETIQUETA.join("");
  let elegidas = []; // índices de las fichas puestas en los huecos
  let fichas = [];
  let pistasDadas = 0;

  function barajar(letras) {
    const a = [...letras];
    do {
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
    } while (a.join("") === letras.join(""));
    return a;
  }

  function pintarPaquete() {
    let k = 0;
    $("huecos").innerHTML = ETIQUETA.map((palabra) =>
      '<span class="palabra">' +
      [...palabra].map(() => {
        const idx = elegidas[k++];
        const letra = idx === undefined ? "" : fichas[idx];
        return `<span class="hueco${letra ? " lleno" : ""}">${letra}</span>`;
      }).join("") + "</span>"
    ).join("");
    $("fichas").innerHTML = fichas.map((l, i) =>
      `<button type="button" class="ficha${elegidas.includes(i) ? " usada" : ""}" data-i="${i}">${l}</button>`
    ).join("");
  }

  function comprobar() {
    if (elegidas.length < solucion.length) return;
    const intento = elegidas.map((i) => fichas[i]).join("");
    if (intento === solucion) {
      guardar("premio");
      musica.play(); // dentro del toque: el navegador permite el sonido
      estado("estado2", "Etiqueta descifrada.");
      setTimeout(abrirPremio, 900);
    } else {
      estado("estado2", "Esa combinación no tiene sentido. Prueba otra vez.", true);
      $("huecos").classList.remove("temblor");
      void $("huecos").offsetWidth;
      $("huecos").classList.add("temblor");
      setTimeout(() => { elegidas = []; pintarPaquete(); }, 700);
    }
  }

  $("fichas").addEventListener("click", (e) => {
    const b = e.target.closest(".ficha");
    if (!b || elegidas.length >= solucion.length) return;
    const i = Number(b.dataset.i);
    if (elegidas.includes(i)) return;
    elegidas.push(i);
    estado("estado2", "");
    pintarPaquete();
    comprobar();
  });

  $("borrar").addEventListener("click", () => {
    elegidas.pop();
    estado("estado2", "");
    pintarPaquete();
  });

  $("pista").addEventListener("click", () => {
    if (pistasDadas >= PISTAS.length) return;
    const li = document.createElement("li");
    li.textContent = PISTAS[pistasDadas++];
    $("pistas").appendChild(li);
    if (pistasDadas >= PISTAS.length) $("pista").disabled = true;
  });

  function abrirPaquete() {
    musica.preparar();
    fichas = barajar([...solucion]);
    elegidas = [];
    pintarPaquete();
    mostrar("paquete");
  }

  // ---------- Música: disco en el reproductor oficial de Spotify ----------
  //
  // Se usa la API de iframes de Spotify para poder darle al play desde la página.
  // Los navegadores solo dejan sonar audio tras un toque de la persona: se intenta al
  // tocar la última letra del anagrama. Si el navegador no lo permite (Safari en iPhone
  // suele bloquearlo), el reproductor parpadea para invitar a darle al play.

  const musica = {
    controlador: null,
    pendiente: false,
    cargando: false,

    preparar() {
      if (this.cargando) return;
      this.cargando = true;
      window.onSpotifyIframeApiReady = (api) => {
        const hueco = document.createElement("div");
        $("reproductor").appendChild(hueco);
        api.createController(hueco, {
          uri: "spotify:album:6HgEnQIZFz2tLLJeJ8UZ7H",
          width: "100%",
          height: 352,
        }, (c) => {
          this.controlador = c;
          c.addListener("playback_update", (e) => {
            const sonando = e.data && !e.data.isPaused && e.data.position > 0;
            $("musica").classList.toggle("invita", !sonando);
          });
          c.addListener("ready", () => { if (this.pendiente) this.play(); });
        });
      };
      const sc = document.createElement("script");
      sc.src = "https://open.spotify.com/embed/iframe-api/v1";
      sc.async = true;
      document.body.appendChild(sc);
    },

    play() {
      if (!this.controlador) { this.pendiente = true; return; }
      this.pendiente = false;
      try { this.controlador.play(); } catch (e) { /* bloqueado por el navegador */ }
    },
  };

  // ---------- Pantalla 3: premio ----------

  function leerPremio() {
    const bytes = Uint8Array.from(atob(PREMIO), (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  }

  function confeti() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const colores = ["#39ff88", "#f3efe4", "#ff4d5e", "#ffd23f"];
    const caja = $("confeti");
    for (let i = 0; i < 90; i++) {
      const c = document.createElement("i");
      c.style.left = Math.random() * 100 + "vw";
      c.style.background = colores[i % colores.length];
      c.style.animationDuration = 2 + Math.random() * 2.5 + "s";
      c.style.animationDelay = Math.random() * 0.8 + "s";
      caja.appendChild(c);
    }
    setTimeout(() => { caja.innerHTML = ""; }, 6000);
  }

  function abrirPremio() {
    const p = leerPremio();
    const entrada = $("entrada");
    entrada.innerHTML = `
      <span class="sello">ADMITIDA</span>
      <div class="tipo">ENTRADAS</div>
      <div class="artista"></div>
      <div class="disco"></div>
      <dl>
        <dt>Cuándo</dt><dd class="f"></dd>
        <dt>Hora</dt><dd class="h"></dd>
        <dt>Dónde</dt><dd class="l"></dd>
        <dt>Más info</dt><dd><a target="_blank" rel="noopener">Ver el concierto</a></dd>
      </dl>`;
    entrada.querySelector(".artista").textContent = p.artista;
    entrada.querySelector(".disco").textContent = `Gira de «${p.disco}»`;
    entrada.querySelector(".f").textContent = p.fecha;
    entrada.querySelector(".h").textContent = p.hora;
    entrada.querySelector(".l").textContent = p.lugar;
    entrada.querySelector("a").href = p.url;

    // Cuenta atrás hasta el concierto, por días del calendario local.
    const hoy = new Date();
    const dia = new Date(2027, 4, 13);
    const faltan = Math.round((dia - new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())) / 86400000);
    $("cuenta").textContent =
      faltan > 1 ? `Faltan ${faltan} días para el concierto.` :
      faltan === 1 ? "El concierto es mañana." :
      faltan === 0 ? "El concierto es hoy." : "Misión archivada: el concierto ya pasó.";

    musica.preparar();

    mostrar("premio");
    confeti();
  }

  // ---------- Arranque: continúa donde se quedó ----------

  // Abrir la web con #reiniciar borra el progreso (para probarla antes de la partida).
  // Funciona al cargarla y también si se añade #reiniciar con la página ya abierta.
  function reiniciar() {
    try { localStorage.removeItem(PROGRESO); } catch (e) { /* sin almacenamiento */ }
    location.replace(location.pathname);
  }
  if (location.hash === "#reiniciar") {
    try { localStorage.removeItem(PROGRESO); } catch (e) { /* sin almacenamiento */ }
    history.replaceState(null, "", location.pathname);
  }
  window.addEventListener("hashchange", () => { if (location.hash === "#reiniciar") reiniciar(); });

  // Cinco toques seguidos en «// MISIÓN CUMPLIDA» también reinician (atajo para probar).
  let toques = 0, ultimo = 0;
  $("etiqueta-premio").addEventListener("click", () => {
    const ahora = Date.now();
    toques = ahora - ultimo < 600 ? toques + 1 : 1;
    ultimo = ahora;
    if (toques >= 5) reiniciar();
  });

  dibujarMuelles();
  const fase = leer();
  if (fase === "premio") abrirPremio();
  else if (fase === "paquete") abrirPaquete();
  else escribir($("intro"), INTRO);
}
