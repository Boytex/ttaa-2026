import { crearEscaladorEfectos } from '../core/utils.js';

/**
 * Clase base para estrategias de abordaje de misiones (Patrón Strategy).
 */
export class Estrategia {
  /**
   * @param {string} nombre
   * @param {number} modCapacidad
   * @param {number} modDificultad
   * @param {number} factorRecompensa
   * @param {number} factorPenalizacion
   */
  constructor(nombre, modCapacidad, modDificultad, factorRecompensa, factorPenalizacion) {
    if (new.target === Estrategia) {
      throw new Error('Estrategia es una clase abstracta.');
    }
    this.nombre = nombre;
    this.modCapacidad = modCapacidad;
    this.modDificultad = modDificultad;
    this.escalarRecompensa = crearEscaladorEfectos(factorRecompensa);
    this.escalarPenalizacion = crearEscaladorEfectos(factorPenalizacion);
  }
}

export class Precavida extends Estrategia {
  constructor() {
    super('Precavida', 10, 10, 0.75, 0.5);
  }
}

export class Equilibrada extends Estrategia {
  constructor() {
    super('Equilibrada', 0, 0, 1.0, 1.0);
  }
}

export class Audaz extends Estrategia {
  constructor() {
    super('Audaz', -10, -10, 1.5, 1.5);
  }
}