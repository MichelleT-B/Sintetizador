import { audioCtx, analizador } from '../sinte/sinte.js';

let buffersCache = {};

function crearBufferRuido(tipo) {
  const tamaño = audioCtx.sampleRate * 2;
  const buffer = audioCtx.createBuffer(1, tamaño, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  if (tipo === 'white') {
    for (let i = 0; i < tamaño; i++) data[i] = Math.random() * 2 - 1;
  } else {
    let b0=0, b1=0, b2=0, b3=0, b4=0, b5=0, b6=0;
    for (let i = 0; i < tamaño; i++) {
      let white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179; b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520; b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522; b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362; data[i] *= 0.11;
      b6 = white * 0.115926;
    }
  }
  return buffer;
}

export function inicializarRuido() {
  buffersCache.white = crearBufferRuido('white');
  buffersCache.pink = crearBufferRuido('pink');

  const asociar = (idIn, idTxt) => {
    document.getElementById(idIn)?.addEventListener('input', (e) => {
      document.getElementById(idTxt).innerText = e.target.value;
    });
  };
  asociar("noise-filter", "val-noise-filter");
  asociar("vol-noise", "val-vol-noise");
}

export function procesarVozNoise(ahora, componentesNota) {
  const volNoise = parseFloat(document.getElementById("vol-noise").value) / 100;
  const noiseType = document.getElementById("noise-type").value;
  const filterFreq = parseFloat(document.getElementById("noise-filter").value);

  if (volNoise > 0 && buffersCache[noiseType]) {
    const fuente = audioCtx.createBufferSource();
    fuente.buffer = buffersCache[noiseType];
    fuente.loop = true;

    const filtro = audioCtx.createBiquadFilter();
    filtro.type = "lowpass";
    filtro.frequency.value = filterFreq;

    const ganancia = audioCtx.createGain();
    ganancia.gain.setValueAtTime(0, ahora);
    ganancia.gain.linearRampToValueAtTime(volNoise, ahora + 0.005);

    fuente.connect(filtro);
    filtro.connect(ganancia);
    ganancia.connect(analizador);

    fuente.start(ahora);

    componentesNota.push({ type: 'noise', source: fuente, gainNode: ganancia });
  }
}

export function detenerVozNoise(comp, ahora) {
  comp.gainNode.gain.cancelScheduledValues(ahora);
  comp.gainNode.gain.setValueAtTime(comp.gainNode.gain.value, ahora);
  comp.gainNode.gain.linearRampToValueAtTime(0, ahora + 0.05);
  comp.source.stop(ahora + 0.05);
}