export const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
export const analizador = audioCtx.createAnalyser();
analizador.fftSize = 2048; 
analizador.connect(audioCtx.destination);

export let notasActivas = new Map();

// Importamos las configuraciones particulares de voces de ruido y osciladores
import { procesarVozOscilador, detenerVozOscilador } from '../generador1/generador1.js';
import { procesarVozNoise, detenerVozNoise } from '../ruido/ruido.js';

export function tocarNota(frecuencia) {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  if (notasActivas.has(frecuencia)) detenerNota(frecuencia);

  const ahora = audioCtx.currentTime;
  const componentesNota = [];

  // Llamar secuencialmente a los constructores de señal de cada módulo modularizado
  procesarVozOscilador("gen1", frecuencia, ahora, componentesNota);
  procesarVozOscilador("gen2", frecuencia, ahora, componentesNota);
  procesarVozOscilador("gen3", frecuencia, ahora, componentesNota);
  procesarVozNoise(ahora, componentesNota);

  notasActivas.set(frecuencia, componentesNota);
}

export function detenerNota(frecuencia) {
  if (!notasActivas.has(frecuencia)) return;
  const ahora = audioCtx.currentTime;
  const componentes = notasActivas.get(frecuencia);

  componentes.forEach((comp) => {
    if (comp.type === 'osc') detenerVozOscilador(comp, ahora);
    if (comp.type === 'noise') detenerVozNoise(comp, ahora);
  });
  
  notasActivas.delete(frecuencia);
}

// Driver de Teclado
const mapaTeclado = {
  'a': 261.63, 'w': 277.18, 's': 293.66, 'e': 311.13, 'd': 329.63,
  'f': 349.23, 't': 369.99, 'g': 392.00, 'y': 415.30, 'h': 440.00,
  'u': 466.16, 'j': 493.88, 'k': 523.25
};
let teclasPresionadas = {};

export function inicializarSinte() {
  window.addEventListener('keydown', (e) => {
    const t = e.key.toLowerCase();
    if (mapaTeclado[t] && !teclasPresionadas[t]) {
      teclasPresionadas[t] = true;
      document.querySelector(`[data-tecla="${t.toUpperCase()}"]`)?.classList.add('activa');
      tocarNota(mapaTeclado[t]);
    }
  });

  window.addEventListener('keyup', (e) => {
    const t = e.key.toLowerCase();
    if (mapaTeclado[t]) {
      teclasPresionadas[t] = false;
      document.querySelector(`[data-tecla="${t.toUpperCase()}"]`)?.classList.remove('activa');
      detenerNota(mapaTeclado[t]);
    }
  });

  document.querySelectorAll('.tecla').forEach(tecla => {
    const freq = parseFloat(tecla.dataset.nota);
    tecla.addEventListener('mousedown', () => { tecla.classList.add('activa'); tocarNota(freq); });
    tecla.addEventListener('mouseup', () => { tecla.classList.remove('activa'); detenerNota(freq); });
    tecla.addEventListener('mouseleave', () => { tecla.classList.remove('activa'); detenerNota(freq); });
  });
}