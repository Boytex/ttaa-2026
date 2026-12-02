export class Acontecimiento {
  /**
   * @param {number} turno
   * @param {string} titulo
   * @param {string} descripcion
   * @param {import('../core/types.js').AlternativaAcontecimiento} opcionA
   * @param {import('../core/types.js').AlternativaAcontecimiento} opcionB
   */
  constructor(turno, titulo, descripcion, opcionA, opcionB) {
    this.turno = turno;
    this.titulo = titulo;
    this.descripcion = descripcion;
    this.opcionA = opcionA;
    this.opcionB = opcionB;
  }

  /**
   * Evalúa cada alternativa contra los recursos actuales del Sietch.
   * @param {import('./Sietch.js').Sietch} sietch
   * @returns {Array<import('../core/types.js').AlternativaAcontecimiento & { disponible: boolean }>}
   */
  evaluarAlternativas(sietch) {
    return [this.opcionA, this.opcionB].map((opcion) => ({
      ...opcion,
      disponible: sietch.puedeCostear(opcion.efectos),
    }));
  }

  /**
   * Indica si al menos una de las dos opciones puede ejecutarse.
   * @param {import('./Sietch.js').Sietch} sietch
   * @returns {boolean}
   */
  tieneAlternativaValida(sietch) {
    return this.evaluarAlternativas(sietch).some((alt) => alt.disponible);
  }

  /**
   * Obtiene la alternativa por clave ('A' o 'B').
   * @param {'A' | 'B'} clave
   * @returns {import('../core/types.js').AlternativaAcontecimiento}
   */
  obtenerAlternativa(clave) {
    if (clave === 'A') return this.opcionA;
    if (clave === 'B') return this.opcionB;
    throw new Error(`Alternativa inválida: ${clave}`);
  }
}