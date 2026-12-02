import { clamp, ordenarActoresPorRelacion, tieneRecursosSuficientes } from '../core/utils.js';
import { Cohesionada, Tensionada, EnCrisis, Rebelion } from './EstadoComunidad.js';

const NOMBRES_ACTORES = {
  harkonnen: 'Casa Harkonnen',
  atreides: 'Casa Atreides',
  imperio: 'Imperio',
  fremen: 'Comunidades Fremen',
};

export class Sietch {
  /** @type {import('../core/types.js').RecursosSietch} */
  #recursos;

  /** @type {import('../core/types.js').RelacionesPoliticas} */
  #relaciones;

  /** @type {import('./EstadoComunidad.js').EstadoComunidad} */
  #estadoSocial;

  constructor() {
    this.#recursos = {
      poblacion: 120,
      agua: 100,
      alimentos: 80,
      especia: 30,
      influencia: 40,
      estabilidad: 70,
    };

    this.#relaciones = {
      harkonnen: 0,
      atreides: 0,
      imperio: 0,
      fremen: 0,
    };

    this.#estadoSocial = new Cohesionada();
  }

  /**
   * Devuelve una copia inmutable de los recursos e indicadores actuales.
   * @returns {import('../core/types.js').RecursosSietch}
   */
  get recursos() {
    return { ...this.#recursos };
  }

  /**
   * Devuelve una copia inmutable de las relaciones actuales.
   * @returns {import('../core/types.js').RelacionesPoliticas}
   */
  get relaciones() {
    return { ...this.#relaciones };
  }

  /**
   * Devuelve la instancia actual del estado social (Patrón State).
   * @returns {import('./EstadoComunidad.js').EstadoComunidad}
   */
  get estadoSocial() {
    return this.#estadoSocial;
  }

  /**
   * Ejecuta el consumo obligatorio al inicio de cada turno: 5 agua y 4 alimentos.
   * Resta 10 de estabilidad por cada recurso que no pueda cubrirse por completo.
   * @returns {{ aguaConsumida: number, alimentosConsumidos: number, penalizacionEstabilidad: number }}
   */
  consumirRecursosDeTurno() {
    let penalizacionEstabilidad = 0;

    const aguaConsumida = Math.min(this.#recursos.agua, 5);
    if (this.#recursos.agua < 5) {
      penalizacionEstabilidad -= 10;
    }
    this.#recursos.agua = Math.max(0, this.#recursos.agua - 5);

    const alimentosConsumidos = Math.min(this.#recursos.alimentos, 4);
    if (this.#recursos.alimentos < 4) {
      penalizacionEstabilidad -= 10;
    }
    this.#recursos.alimentos = Math.max(0, this.#recursos.alimentos - 4);

    if (penalizacionEstabilidad < 0) {
      this.aplicarModificadores({ estabilidad: penalizacionEstabilidad });
    }

    return { aguaConsumida, alimentosConsumidos, penalizacionEstabilidad };
  }

  /**
   * Aplica cambios sobre recursos, indicadores o relaciones respetando todos los rangos.
   * Actualiza automáticamente el estado social según la nueva estabilidad.
   * @param {import('../core/types.js').Modificadores} modificadores
   */
  aplicarModificadores(modificadores) {
    Object.entries(modificadores).forEach(([clave, delta]) => {
      if (delta === undefined || delta === 0) return;

      if (clave === 'poblacion' || clave === 'agua' || clave === 'alimentos' || clave === 'especia') {
        this.#recursos[clave] = Math.max(0, this.#recursos[clave] + delta);
      } else if (clave === 'influencia' || clave === 'estabilidad') {
        this.#recursos[clave] = clamp(this.#recursos[clave] + delta, 0, 100);
      } else if (clave in this.#relaciones) {
        this.#relaciones[clave] = clamp(this.#relaciones[clave] + delta, -100, 100);
      }
    });

    this.#actualizarEstadoSocial();
  }

  /**
   * Actualiza automáticamente la clase de estado según el nivel de estabilidad.
   */
  #actualizarEstadoSocial() {
    const est = this.#recursos.estabilidad;
    if (est === 0) {
      this.#estadoSocial = new Rebelion();
    } else if (est <= 39) {
      this.#estadoSocial = new EnCrisis();
    } else if (est <= 69) {
      this.#estadoSocial = new Tensionada();
    } else {
      this.#estadoSocial = new Cohesionada();
    }
  }

  /**
   * Comprueba si el Sietch tiene los recursos físicos necesarios para cubrir un conjunto de efectos.
   * @param {import('../core/types.js').Modificadores} efectos
   * @returns {boolean}
   */
  puedeCostear(efectos) {
    return tieneRecursosSuficientes(this.#recursos, efectos);
  }

  /**
   * Obtiene el valor numérico de relación con un actor específico.
   * @param {import('../core/types.js').ActorId} actor
   * @returns {number}
   */
  obtenerRelacion(actor) {
    return this.#relaciones[actor];
  }

  /**
   * Determina la condición diplomática de un actor según su valor de relación.
   * @param {number} valor
   * @returns {import('../core/types.js').CondicionActor}
   */
  static determinarCondicion(valor) {
    if (valor < -30) return 'hostil';
    if (valor > 30) return 'aliado';
    return 'neutral';
  }

  /**
   * Devuelve todos los actores ordenados de menor a mayor relación con su condición actual.
   * @returns {import('../core/types.js').InfoActor[]}
   */
  obtenerActoresOrdenados() {
    const lista = Object.entries(this.#relaciones).map(([id, valor]) => ({
      id: /** @type {import('../core/types.js').ActorId} */ (id),
      nombre: NOMBRES_ACTORES[id],
      valor,
      condicion: Sietch.determinarCondicion(valor),
    }));

    return ordenarActoresPorRelacion(lista);
  }

  /**
   * Indica si la estabilidad llegó a 0 (desenlace de rebelión).
   * @returns {boolean}
   */
  estaEnRebelion() {
    return this.#recursos.estabilidad === 0;
  }
}