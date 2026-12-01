/**
 * @typedef {Object} RecursosSietch
 * @property {number} poblacion - Cantidad de habitantes (>= 0)
 * @property {number} agua - Reservas de agua (>= 0)
 * @property {number} alimentos - Reservas de alimentos (>= 0)
 * @property {number} especia - Reservas de especia melange (>= 0)
 * @property {number} influencia - Influencia política (0 a 100)
 * @property {number} estabilidad - Estabilidad interna (0 a 100)
 */

/**
 * @typedef {'harkonnen' | 'atreides' | 'imperio' | 'fremen'} ActorId
 */

/**
 * @typedef {Object} RelacionesPoliticas
 * @property {number} harkonnen - Relación con Casa Harkonnen (-100 a 100)
 * @property {number} atreides - Relación con Casa Atreides (-100 a 100)
 * @property {number} imperio - Relación con el Imperio (-100 a 100)
 * @property {number} fremen - Relación con otras comunidades Fremen (-100 a 100)
 */

/**
 * @typedef {'hostil' | 'neutral' | 'aliado'} CondicionActor
 */

/**
 * @typedef {Object} InfoActor
 * @property {ActorId} id
 * @property {string} nombre
 * @property {number} valor
 * @property {CondicionActor} condicion
 */

/**
 * @typedef {Object} Modificadores
 * @property {number} [poblacion]
 * @property {number} [agua]
 * @property {number} [alimentos]
 * @property {number} [especia]
 * @property {number} [influencia]
 * @property {number} [estabilidad]
 * @property {number} [harkonnen]
 * @property {number} [atreides]
 * @property {number} [imperio]
 * @property {number} [fremen]
 */

/**
 * @typedef {Object} AlternativaAcontecimiento
 * @property {'A' | 'B'} clave
 * @property {string} texto
 * @property {Modificadores} efectos
 */

/**
 * @typedef {Object} RegistroHistorial
 * @property {number} turno
 * @property {'acontecimiento' | 'mision' | 'consumo'} tipo
 * @property {string} titulo
 * @property {string} detalle
 * @property {Modificadores} [efectos]
 */

/**
 * @typedef {Object} ResultadoMision
 * @property {boolean} exito
 * @property {string} mision
 * @property {string} estrategia
 * @property {ActorId | null} actor
 * @property {number} capacidad
 * @property {number} dificultad
 * @property {number} resultadoNumerico
 * @property {Modificadores} efectosAplicados
 */

export {};