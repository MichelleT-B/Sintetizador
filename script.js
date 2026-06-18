// Función utilitaria para inyectar componentes HTML asíncronamente
async function cargarComponente(idContenedor, rutaHtml) {
  const respuesta = await fetch(rutaHtml);
  const html = await respuesta.text();
  document.getElementById(idContenedor).innerHTML = html;
}

// Orquestador Principal de Inicialización
document.addEventListener("DOMContentLoaded", async () => {
  // 1. Cargar las vistas HTML de cada subcarpeta
  await Promise.all([
    cargarComponente("modulo-espectro", "espectro/espectro.html"),
    cargarComponente("modulo-gen1", "generador1/generador1.html"),
    cargarComponente("modulo-gen2", "generador2/generador2.html"),
    cargarComponente("modulo-gen3", "generador3/generador3.html"),
    cargarComponente("modulo-ruido", "ruido/ruido.html"),
    cargarComponente("modulo-sinte", "sinte/sinte.html")
  ]);

  // 2. Importar dinámicamente la lógica JS asociada una vez que el HTML exista en el DOM
  const { inicializarEspectro } = await import("./espectro/espectro.js");
  const { inicializarGen1 } = await import("./generador1/generador1.js");
  const { inicializarGen2 } = await import("./generador2/generador2.js");
  const { inicializarGen3 } = await import("./generador3/generador3.js");
  const { inicializarRuido } = await import("./ruido/ruido.js");
  const { inicializarSinte } = await import("./sinte/sinte.js");

  // 3. Ejecutar los constructores e hilos de ejecución de audio de cada módulo
  inicializarEspectro();
  inicializarGen1();
  inicializarGen2();
  inicializarGen3();
  inicializarRuido();
  inicializarSinte();
});