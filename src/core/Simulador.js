import { Sietch } from '../models/Sietch.js';
import { crearAcontecimientos } from '../data/acontecimientos.js';
import { Exploracion, Abastecimiento, Negociacion } from '../models/Mision.js';
import { Precavida, Equilibrada, Audaz } from '../models/Estrategia.js';

export class Simulador {
  /** @type {Sietch} */
  #sietch;

  /** @type {import('../models/Acontecimiento.js').Acontecimiento[]} */
  #acontecimientos;

  /** @type {number} */
  #turnoActual;

  /** @type {number} */
  #turnosCompletados;

  /** @type {boolean} */
  #acontecimientoResuelto;

  /** @type {boolean} */
  #misionRealizadaEnTurno;

  /** @type {boolean} */
  #finalizado;

  /** @type {import('./types.js').RegistroHistorial[]} */
  #historial;

  /** @type {import('./types.js').ResultadoMision[]} */
  #historialMisiones;

  constructor() {
    this.reiniciar();
  }

  /**
   * Inicializa o reinicia la simulación desde el Turno 1.
   */
  reiniciar() {
    this.#sietch = new Sietch();
    this.#acontecimientos = crearAcontecimientos();
    this.#turnoActual = 1;
    this.#turnosCompletados = 0;
    this.#acontecimientoResuelto = false;
    this.#misionRealizadaEnTurno = false;
    this.#finalizado = false;
    this.#historial = [];
    this.#historialMisiones = [];

    this.#iniciarTurnoActual();
  }

  /**
   * Procesa el consumo automático al comenzar cada turno y verifica rebelión.
   */
  #iniciarTurnoActual() {
    const consumo = this.#sietch.consumirRecursosDeTurno();
    const detalleConsumo =
      consumo.penalizacionEstabilidad < 0
        ? `Consumo: -${consumo.aguaConsumida} agua, -${consumo.alimentosConsumidos} alimentos. Déficit provocó ${consumo.penalizacionEstabilidad} de estabilidad.`
        : `Consumo regular: -${consumo.aguaConsumida} agua, -${consumo.alimentosConsumidos} alimentos.`;

