import { crearEscaladorEfectos } from '../core/utils.js';

/**
 * Clase base abstracta para misiones del Sietch (Patrón Template Method).
 */
export class Mision {
  /**
   * @param {string} nombre
   * @param {number} dificultad
   * @param {import('../core/types.js').Modificadores} costo
   */
  constructor(nombre, dificultad, costo) {
    if (new.target === Mision) {
      throw new Error('Mision es una clase abstracta.');
    }
    this.nombre = nombre;
    this.dificultad = dificultad;
    this.costo = costo;
  }

  /**
   * Verifica si la misión puede iniciarse dadas las condiciones del Sietch y el actor objetivo.
   * @param {import('./Sietch.js').Sietch} sietch
   * @param {import('../core/types.js').ActorId | null} actor
   * @returns {{ valida: boolean, motivo?: string }}
   */
  puedeEjecutarse(sietch, actor = null) {
    if (!sietch.estadoSocial.puedeEjecutarMision(this.nombre)) {
      return {
        valida: false,
        motivo: `El estado "${sietch.estadoSocial.nombre}" impide ejecutar misiones de ${this.nombre}.`,
      };
    }

    if (!sietch.puedeCostear(this.costo)) {
      return { valida: false, motivo: 'Recursos insuficientes para costear la misión.' };
    }

    return this.validarCondicionParticular(sietch, actor);
  }

  /**
   * Template Method: ejecuta los pasos deterministas de resolución de una misión.
   * @param {import('./Sietch.js').Sietch} sietch
   * @param {import('./Estrategia.js').Estrategia} estrategia
   * @param {import('../core/types.js').ActorId | null} [actor]
   * @returns {import('../core/types.js').ResultadoMision}
   */
  ejecutar(sietch, estrategia, actor = null) {
    const validacion = this.puedeEjecutarse(sietch, actor);
    if (!validacion.valida) {
      throw new Error(validacion.motivo);
    }

    // 1. Capturamos valores existentes al momento de iniciar la misión (punto 4.5)
    const estabilidadInicial = sietch.recursos.estabilidad;
    const relacionInicial = this.obtenerRelacionRelevante(sietch, actor);
    const modEstadoSocial = sietch.estadoSocial.modificadorCapacidad(this.nombre);
    const multPenalizacionEstado = sietch.estadoSocial.multiplicadorPenalizacion();

    // 2. Descontamos el costo antes de calcular y aplicar el resultado (punto 4.5)
    sietch.aplicarModificadores(this.costo);

    // 3. Cálculo determinista de capacidad y resultado (punto 4.1)
    const capacidad = estabilidadInicial * 0.5 + relacionInicial * 0.3 + 20 + modEstadoSocial;
    const capacidadFinal = capacidad + estrategia.modCapacidad;
    const dificultadFinal = this.dificultad + estrategia.modDificultad;
    const resultadoNumerico = capacidadFinal - dificultadFinal;
    const exito = resultadoNumerico >= 0;

    // 4. Cálculo de recompensas o penalizaciones modificadas (punto 4.2 y 4.4)
    let efectosAplicados;
    if (exito) {
      efectosAplicados = estrategia.escalarRecompensa(this.obtenerRecompensaBase(actor));
    } else {
      const penalizacionEstrategia = estrategia.escalarPenalizacion(this.obtenerPenalizacionBase(actor));
      const escalarPorEstado = crearEscaladorEfectos(multPenalizacionEstado);
      efectosAplicados = escalarPorEstado(penalizacionEstrategia);
    }

    // 5. Aplicación inmediata de consecuencias
    sietch.aplicarModificadores(efectosAplicados);

    return {
      exito,
      mision: this.nombre,
      estrategia: estrategia.nombre,
      actor: this.obtenerActorRegistrado(actor),
      capacidad: Number(capacidadFinal.toFixed(2)),
      dificultad: dificultadFinal,
      resultadoNumerico: Number(resultadoNumerico.toFixed(2)),
      efectosAplicados,
    };
  }

  /** @protected */
  validarCondicionParticular(_sietch, _actor) {
    return { valida: true };
  }

  /** @protected */
  obtenerRelacionRelevante(_sietch, _actor) {
    return 0;
  }

  /** @protected */
  obtenerActorRegistrado(actor) {
    return actor;
  }

  /** @protected */
  obtenerRecompensaBase(_actor) {
    return {};
  }

  /** @protected */
  obtenerPenalizacionBase(_actor) {
    return {};
  }
}

export class Exploracion extends Mision {
  constructor() {
    super('Exploración', 50, { agua: -5 });
  }

  validarCondicionParticular(sietch) {
    if (sietch.obtenerRelacion('imperio') < -50) {
      return { valida: false, motivo: 'La relación con el Imperio es inferior a -50.' };
    }
    return { valida: true };
  }

  obtenerRelacionRelevante(sietch) {
    return sietch.obtenerRelacion('imperio');
  }

  obtenerActorRegistrado() {
    return 'imperio';
  }

  obtenerRecompensaBase() {
    return { especia: 10, influencia: 5 };
  }

  obtenerPenalizacionBase() {
    return { estabilidad: -10 };
  }
}

export class Abastecimiento extends Mision {
  constructor() {
    super('Abastecimiento', 30, { especia: -5 });
  }

  validarCondicionParticular(sietch) {
    if (sietch.obtenerRelacion('harkonnen') < -50) {
      return { valida: false, motivo: 'La relación con los Harkonnen es inferior a -50.' };
    }
    return { valida: true };
  }

  obtenerRelacionRelevante(sietch) {
    return sietch.obtenerRelacion('harkonnen');
  }

  obtenerActorRegistrado() {
    return 'harkonnen';
  }

  obtenerRecompensaBase() {
    return { agua: 15, alimentos: 15 };
  }

  obtenerPenalizacionBase() {
    return { influencia: -5 };
  }
}

export class Negociacion extends Mision {
  constructor() {
    super('Negociación', 40, { especia: -5 });
  }

  validarCondicionParticular(sietch, actor) {
    if (!actor) {
      return { valida: false, motivo: 'Debe seleccionar un actor aliado para negociar.' };
    }
    if (sietch.obtenerRelacion(actor) < 30) {
      return { valida: false, motivo: 'Requiere una relación de al menos 30 con el actor.' };
    }
    return { valida: true };
  }

  obtenerRelacionRelevante(sietch, actor) {
    return sietch.obtenerRelacion(actor);
  }

  obtenerRecompensaBase(actor) {
    return { [actor]: 15, influencia: 10 };
  }

  obtenerPenalizacionBase(actor) {
    return { [actor]: -10 };
  }
}