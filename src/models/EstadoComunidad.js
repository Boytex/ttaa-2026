/**
 * Clase base abstracta para representar el estado social del Sietch (Patrón State).
 */
export class EstadoComunidad {
  /**
   * @param {string} nombre
   */
  constructor(nombre) {
    if (new.target === EstadoComunidad) {
      throw new Error('EstadoComunidad es una clase abstracta y no puede instanciarse directamente.');
    }
    /** @type {string} */
    this.nombre = nombre;
  }

  /**
   * Modificador adicional de capacidad al ejecutar misiones.
   * @param {string} _tipoMision
   * @returns {number}
   */
  modificadorCapacidad(_tipoMision) {
    return 0;
  }

  /**
   * Indica si la comunidad permite iniciar un tipo de misión bajo su condición actual.
   * @param {string} _tipoMision
   * @returns {boolean}
   */
  puedeEjecutarMision(_tipoMision) {
    return true;
  }

  /**
   * Multiplicador aplicado a las penalizaciones por fracaso de misión.
   * @returns {number}
   */
  multiplicadorPenalizacion() {
    return 1;
  }
}

/**
 * Estabilidad entre 70 y 100: mejores condiciones para negociar y realizar misiones.
 */
export class Cohesionada extends EstadoComunidad {
  constructor() {
    super('Comunidad cohesionada');
  }

  /**
   * @param {string} tipoMision
   * @returns {number}
   */
  modificadorCapacidad(tipoMision) {
    return tipoMision === 'Negociación' ? 10 : 5;
  }
}

/**
 * Estabilidad entre 40 y 69: dificultades para sostener acuerdos.
 */
export class Tensionada extends EstadoComunidad {
  constructor() {
    super('Comunidad tensionada');
  }

  /**
   * @param {string} tipoMision
   * @returns {number}
   */
  modificadorCapacidad(tipoMision) {
    return tipoMision === 'Negociación' ? -10 : 0;
  }
}

/**
 * Estabilidad entre 1 y 39: restricciones para ejecutar misiones y consecuencias más severas.
 */
export class EnCrisis extends EstadoComunidad {
  constructor() {
    super('Comunidad en crisis');
  }

  /**
   * En crisis se restringen las misiones de Negociación externa.
   * @param {string} tipoMision
   * @returns {boolean}
   */
  puedeEjecutarMision(tipoMision) {
    return tipoMision !== 'Negociación';
  }

  /**
   * @returns {number}
   */
  multiplicadorPenalizacion() {
    return 1.25;
  }
}

/**
 * Estabilidad igual a 0: la simulación finaliza inmediatamente.
 */
export class Rebelion extends EstadoComunidad {
  constructor() {
    super('Rebelión');
  }

  /**
   * @returns {boolean}
   */
  puedeEjecutarMision() {
    return false;
  }
}