import { Acontecimiento } from '../models/Acontecimiento.js';

/**
 * Crea la lista ordenada de los 10 acontecimientos obligatorios de la simulación.
 * @returns {Acontecimiento[]}
 */
export const crearAcontecimientos = () => [
  new Acontecimiento(
    1,
    'Refugiados del desierto',
    'Un grupo de 20 Fremen solicita ingresar al sietch.',
    {
      clave: 'A',
      texto: 'Aceptar a los refugiados',
      efectos: { poblacion: 20, alimentos: -15, agua: -10, estabilidad: 5 },
    },
    {
      clave: 'B',
      texto: 'Rechazar el ingreso',
      efectos: { influencia: -5, estabilidad: -10, especia: 5 },
    }
  ),
  new Acontecimiento(
    2,
    'Oferta de la Casa Harkonnen',
    'Un representante ofrece recursos a cambio de información sobre rutas utilizadas por los Fremen.',
    {
      clave: 'A',
      texto: 'Aceptar el acuerdo',
      efectos: { especia: 20, influencia: 10, estabilidad: -15, harkonnen: 20 },
    },
    {
      clave: 'B',
      texto: 'Rechazar la oferta',
      efectos: { influencia: 5, estabilidad: 5, harkonnen: -10 },
    }
  ),
  new Acontecimiento(
    3,
    'Disputa por el agua',
    'Dos familias del sietch reclaman una mayor participación en las reservas de agua.',
    {
      clave: 'A',
      texto: 'Distribuir las reservas equitativamente',
      efectos: { agua: -10, estabilidad: 15 },
    },
    {
      clave: 'B',
      texto: 'Priorizar a los trabajadores de extracción',
      efectos: { agua: -5, especia: 10, estabilidad: -10 },
    }
  ),
  new Acontecimiento(
    4,
    'Solicitud de una comunidad aliada',
    'Un sietch vecino solicita ayuda para abastecer a sus habitantes.',
    {
      clave: 'A',
      texto: 'Enviar suministros',
      efectos: { agua: -15, alimentos: -10, influencia: 15, fremen: 15 },
    },
    {
      clave: 'B',
      texto: 'Negarse a colaborar',
      efectos: { alimentos: 5, influencia: -10, fremen: -15 },
    }
  ),
  new Acontecimiento(
    5,
    'Patrulla imperial',
    'Una patrulla imperial comienza a investigar los movimientos de la comunidad.',
    {
      clave: 'A',
      texto: 'Ocultar las rutas y refugios',
      efectos: { agua: -10, estabilidad: 10, imperio: -15 },
    },
    {
      clave: 'B',
      texto: 'Sobornar a la patrulla',
      efectos: { especia: -15, influencia: 10, imperio: 10 },
    }
  ),
  new Acontecimiento(
    6,
    'Disputa por el liderazgo',
    'Un grupo cuestiona las decisiones del consejo y propone reemplazar a sus integrantes.',
    {
      clave: 'A',
      texto: 'Convocar una asamblea y negociar',
      efectos: { alimentos: -10, estabilidad: 15, influencia: -5 },
    },
    {
      clave: 'B',
      texto: 'Imponer la autoridad del consejo',
      efectos: { estabilidad: -20, influencia: 10, fremen: -10 },
    }
  ),
  new Acontecimiento(
    7,
    'Acceso a un depósito de especia',
    'Se descubre un depósito que podría mejorar la situación económica del sietch, pero su explotación representa un riesgo.',
    {
      clave: 'A',
      texto: 'Organizar la extracción',
      efectos: { alimentos: -10, especia: 25, estabilidad: -10 },
    },
    {
      clave: 'B',
      texto: 'Abandonar la zona',
      efectos: { agua: 5, estabilidad: 10 },
    }
  ),
  new Acontecimiento(
    8,
    'Propuesta de alianza',
    'Una comunidad Fremen ofrece establecer una alianza permanente.',
    {
      clave: 'A',
      texto: 'Aceptar la alianza',
      efectos: { especia: -5, influencia: 15, estabilidad: 10, fremen: 20 },
    },
    {
      clave: 'B',
      texto: 'Mantener la independencia',
      efectos: { influencia: 5, estabilidad: 5, fremen: -10 },
    }
  ),
  new Acontecimiento(
    9,
    'Intervención de la Casa Atreides',
    'Un emisario Atreides ofrece apoyo a cambio de colaboración política.',
    {
      clave: 'A',
      texto: 'Aceptar el acuerdo',
      efectos: { alimentos: 15, influencia: 20, estabilidad: 5, atreides: 20 },
    },
    {
      clave: 'B',
      texto: 'Rechazar el acuerdo',
      efectos: { estabilidad: 10, influencia: -5, atreides: -10 },
    }
  ),
  new Acontecimiento(
    10,
    'El futuro del sietch',
    'El consejo debe decidir cómo afrontar el futuro de la comunidad.',
    {
      clave: 'A',
      texto: 'Fortalecer la autonomía Fremen',
      efectos: { agua: -15, alimentos: -10, influencia: 15, estabilidad: 20, fremen: 10 },
    },
    {
      clave: 'B',
      texto: 'Buscar protección de una Gran Casa',
      efectos: { especia: -10, influencia: 20, estabilidad: -10, atreides: 10 },
    }
  ),
];