    this.#historial.push({
      turno: this.#turnoActual,
      tipo: 'consumo',
      titulo: `Inicio del Turno ${this.#turnoActual}`,
      detalle: detalleConsumo,
      efectos: {
        agua: -consumo.aguaConsumida,
        alimentos: -consumo.alimentosConsumidos,
        ...(consumo.penalizacionEstabilidad < 0 ? { estabilidad: consumo.penalizacionEstabilidad } : {}),
      },
    });

    if (this.#sietch.estaEnRebelion()) {
      this.#finalizado = true;
    }
  }

  /**
   * Devuelve una instantánea completa del estado actual para la interfaz.
   */
  obtenerEstado() {
    const acontecimiento = this.obtenerAcontecimientoActual();
    const alternativas = acontecimiento ? acontecimiento.evaluarAlternativas(this.#sietch) : [];
    const sinAlternativasValidas = acontecimiento ? !acontecimiento.tieneAlternativaValida(this.#sietch) : false;

    return {
      turnoActual: this.#turnoActual,
      maxTurnos: 10,
      turnosCompletados: this.#turnosCompletados,
      recursos: this.#sietch.recursos,
      estadoSocial: this.#sietch.estadoSocial.nombre,
      actoresOrdenados: this.#sietch.obtenerActoresOrdenados(),
      acontecimiento,
      alternativas,
      sinAlternativasValidas,
      acontecimientoResuelto: this.#acontecimientoResuelto,
      misionRealizadaEnTurno: this.#misionRealizadaEnTurno,
      finalizado: this.#finalizado,
      historial: [...this.#historial],
      misionesDisponibles: this.#obtenerCatalogoMisiones(),
    };
  }

  /**
   * Obtiene el acontecimiento correspondiente al turno actual.
   * @returns {import('../models/Acontecimiento.js').Acontecimiento | null}
   */
  obtenerAcontecimientoActual() {
    return this.#acontecimientos.find((ac) => ac.turno === this.#turnoActual) || null;
  }

  /**
   * Ejecuta la alternativa 'A' o 'B' del acontecimiento del turno actual.
   * @param {'A' | 'B'} clave
   */
  resolverAcontecimiento(clave) {
    if (this.#finalizado) throw new Error('La simulación ya ha finalizado.');
    if (this.#acontecimientoResuelto) throw new Error('El acontecimiento de este turno ya fue resuelto.');

    const acontecimiento = this.obtenerAcontecimientoActual();
    if (!acontecimiento) throw new Error('No hay acontecimiento activo.');

    const alternativa = acontecimiento.obtenerAlternativa(clave);
    if (!this.#sietch.puedeCostear(alternativa.efectos)) {
      throw new Error('No hay recursos suficientes para ejecutar esta alternativa.');
    }

    this.#sietch.aplicarModificadores(alternativa.efectos);
    this.#acontecimientoResuelto = true;

    this.#historial.push({
      turno: this.#turnoActual,
      tipo: 'acontecimiento',
      titulo: `Turno ${this.#turnoActual}: ${acontecimiento.titulo}`,
      detalle: `Decisión ${alternativa.clave}: ${alternativa.texto}`,
      efectos: { ...alternativa.efectos },
    });

    if (this.#sietch.estaEnRebelion()) {
      this.#finalizado = true;
    }
  }

  /**
   * Permite continuar el turno si ninguna de las dos alternativas puede pagarse (Sección 2).
   */
  omitirAcontecimientoSinRecursos() {
    if (this.#finalizado) throw new Error('La simulación ya ha finalizado.');
    if (this.#acontecimientoResuelto) throw new Error('El acontecimiento ya fue resuelto.');

    const acontecimiento = this.obtenerAcontecimientoActual();
    if (acontecimiento && acontecimiento.tieneAlternativaValida(this.#sietch)) {
      throw new Error('Existen alternativas válidas; debe seleccionar una.');
    }

    this.#acontecimientoResuelto = true;
    this.#historial.push({
      turno: this.#turnoActual,
      tipo: 'acontecimiento',
      titulo: `Turno ${this.#turnoActual}: ${acontecimiento.titulo}`,
      detalle: 'Sin recursos suficientes para ninguna alternativa. Turno continuado sin consecuencias.',
    });
  }

  /**
   * Ejecuta una misión durante el turno actual tras haber resuelto el acontecimiento.
   * @param {'exploracion' | 'abastecimiento' | 'negociacion'} tipoMision
   * @param {'precavida' | 'equilibrada' | 'audaz'} tipoEstrategia
   * @param {import('./types.js').ActorId | null} [actor]
   * @returns {import('./types.js').ResultadoMision}
   */
  ejecutarMision(tipoMision, tipoEstrategia, actor = null) {
    if (this.#finalizado) throw new Error('La simulación ya ha finalizado.');
    if (!this.#acontecimientoResuelto) {
      throw new Error('Debe resolver el acontecimiento del turno antes de ejecutar una misión.');
    }
    if (this.#misionRealizadaEnTurno) {
      throw new Error('Solo se puede ejecutar una misión por turno.');
    }

    const mision = this.#instanciarMision(tipoMision);
    const estrategia = this.#instanciarEstrategia(tipoEstrategia);

    const resultado = mision.ejecutar(this.#sietch, estrategia, actor);
    this.#misionRealizadaEnTurno = true;
    this.#historialMisiones.push(resultado);

    const estadoTexto = resultado.exito ? 'ÉXITO' : 'FRACASO';
    const actorTexto = resultado.actor ? ` (${resultado.actor.toUpperCase()})` : '';
    this.#historial.push({
      turno: this.#turnoActual,
      tipo: 'mision',
      titulo: `Misión de ${resultado.mision}${actorTexto} [${estrategia.nombre}] — ${estadoTexto}`,
      detalle: `Capacidad: ${resultado.capacidad} vs Dificultad: ${resultado.dificultad} (Resultado: ${resultado.resultadoNumerico})`,
      efectos: { ...resultado.efectosAplicados },
    });

    if (this.#sietch.estaEnRebelion()) {
      this.#finalizado = true;
    }

    return resultado;
  }

  /**
   * Avanza al siguiente turno o finaliza la simulación tras el Turno 10.
   */
  avanzarTurno() {
    if (this.#finalizado) return;
    if (!this.#acontecimientoResuelto) {
      throw new Error('Debe resolver el acontecimiento del turno antes de finalizarlo.');
    }

    this.#turnosCompletados = this.#turnoActual;

    if (this.#turnoActual >= 10) {
      this.#finalizado = true;
      return;
    }

    this.#turnoActual += 1;
    this.#acontecimientoResuelto = false;
    this.#misionRealizadaEnTurno = false;
    this.#iniciarTurnoActual();
  }

  /**
   * Genera el informe final con estadísticas y desenlaces alcanzados (Sección 6).
   */
  obtenerInformeFinal() {
    const rec = this.#sietch.recursos;
    const rel = this.#sietch.relaciones;
    const actores = this.#sietch.obtenerActoresOrdenados();

    const misionesRealizadas = this.#historialMisiones.length;
    const misionesExitosas = this.#historialMisiones.filter((m) => m.exito).length;

    const desenlaces = this.#evaluarDesenlaces(rec, rel);

    return {
      turnosCompletados: this.#turnosCompletados,
      recursosFinales: rec,
      actoresFinales: actores,
      misionesRealizadas,
      misionesExitosas,
      desenlaces,
      historial: [...this.#historial],
    };
  }

  /**
   * Evalúa las condiciones de desenlace de la Sección 6.
   * @param {import('./types.js').RecursosSietch} rec
   * @param {import('./types.js').RelacionesPoliticas} rel
   * @returns {Array<{ titulo: string, descripcion: string, tipo: 'critico' | 'positivo' | 'neutro' }>}
   */
  #evaluarDesenlaces(rec, rel) {
    if (rec.estabilidad === 0) {
      return [
        {
          titulo: 'Rebelión',
          descripcion: 'La estabilidad del sietch colapsó a 0. La comunidad se sublevó contra el consejo.',
          tipo: 'critico',
        },
      ];
    }

    const resultados = [];

    if (rec.estabilidad >= 70 && rec.influencia >= 60 && rel.fremen > 30) {
      resultados.push({
        titulo: 'Autonomía consolidada',
        descripcion: 'El sietch mantiene alta cohesión interna, peso político y respaldo del pueblo Fremen.',
        tipo: 'positivo',
      });
    }

    if (rec.estabilidad >= 60 && rec.alimentos > 20 && rec.agua > 20 && rec.poblacion > 100) {
      resultados.push({
        titulo: 'Comunidad próspera',
        descripcion: 'Las reservas vitales y la población garantizan la supervivencia sostenible en Arrakis.',
        tipo: 'positivo',
      });
    }

    const actoresExternos = [rel.harkonnen, rel.atreides, rel.imperio];
    if (actoresExternos.some((valor) => valor > 50)) {
      resultados.push({
        titulo: 'Sietch bajo influencia externa',
        descripcion: 'Una potencia foránea ejerce una influencia determinante sobre el destino de la comunidad.',
        tipo: 'neutro',
      });
    }

    if (resultados.length === 0) {
      resultados.push({
        titulo: 'Comunidad debilitada',
        descripcion: 'El sietch sobrevivió a los diez turnos, pero sin consolidar su autonomía ni su prosperidad.',
        tipo: 'critico',
      });
    }

    return resultados;
  }

  #obtenerCatalogoMisiones() {
    const catalogo = [
      { id: 'exploracion', instancia: new Exploracion(), requiereActor: false },
      { id: 'abastecimiento', instancia: new Abastecimiento(), requiereActor: false },
      { id: 'negociacion', instancia: new Negociacion(), requiereActor: true },
    ];

    return catalogo.map(({ id, instancia, requiereActor }) => {
      const validacionGeneral = requiereActor
        ? this.#sietch.estadoSocial.puedeEjecutarMision(instancia.nombre) &&
          this.#sietch.puedeCostear(instancia.costo) &&
          Object.values(this.#sietch.relaciones).some((v) => v >= 30)
        : instancia.puedeEjecutarse(this.#sietch).valida;

      return {
        id,
        nombre: instancia.nombre,
        dificultad: instancia.dificultad,
        costo: instancia.costo,
        requiereActor,
        disponible: validacionGeneral,
      };
    });
  }

  #instanciarMision(tipo) {
    switch (tipo) {
      case 'exploracion':
        return new Exploracion();
      case 'abastecimiento':
        return new Abastecimiento();
      case 'negociacion':
        return new Negociacion();
      default:
        throw new Error(`Tipo de misión desconocido: ${tipo}`);
    }
  }

  #instanciarEstrategia(tipo) {
    switch (tipo) {
      case 'precavida':
        return new Precavida();
      case 'equilibrada':
        return new Equilibrada();
      case 'audaz':
        return new Audaz();
      default:
        throw new Error(`Estrategia desconocida: ${tipo}`);
    }
  }
}