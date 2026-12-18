/**
 * Every user-facing string of the experience lives here (in Spanish),
 * so copy can be refined without touching component logic.
 */

export const loading = {
  title: 'Christmas Magic Lab',
  status: 'Preparando la magia…',
  /** One of these is shown at random on every visit. */
  phrases: [
    'Preparando la magia…',
    'Encendiendo las luces del árbol…',
    'Colgando la estrella dorada…',
    'Dejando que la nieve se enfríe…',
    'Ajustando el cristal hasta que brille…',
    'Invitando a los copos a bailar…',
    'Cargando un poco de ilusión…',
    'Puliendo el brillo dorado…',
  ],
}

export const intro = {
  kicker: 'Christmas Magic Lab',
  phraseTop: 'Este año cumplí un sueño…',
  phraseBottom: 'y no lo hice sola',
  subtitle:
    'He metido en esta esfera de cristal todo lo que no me cabía en un mensaje.',
  cta: 'Descubrir la magia',
  hint: 'Arrastra para girar · Pellizca para acercarte · Toca para agitar',
  // Small annotation: visitors should know the finale changes every time.
  note: 'Cada visita trae un deseo navideño distinto: ábrela otra vez y descúbrelo.',
}

export const hud = {
  counterLabel: 'Secretos',
  counterOf: (found, total) => `${found} / ${total}`,
  actions: {
    shake: 'Agitar la bola',
    motion: 'Agitar con el móvil',
    snow: 'Nieve',
    rotate: 'Girar',
    glow: 'Brillo',
    music: 'Música',
    message: 'Leer mensaje',
  },
  labels: {
    snowOn: 'Nieve activada',
    snowOff: 'Nieve desactivada',
    rotateOn: 'Rotación automática activada',
    rotateOff: 'Rotación automática desactivada',
    glowOn: 'Brillo activado',
    glowOff: 'Brillo desactivado',
    motionGranted: 'Agitación con el móvil lista: sacude el teléfono',
    motionDenied: 'Sin permiso de movimiento: usa el botón «Agitar»',
    motionUnsupported:
      'Tu navegador no permite el sensor: usa el botón «Agitar»',
  },
}

export const secrets = [
  {
    id: 'star',
    label: 'La estrella',
    message: 'La primera línea que compila siempre brilla un poco más.',
  },
  {
    id: 'gifts',
    label: 'Los regalos',
    message: 'Cada regalo es un commit inesperado en la rama principal.',
  },
  {
    id: 'tree',
    label: 'El árbol',
    message: 'Seis meses de luces: cada error encendió la siguiente idea.',
  },
  {
    id: 'terminal',
    label: 'La terminal',
    message: 'Hola, mundo: gracias por recibirme con los brazos abiertos.',
  },
  {
    id: 'git',
    label: 'La constelación git',
    message: 'Una rama, cientos de commits y el mejor «merge» de mi vida.',
  },
]

/** Fast lookup for the 3D objects that reference their secret by id. */
export const secretById = Object.fromEntries(
  secrets.map((secret) => [secret.id, secret]),
)

export const message = {
  kicker: 'Para quienes hicieron posible este camino',
  lead: 'Detrás de cada línea de código hay algo más importante: las personas que hicieron posible que hoy pudiera escribirla.',
  thanks: [
    'Gracias por confiar en mí, también cuando yo todavía dudaba.',
    'Gracias por enseñarme, por corregir mis errores con paciencia y por celebrar cada pequeño avance.',
    'Gracias por acompañarme durante estos seis meses.',
    'Gracias por ayudarme a descubrir todo lo que soy capaz de hacer.',
  ],
  signature: 'Patri',
  cta: 'Feliz Navidad',
  back: 'Volver a la esfera',
}

export const finale = {
  title: 'Feliz Navidad',
  /**
   * A random wish + dedication are picked every time the finale is shown,
   * so the greeting feels personal on each visit and each share.
   */
  wishes: [
    'Que el próximo año venga cargado de nuevos proyectos, ideas que nos ilusionen y muchas cosas bonitas por construir.',
    'Que esta Navidad traiga calma, abrazos y esa alegría sencilla que no necesita motivos.',
    'Que encuentres en cada día una razón para sonreír y en cada noche un sueño que merezca la pena.',
    'Que la magia de estas fiestas te recuerde que lo mejor de la vida siempre se comparte.',
    'Que nunca te falte curiosidad, un buen café y alguien con quien celebrar los logros pequeños.',
    'Que el próximo año traiga puertas abiertas, caminos nuevos y tiempo para lo que de verdad importa.',
    'Que esta Navidad te devuelva las ganas de empezar algo que llevas tiempo soñando.',
    'Que no te falten motivos para seguir aprendiendo ni motivos para seguir sonriendo.',
    'Que la felicidad de estas fiestas te dure todo el año, con intereses compuestos.',
    'Que el próximo capítulo de tu historia sea el mejor que hayas escrito hasta ahora.',
    'Que cada línea de tu próximo año compile a la primera.',
    'Que nunca se te acaben las ganas de crear ni las personas que te animen a hacerlo.',
    'Que tengas un invierno cálido, un año brillante y un cofre lleno de recuerdos bonitos.',
    'Que este diciembre sea el comienzo de un año lleno de cosas que te apetezca contar.',
  ],
  dedications: [
    'Para ti, que estás viendo esto: gracias por formar parte de mi historia.',
    'Gracias por estar, por acompañar y por hacer el camino más bonito.',
    'Para cada persona que creyó en mí antes de que yo misma lo hiciera.',
    'Para ti, que hoy paras el mundo un segundo para mirar una esfera de nieve.',
    'Gracias por compartir la magia de esta esfera conmigo.',
    'Para quienes hacen de cada día una pequeña celebración.',
    'Gracias por los momentos simples: son los que de verdad se recuerdan.',
    'Para todos los que habéis alegrado este año un poquito más.',
  ],
  signature: 'Con cariño, Patri',
  postscript: 'P. D. Cada vez que abras el enlace, el deseo será distinto.',
  share: 'Copiar enlace',
  restart: 'Volver a empezar',
  explore: 'Seguir explorando',
  toasts: {
    copied: 'Enlace copiado: ya puedes compartirlo',
    shared: 'Gracias por compartir la magia',
    error: 'No se pudo copiar el enlace: cópialo desde la barra de direcciones',
  },
}

/** Short seasonal greetings shown at random while exploring the globe. */
export const greetings = [
  'Que la nieve traiga sueños cumplidos',
  'Un copo de nieve, un deseo bueno',
  'La mejor magia es la que se comparte',
  'Que este invierno te abrace como un jersey cálido',
  'Luces, calma y buenos momentos',
  'Que no te falte un motivo para celebrar hoy',
  'Cada copo que cae es una pequeña promesa',
  'Feliz fiesta, aquí y donde estés',
]

export const fallback = {
  title: 'Tu navegador no puede mostrar la experiencia 3D',
  body: 'Esta felicitación necesita WebGL. Puedes abrirla en otro navegador moderno (Chrome, Edge, Firefox o Safari) para verla en todo su esplendor.',
  messageLead: message.lead,
  messageThanks: message.thanks,
  greeting: 'Feliz Navidad',
  signature: 'Con cariño, Patri',
  reload: 'Reintentar',
  contextLost: 'La escena 3D se interrumpió. Recárgala para volver a la magia.',
}
