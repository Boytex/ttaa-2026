import { formatearEfectos } from './Renderizador.js';

export class InformeFinal {
  /**
   * @param {HTMLElement} contenedor
   */
  constructor(contenedor) {
    this.contenedor = contenedor;
  }

  /**
   * Renderiza el informe completo al concluir la simulación (Sección 6).
   * @param {ReturnType<import('../core/Simulador.js').Simulador['obtenerInformeFinal']>} informe
   */
  renderizar(informe) {
    const { recursosFinales, actoresFinales, desenlaces, historial } = informe;

    this.contenedor.innerHTML = `
      <div class="container">
        <header>
          <div>
            <h1>INFORME FINAL DEL SIETCH</h1>
            <small style="color: var(--text-muted)">Turnos completados: ${informe.turnosCompletados} de 10</small>
          </div>
          <button id="btn-reiniciar" class="btn btn-primario">Iniciar Nueva Simulación</button>
        </header>

        <section class="panel">
          <h2>Desenlace de la Comunidad</h2>
          ${desenlaces
            .map(
              (d) => `
            <div class="desenlace-card ${d.tipo}">
              <h3>${d.titulo}</h3>
              <p style="color: var(--text-muted)">${d.descripcion}</p>
            </div>
          `
            )
            .join('')}
        </section>

        <section class="grid-superior">
          <div class="panel">
            <h2>Estado Final de Recursos e Indicadores</h2>
            <div class="recursos-grid">
              <div class="recurso-card">
                <div class="recurso-label">Población</div>
                <div class="recurso-valor">${recursosFinales.poblacion}</div>
              </div>
              <div class="recurso-card agua">
                <div class="recurso-label">Agua</div>
                <div class="recurso-valor">${recursosFinales.agua}</div>
              </div>
              <div class="recurso-card">
                <div class="recurso-label">Alimentos</div>
                <div class="recurso-valor">${recursosFinales.alimentos}</div>
              </div>
              <div class="recurso-card">
                <div class="recurso-label">Especia</div>
                <div class="recurso-valor">${recursosFinales.especia}</div>
              </div>
              <div class="recurso-card">
                <div class="recurso-label">Influencia Política</div>
                <div class="recurso-valor">${recursosFinales.influencia}</div>
              </div>
              <div class="recurso-card">
                <div class="recurso-label">Estabilidad</div>
                <div class="recurso-valor">${recursosFinales.estabilidad}</div>
              </div>
            </div>
            <div class="estado-social-banner">
              <span>Misiones realizadas: <strong>${informe.misionesRealizadas}</strong></span>
              <span>Misiones exitosas: <strong style="color: var(--success)">${informe.misionesExitosas}</strong></span>
            </div>
          </div>

          <div class="panel">
            <h2>Relaciones Finales</h2>
            <ul class="lista-actores">
              ${actoresFinales
                .map(
                  (actor) => `
                <li class="actor-item">
                  <div>
                    <strong>${actor.nombre}</strong>
                    <div style="font-size: 0.85rem; color: var(--text-muted)">Valor final: ${actor.valor}</div>
                  </div>
                  <span class="tag ${actor.condicion}">${actor.condicion}</span>
                </li>
              `
                )
                .join('')}
            </ul>
          </div>
        </section>

        <section class="panel">
          <h2>Historial Completo de Acontecimientos, Decisiones y Misiones</h2>
          <div class="historial-lista" style="max-height: 400px;">
            ${historial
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
        </section>
      </div>
    `;
  }
}