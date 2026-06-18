import { analizador } from '../sinte/sinte.js';

let canvas, canvasCtx, bufferLength, dataArray;

export function inicializarEspectro() {
  canvas = document.getElementById("osciloscopio");
  canvasCtx = canvas.getContext("2d");
  bufferLength = analizador.frequencyBinCount;
  dataArray = new Uint8Array(bufferLength);

  const ajustarCanvas = () => {
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = 140;
  };
  
  window.addEventListener('resize', ajustarCanvas);
  ajustarCanvas();
  dibujar();
}

function dibujar() {
  requestAnimationFrame(dibujar);
  analizador.getByteTimeDomainData(dataArray);

  canvasCtx.fillStyle = "#05070f";
  canvasCtx.fillRect(0, 0, canvas.width, canvas.height);

  // Retícula
  canvasCtx.strokeStyle = "rgba(255, 255, 255, 0.03)";
  canvasCtx.lineWidth = 1;
  for (let i = 0; i < canvas.width; i += 40) {
    canvasCtx.beginPath(); canvasCtx.moveTo(i, 0); canvasCtx.lineTo(i, canvas.height); canvasCtx.stroke();
  }

  // Trazo de señal
  canvasCtx.lineWidth = 2.5;
  canvasCtx.strokeStyle = "#00f0ff";
  canvasCtx.shadowBlur = 4;
  canvasCtx.shadowColor = "#00f0ff";
  canvasCtx.beginPath();

  const sliceWidth = canvas.width * 1.0 / bufferLength;
  let x = 0;

  for (let i = 0; i < bufferLength; i++) {
    const v = dataArray[i] / 128.0;
    const y = v * canvas.height / 2;
    if (i === 0) canvasCtx.moveTo(x, y); else canvasCtx.lineTo(x, y);
    x += sliceWidth;
  }
  canvasCtx.lineTo(canvas.width, canvas.height / 2);
  canvasCtx.stroke();
  canvasCtx.shadowBlur = 0;
}