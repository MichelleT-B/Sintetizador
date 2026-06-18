import { audioCtx, analizador } from '../sinte/sinte.js';

const asociarSlider = (idIn, idTxt) => {
  const i = document.getElementById(idIn);
  const t = document.getElementById(idTxt);
  if (i && t) i.addEventListener('input', (e) => { t.innerText = e.target.value; });
};

// Vinculación local de Sliders
export function inicializarGen1() {
  asociarSlider("freq-gen1", "val-freq-gen1");
  asociarSlider("vol-gen1", "val-vol-gen1");
  asociarSlider("a-gen1", "val-a-gen1");
  asociarSlider("d-gen1", "val-d-gen1");
  asociarSlider("s-gen1", "val-s-gen1");
  asociarSlider("r-gen1", "val-r-gen1");
  asociarSlider("lfofreq-gen1", "val-lfofreq-gen1");
  asociarSlider("lfodepth-gen1", "val-lfodepth-gen1");
}

// Generación DSP de la voz del oscilador
export function procesarVozOscilador(genId, frecuencia, ahora, componentesNota) {
  if (genId !== "gen1") return; // Filtro de ejecución para este archivo

  const tipoOnda = document.getElementById(`wave-${genId}`).value;
  const volMaster = document.getElementById(`vol-${genId}`).value / 100;
  const attack = parseFloat(document.getElementById(`a-${genId}`).value);
  const decay = parseFloat(document.getElementById(`d-${genId}`).value);
  const sustain = parseFloat(document.getElementById(`s-${genId}`).value);
  const lfoWave = document.getElementById(`lfo-wave-${genId}`).value;
  const lfoFreq = parseFloat(document.getElementById(`lfofreq-${genId}`).value);
  const lfoDepth = parseFloat(document.getElementById(`lfodepth-${genId}`).value);

  const osc = audioCtx.createOscillator();
  const nodeGainADSR = audioCtx.createGain();
  const nodeGainVol = audioCtx.createGain();

  osc.type = tipoOnda;
  osc.frequency.value = frecuencia;
  nodeGainVol.gain.value = volMaster;

  let lfoNode = null;
  if (lfoDepth > 0) {
    lfoNode = audioCtx.createOscillator();
    const lfoGainNode = audioCtx.createGain();
    lfoNode.type = lfoWave;
    lfoNode.frequency.value = lfoFreq;
    lfoGainNode.gain.value = (lfoDepth / 100) * 150; 
    lfoNode.connect(lfoGainNode);
    lfoGainNode.connect(osc.frequency);
    lfoNode.start(ahora);
  }

  nodeGainADSR.gain.setValueAtTime(0, ahora);
  nodeGainADSR.gain.linearRampToValueAtTime(1, ahora + attack);
  nodeGainADSR.gain.linearRampToValueAtTime(sustain, ahora + attack + decay);

  osc.connect(nodeGainADSR);
  nodeGainADSR.connect(nodeGainVol);
  nodeGainVol.connect(analizador);

  osc.start(ahora);
  componentesNota.push({ type: 'osc', osc, nodeGainADSR, gen: genId, lfoNode });
}

export function detenerVozOscilador(comp, ahora) {
  if (comp.gen !== "gen1") return;
  const release = parseFloat(document.getElementById(`r-${comp.gen}`).value);
  comp.nodeGainADSR.gain.cancelScheduledValues(ahora);
  comp.nodeGainADSR.gain.setValueAtTime(comp.nodeGainADSR.gain.value, ahora);
  comp.nodeGainADSR.gain.linearRampToValueAtTime(0, ahora + release);
  comp.osc.stop(ahora + release);
  if (comp.lfoNode) comp.lfoNode.stop(ahora + release);
}