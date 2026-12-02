import { Simulador } from './core/Simulador.js';
import { Renderizador, formatearEfectos } from './ui/Renderizador.js';
import { InformeFinal } from './ui/InformeFinal.js';

const appContainer = document.getElementById('app');
const simulador = new Simulador();
const renderizador = new Renderizador(appContainer);
const informeFinal = new InformeFinal(appContainer);

/**
 * Actualiza toda la vista según el estado actual del simulador.
 * @param {string | null} [mensajeFeedback]
 */
const actualizarVista = (mensajeFeedback = null) => {
  const estado = simulador.obtenerEstado();

  if (estado.finalizado) {
    informeFinal.renderizar(simulador.obtenerInformeFinal());
    enlazarEventosFinales();
    return;
  }

  renderizador.renderizarJuego(estado, mensajeFeedback);
  enlazarEventosJuego();
};

const enlazarEventosJuego = () => {
  // Opciones A / B del acontecimiento
  document.querySelectorAll('.btn-opcion').forEach((boton) => {
    boton.addEventListener('click', (e) => {
      const clave = /** @type {'A' | 'B'} */ (e.currentTarget.dataset.clave);
      try {
        simulador.resolverAcontecimiento(clave);
        actualizarVista();
      } catch (err) {
        actualizarVista(err.message);
      }
    });
  });

  // Omitir acontecimiento si no hay recursos para ninguna opción
  const btnOmitir = document.getElementById('btn-omitir-acontecimiento');
  if (btnOmitir) {
    btnOmitir.addEventListener('click', () => {
      try {
        simulador.omitirAcontecimientoSinRecursos();
        actualizarVista();
      } catch (err) {
        actualizarVista(err.message);
      }
    });
  }

  // Mostrar/ocultar selector de actor según el tipo de misión
  const selectMision = document.getElementById('select-mision');
  const grupoActor = document.getElementById('grupo-actor-mision');
  if (selectMision && grupoActor) {
    const actualizarVisibilidadActor = () => {
      grupoActor.style.display = selectMision.value === 'negociacion' ? 'flex' : 'none';
    };
    actualizarVisibilidadActor();
    selectMision.addEventListener('change', actualizarVisibilidadActor);
  }

  // Ejecutar misión
  const btnMision = document.getElementById('btn-ejecutar-mision');
  if (btnMision) {
    btnMision.addEventListener('click', () => {
      const tipoMision = document.getElementById('select-mision').value;
      const tipoEstrategia = document.getElementById('select-estrategia').value;
      const actor = tipoMision === 'negociacion' ? document.getElementById('select-actor').value : null;

      try {
        const res = simulador.ejecutarMision(tipoMision, tipoEstrategia, actor || null);
        const textoResultado = res.exito ? '¡Misión EXITOSA!' : 'La misión FRACASÓ.';
        actualizarVista(
          `${textoResultado} (Capacidad: ${res.capacidad} vs Dificultad: ${res.dificultad}). Efectos: ${formatearEfectos(res.efectosAplicados)}`
        );
      } catch (err) {
        actualizarVista(err.message);
      }
    });
  }

  // Avanzar al siguiente turno
  const btnSiguiente = document.getElementById('btn-siguiente-turno');
  if (btnSiguiente) {
    btnSiguiente.addEventListener('click', () => {
      try {
        simulador.avanzarTurno();
        actualizarVista();
      } catch (err) {
        actualizarVista(err.message);
      }
    });
  }
};

const enlazarEventosFinales = () => {
  const btnReiniciar = document.getElementById('btn-reiniciar');
  if (btnReiniciar) {
    btnReiniciar.addEventListener('click', () => {
      simulador.reiniciar();
      actualizarVista();
    });
  }
};

// Render inicial
actualizarVista();