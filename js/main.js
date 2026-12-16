// Mensaje que se escribe letra a letra al abrir la página.
// Cambia este texto para actualizar lo que ve quien escanee el NFC.
const MENSAJE = "Agente, has encontrado el punto de contacto. Espera nuevas instrucciones.";

const destino = document.getElementById("mensaje");
let i = 0;

function escribir() {
  if (i < MENSAJE.length) {
    destino.textContent += MENSAJE[i++];
    setTimeout(escribir, 45);
  }
}

escribir();
