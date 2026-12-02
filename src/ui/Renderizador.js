const ETIQUETAS_MODIFICADORES = {
  poblacion: 'Población',
  agua: 'Agua',
  alimentos: 'Alimentos',
  especia: 'Especia',
  influencia: 'Influencia',
  estabilidad: 'Estabilidad',
  harkonnen: 'Rel. Harkonnen',
  atreides: 'Rel. Atreides',
  imperio: 'Rel. Imperio',
  fremen: 'Rel. Fremen',
};

/**
 * Formatea un objeto de modificadores a texto legible (ej: "Agua -10, Estabilidad +15").
 * @param {import('../core/types.js').Modificadores} efectos
 * @returns {string}
 */
export const formatearEfectos = (efectos = {}) =>
  Object.entries(efectos)
    .map(([clave, valor]) => {
      const signo = valor > 0 ? `+${valor}` : `${valor}`;
      return `${ETIQUETAS_MODIFICADORES[clave] || clave}: ${signo}`;
    })
    .join(' | ');

export class Renderizador {
  /**
   * @param {HTMLElement} contenedor
   */
  constructor(contenedor) {
    this.contenedor = contenedor;
  }

  /**
   * Renderiza la pantalla principal de juego.
   * @param {ReturnType<import('../core/Simulador.js').Simulador['obtenerEstado']>} estado
   * @param {string | null} mensajeFeedback
   */
  renderizarJuego(estado, mensajeFeedback = null) {
    const { recursos, estadoSocial, actoresOrdenados, acontecimiento, alternativas } = estado;

    this.contenedor.innerHTML = `
      <div class="container">
        <header>
          <div>
            <h1>SIETCH TABR — GESTIÓN DE ARRAKIS</h1>
            <small style="color: var(--text-muted)">Supervivencia, diplomacia y control de la especia</small>
          </div>
          <div class="badge-turno">Turno ${estado.turnoActual} / ${estado.maxTurnos}</div>
        </header>

        ${mensajeFeedback ? `<div class="alerta-msg">${mensajeFeedback}</div>` : ''}

        <section class="grid-superior">
          <div class="panel">
            <h2>Estado del Sietch</h2>
            <div class="recursos-grid">
              <div class="recurso-card">
                <div class="recurso-label">Población</div>
                <div class="recurso-valor">${recursos.poblacion}</div>
              </div>
              <div class="recurso-card agua">
                <div class="recurso-label">Agua</div>
                <div class="recurso-valor">${recursos.agua}</div>
              </div>
              <div class="recurso-card">
                <div class="recurso-label">Alimentos</div>
                <div class="recurso-valor">${recursos.alimentos}</div>
              </div>
              <div class="recurso-card">
                <div class="recurso-label">Especia</div>
                <div class="recurso-valor">${recursos.especia}</div>
              </div>
              <div class="recurso-card">
                <div class="recurso-label">Influencia</div>
                <div class="recurso-valor">${recursos.influencia} / 100</div>
              </div>
              <div class="recurso-card">
                <div class="recurso-label">Estabilidad</div>
                <div class="recurso-valor">${recursos.estabilidad} / 100</div>
              </div>
            </div>
            <div class="estado-social-banner">
              <span>Situación social actual:</span>
              <span style="color: var(--accent-spice)">${estadoSocial}</span>
            </div>
          </div>

          <div class="panel">
            <h2>Relaciones Políticas (Menor a Mayor)</h2>
            <ul class="lista-actores">
              ${actoresOrdenados
                .map(
                  (actor) => `
                <li class="actor-item">
                  <div>
                    <strong>${actor.nombre}</strong>
                    <div style="font-size: 0.85rem; color: var(--text-muted)">Valor: ${actor.valor}</div>
                  </div>
                  <span class="tag ${actor.condicion}">${actor.condicion}</span>
                </li>
              `
                )
                .join('')}
            </ul>
          </div>
        </section>

        <section class="grid-principal">
          <div class="panel">
            <h2>Acontecimiento del Turno ${estado.turnoActual}</h2>
            ${this.#renderizarAcontecimiento(estado, acontecimiento, alternativas)}

            <hr style="border-color: var(--border-sand); margin: 1.5rem 0;" />

            <h2>Misiones del Consejo</h2>
            ${this.#renderizarPanelMisiones(estado)}
          </div>

          <div class="panel">
            <h2>Historial de la Comunidad</h2>
            <div class="historial-lista">
              ${[...estado.historial]
                .reverse()
                .map(
                  (item) => `
                <div class="historial-item ${item.tipo}">
                  <strong>${item.titulo}</strong>
                  <div style="color: var(--text-muted)">${item.detalle}</div>
                  ${item.efectos ? `<div style="font-size: 0.78rem; color: var(--accent-spice); margin-top: 2px;">${formatearEfectos(item.efectos)}</div>` : ''}
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        </section>
      </div>
    `;
  }

  #renderizarAcontecimiento(estado, acontecimiento, alternativas) {
    if (!acontecimiento) return '<p>No hay acontecimientos pendientes.</p>';

    if (estado.acontecimientoResuelto) {
      return `
        <h3 class="acontecimiento-titulo">${acontecimiento.titulo}</h3>
        <p class="acontecimiento-desc">${acontecimiento.descripcion}</p>
        <div class="alerta-msg" style="margin-bottom: 1rem;">
          Acontecimiento resuelto. Podés ejecutar una misión opcional o avanzar al siguiente turno.
        </div>
        <button id="btn-siguiente-turno" class="btn btn-primario" style="width: 100%;">
          ${estado.turnoActual === 10 ? 'Finalizar Simulación y Ver Informe' : `Avanzar al Turno ${estado.turnoActual + 1}`}
        </button>
      `;
    }

    return `
      <h3 class="acontecimiento-titulo">${acontecimiento.titulo}</h3>
      <p class="acontecimiento-desc">${acontecimiento.descripcion}</p>
      <div class="opciones-lista">
        ${alternativas
          .map(
            (alt) => `
          <button
            class="btn btn-opcion"
            data-clave="${alt.clave}"
            ${!alt.disponible ? 'disabled' : ''}
          >
            <strong>Opción ${alt.clave}:</strong> ${alt.texto}
            <span class="efectos-preview">
              ${formatearEfectos(alt.efectos)} ${!alt.disponible ? '(Recursos insuficientes)' : ''}
            </span>
          </button>
        `
          )
          .join('')}

        ${
          estado.sinAlternativasValidas
            ? `<button id="btn-omitir-acontecimiento" class="btn btn-primario">
                Continuar turno sin consecuencias (sin recursos disponibles)
              </button>`
            : ''
        }
      </div>
    `;
  }

  #renderizarPanelMisiones(estado) {
    if (!estado.acontecimientoResuelto) {
      return `<p style="color: var(--text-muted)">Resolvé primero el acontecimiento del turno para habilitar las misiones.</p>`;
    }

    if (estado.misionRealizadaEnTurno) {
      return `<p style="color: var(--text-muted)">Ya se ejecutó la misión permitida en este turno.</p>`;
    }

    const aliados = estado.actoresOrdenados.filter((a) => a.valor >= 30);

    return `
      <div class="misiones-controles">
        <div class="form-grupo">
          <label for="select-mision">Tipo de Misión:</label>
          <select id="select-mision">
            ${estado.misionesDisponibles
              .map(
                (m) => `
              <option value="${m.id}" ${!m.disponible ? 'disabled' : ''}>
                ${m.nombre} (Dif: ${m.dificultad} | Costo: ${formatearEfectos(m.costo)}) ${!m.disponible ? '- No disponible' : ''}
              </option>
            `
              )
              .join('')}
          </select>
        </div>

        <div class="form-grupo" id="grupo-actor-mision" style="display: none;">
          <label for="select-actor">Actor aliado (requiere relación >= 30):</label>
          <select id="select-actor">
            ${
              aliados.length > 0
                ? aliados.map((a) => `<option value="${a.id}">${a.nombre} (${a.valor})</option>`).join('')
                : '<option value="">Sin actores aliados disponibles</option>'
            }
          </select>
        </div>

        <div class="form-grupo">
          <label for="select-estrategia">Estrategia de abordaje:</label>
          <select id="select-estrategia">
            <option value="precavida">Precavida (+10 Cap, +10 Dif | 75% Recompensa / 50% Penalización)</option>
            <option value="equilibrada" selected>Equilibrada (Valores estándar 100%)</option>
            <option value="audaz">Audaz (-10 Cap, -10 Dif | 150% Recompensa / 150% Penalización)</option>
          </select>
        </div>

        <button id="btn-ejecutar-mision" class="btn btn-primario">Ejecutar Misión</button>
      </div>
    `;
  }
}