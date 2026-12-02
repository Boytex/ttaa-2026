/**
 * Limita un valor numérico dentro de un rango [min, max]. Función pura.
 * @param {number} valor
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
export const clamp = (valor, min, max) => Math.min(Math.max(valor, min), max);

/**
 * Aplica redondeo convencional: fracciones >= 0.5 se redondean hacia arriba en magnitud.
 * Ej: 7.5 -> 8 | -2.5 -> -3
 * @param {number} valor
 * @returns {number}
 */
export const redondearConvencional = (valor) =>
  Math.sign(valor) * Math.round(Math.abs(valor));

/**
 * Función de orden superior que devuelve una función escaladora de modificadores.
 * @param {number} factor - Multiplicador porcentual (ej: 0.75, 1.0, 1.5)
 * @returns {(efectos: import('./types.js').Modificadores) => import('./types.js').Modificadores}
 */
export const crearEscaladorEfectos = (factor) => (efectos) =>
  Object.entries(efectos).reduce((acumulador, [clave, valor]) => {
    acumulador[clave] = redondearConvencional(valor * factor);
    return acumulador;
  }, {});

/**
 * Composición de funciones de izquierda a derecha (pipe).
 * Recibe funciones como parámetros y devuelve una nueva función.
 * @param {...Function} fns
 * @returns {(valorInicial: any) => any}
 */
export const pipe = (...fns) => (valorInicial) =>
  fns.reduce((valor, fn) => fn(valor), valorInicial);

/**
 * Composición matemática clásica de derecha a izquierda.
 * @param {...Function} fns
 * @returns {(valorInicial: any) => any}
 */
export const componer = (...fns) => (valorInicial) =>
  fns.reduceRight((valor, fn) => fn(valor), valorInicial);

/**
 * Filtra únicamente los modificadores cuyo valor es negativo (costos o pérdidas).
 * @param {import('./types.js').Modificadores} efectos
 * @returns {Array<[string, number]>}
 */
export const obtenerCostos = (efectos) =>
  Object.entries(efectos).filter(([, valor]) => valor < 0);

/**
 * Verifica si un conjunto de recursos actuales alcanza para cubrir ciertos modificadores negativos.
 * @param {import('./types.js').RecursosSietch} recursosActuales
 * @param {import('./types.js').Modificadores} efectos
 * @returns {boolean}
 */
export const tieneRecursosSuficientes = (recursosActuales, efectos) => {
  const costos = obtenerCostos(efectos);
  return costos.every(([clave, valor]) => {
    // Solo validamos recursos físicos (agua, alimentos, especia, poblacion)
    const recursosFisicos = ['agua', 'alimentos', 'especia', 'poblacion'];
  return costos.every(([clave, valor]) => {
    if (recursosFisicos.includes(clave)) {
      return recursosActuales[clave] + valor >= 0;
    }
    return true;
    });
  });
};

/**
 * Ordena una lista de actores de menor a mayor valor de relación sin mutar el array original.
 * @param {import('./types.js').InfoActor[]} actores
 * @returns {import('./types.js').InfoActor[]}
 */
export const ordenarActoresPorRelacion = (actores) =>
  [...actores].sort((a, b) => a.valor - b.valor);