# Arrakis: Gestión del Sietch Fremen

Aplicación web de simulación política y gestión de recursos por turnos ambientada en Arrakis. El consejo de un sietch Fremen debe administrar reservas vitales, resolver diez acontecimientos secuenciales, ejecutar misiones deterministas y mantener el equilibrio diplomático con las fuerzas del planeta.

## Requisitos e Instalación

No requiere dependencias externas ni compilación. Solo se necesita un navegador moderno y un servidor HTTP local para servir módulos ES6 (`type="module"`).

### Ejecución local
1. Clonar el repositorio:
   ```bash
   git clone https://github.com/Boytex/ttaa-2026.git
   cd ttaa-2026

2. Para correrlo lo recomendable es utilizar la extension de VS "Live Server" 
  
# De qué trata el juego
 El sistema es un simulador de estrategia política y gestión de recursos por turnos ambientado en Arrakis (el planeta desértico de la saga Dune). El jugador asume el rol del consejo de gobierno de un sietch (una comunidad subterránea oculta) del pueblo nativo Fremen, que lucha por sobrevivir en medio de una disputa de poder entre potencias externas.

## El ciclo de juego

El objetivo es sostener la comunidad durante 10 turnos sin que colapse su estabilidad interna (si la estabilidad llega a 0, estalla una Rebelión y la partida termina inmediatamente en derrota):

1. Consumo vital al iniciar el turno: Cada turno consume automáticamente 5 unidades de agua y 4 de alimentos. Si el sietch no alcanza a cubrir alguno de estos recursos, pierde 10 puntos de estabilidad por cada déficit.

2. Acontecimiento político o social: En cada turno ocurre un dilema obligatorio (refugiados, ofertas de soborno, disputas internas por el agua, patrullas imperiales, alianzas) con dos alternativas (A o B). Si una alternativa exige gastar recursos que el sietch no tiene, queda bloqueada.

3. Misión opcional (máximo 1 por turno): Tras resolver el acontecimiento, el consejo puede enviar una misión de Exploración, Abastecimiento o Negociación eligiendo una postura (Precavida, Equilibrada o Audaz). A diferencia de otros juegos, no hay azar: el resultado se calcula mediante una fórmula matemática determinista basada en la estabilidad actual, la relación diplomática con el actor involucrado y la dificultad.

4. Diplomacia y desenlaces: La comunidad mantiene relaciones (-100 a +100) con cuatro actores (Casa Harkonnen, Casa Atreides, Imperio y otras Comunidades Fremen), que se muestran siempre ordenados de menor a mayor. Al completar el turno 10, se evalúan múltiples condiciones simultáneas para determinar el final alcanzado (Autonomía consolidada, Comunidad próspera, Sietch bajo influencia externa o Comunidad debilitada).

5. ## Diagrama de Clases UML

```mermaid
classDiagram
    direction TB

    class Simulador {
        -Sietch sietch
        -Acontecimiento[] acontecimientos
        -number turnoActual
        -number turnosCompletados
        -boolean acontecimientoResuelto
        -boolean misionRealizadaEnTurno
        -boolean finalizado
        -RegistroHistorial[] historial
        +reiniciar() void
        +obtenerEstado() Object
        +resolverAcontecimiento(clave) void
        +omitirAcontecimientoSinRecursos() void
        +ejecutarMision(tipoMision, tipoEstrategia, actor) ResultadoMision
        +avanzarTurno() void
        +obtenerInformeFinal() Object
    }

    class Sietch {
        -#recursos: RecursosSietch
        -#relaciones: RelacionesPoliticas
        -#estadoSocial: EstadoComunidad
        +consumirRecursosDeTurno() Object
        +aplicarModificadores(modificadores) void
        +puedeCostear(efectos) boolean
        +obtenerRelacion(actor) number
        +obtenerActoresOrdenados() InfoActor[]
        +estaEnRebelion() boolean
    }

    class Acontecimiento {
        +number turno
        +string titulo
        +string descripcion
        +AlternativaAcontecimiento opcionA
        +AlternativaAcontecimiento opcionB
        +evaluarAlternativas(sietch) Object[]
        +tieneAlternativaValida(sietch) boolean
        +obtenerAlternativa(clave) AlternativaAcontecimiento
    }

    class EstadoComunidad {
        <<abstract>>
        +string nombre
        +modificadorCapacidad(tipoMision) number
        +puedeEjecutarMision(tipoMision) boolean
        +multiplicadorPenalizacion() number
    }

    class Cohesionada {
        +modificadorCapacidad(tipoMision) number
    }

    class Tensionada {
        +modificadorCapacidad(tipoMision) number
    }

    class EnCrisis {
        +puedeEjecutarMision(tipoMision) boolean
        +multiplicadorPenalizacion() number
    }

    class Rebelion {
        +puedeEjecutarMision() boolean
    }

    class Mision {
        <<abstract>>
        +string nombre
        +number dificultad
        +Modificadores costo
        +puedeEjecutarse(sietch, actor) Object
        +ejecutar(sietch, estrategia, actor) ResultadoMision
        #validarCondicionParticular(sietch, actor)* Object
        #obtenerRelacionRelevante(sietch, actor)* number
        #obtenerRecompensaBase(actor)* Modificadores
        #obtenerPenalizacionBase(actor)* Modificadores
    }

    class Exploracion {
        #validarCondicionParticular(sietch) Object
        #obtenerRelacionRelevante(sietch) number
        #obtenerRecompensaBase() Modificadores
        #obtenerPenalizacionBase() Modificadores
    }

    class Abastecimiento {
        #validarCondicionParticular(sietch) Object
        #obtenerRelacionRelevante(sietch) number
        #obtenerRecompensaBase() Modificadores
        #obtenerPenalizacionBase() Modificadores
    }

    class Negociacion {
        #validarCondicionParticular(sietch, actor) Object
        #obtenerRelacionRelevante(sietch, actor) number
        #obtenerRecompensaBase(actor) Modificadores
        #obtenerPenalizacionBase(actor) Modificadores
    }

    class Estrategia {
        <<abstract>>
        +string nombre
        +number modCapacidad
        +number modDificultad
        +Function escalarRecompensa
        +Function escalarPenalizacion
    }

    class Precavida
    class Equilibrada
    class Audaz

    Simulador "1" *-- "1" Sietch : administra
    Simulador "1" *-- "10" Acontecimiento : procesa
    Simulador ..> Mision : instancia y ejecuta
    Simulador ..> Estrategia : instancia

    Sietch "1" o-- "1" EstadoComunidad : delega comportamiento

    EstadoComunidad <|-- Cohesionada
    EstadoComunidad <|-- Tensionada
    EstadoComunidad <|-- EnCrisis
    EstadoComunidad <|-- Rebelion

    Mision <|-- Exploracion
    Mision <|-- Abastecimiento
    Mision <|-- Negociacion
    Mision ..> Estrategia : usa
    Mision ..> Sietch : modifica

    Estrategia <|-- Precavida
    Estrategia <|-- Equilibrada
    Estrategia <|-- Audaz
```