// Textos y fotos de las secciones fijas de la web, según lo enviado por KENAMSA.
const solution = (file) => `/images/soluciones/${file}.jpg`

// "icon" se usa mientras no haya una fotografía propia del proceso.
export const SERVICES = [
  {
    title: 'Servicio de procesamiento de corte y plegado de planchas',
    text: 'Corte recto y plegado de planchas metálicas para perfiles, canales, soportes y piezas dobladas. Trabajamos con tu material o con el que suministramos.',
    image: '/images/servicios/corte-plegado.jpg', action: 'Consultar servicio',
  },
  {
    title: 'Corte láser',
    text: 'Placas, soportes, componentes y piezas con geometrías especiales, por volumen.',
    image: '/images/servicios/corte-laser.jpg', action: 'Consultar servicio',
  },
  {
    title: 'Soldadura MIG, TIG y láser',
    text: 'Unión y fabricación de piezas, conjuntos soldados y componentes industriales.',
    image: '/images/servicios/soldadura.jpg', action: 'Consultar servicio',
  },
  {
    title: 'Pintura electrostática',
    text: 'Acabado y protección superficial de piezas y estructuras, con procesamiento por lotes.',
    image: '/images/servicios/pintura-electrostatica.jpg', action: 'Consultar servicio',
  },
  {
    title: 'Diseño y fabricación según plano o requerimiento',
    text: 'Piezas personalizadas a partir de planos, muestras, fotos o especificaciones, con fabricación por volumen.',
    image: '/images/servicios/diseno-fabricacion.jpg', action: 'Solicitar fabricación',
  },
]

// "contain" muestra completa la foto de producto con fondo blanco.
export const SOLUTIONS = [
  ['Equipamiento industrial', [
    { title: 'Gabinetes para herramientas', text: 'Almacenamiento de herramientas y equipos de mantenimiento.', image: solution('gabinetes-herramientas') },
    { title: 'Estaciones de trabajo', text: 'Mesas técnicas y estaciones para operaciones industriales.', image: solution('estaciones-trabajo'), contain: true },
    { title: 'Guardas de maquinaria', text: 'Cerramientos y protecciones metálicas para equipos.', image: solution('guardas-maquinaria') },
    { title: 'Plataformas móviles', text: 'Equipos de traslado y manipulación de materiales.', image: solution('plataformas-moviles'), contain: true },
  ]],
  ['Infraestructura y seguridad industrial', [
    { title: 'Escaleras y pasarelas', text: 'Estructuras de acceso para instalaciones industriales.', image: solution('escaleras-pasarelas') },
    { title: 'Contenedores metálicos', text: 'Recipientes para almacenamiento y gestión de materiales.', image: solution('contenedores-metalicos') },
    { title: 'Casetas y cerramientos', text: 'Estructuras de protección para instalaciones y equipos.', image: solution('casetas-cerramientos') },
  ]],
  ['Logística y almacenamiento', [
    { title: 'Jaulas metálicas industriales', text: 'Sistemas para almacenamiento y transporte de productos.', image: solution('jaulas-metalicas') },
    { title: 'Bandejas y contenedores', text: 'Soluciones para organizar y transportar componentes.', image: solution('bandejas-contenedores'), contain: true },
    { title: 'Carros de picking', text: 'Equipos para preparación y movimiento de pedidos.', image: solution('carros-picking'), contain: true },
  ]],
  ['Equipamiento comercial y mobiliario', [
    { title: 'Exhibidores personalizados', text: 'Displays metálicos para exhibición comercial.', image: solution('exhibidores'), contain: true },
    { title: 'Mostradores metálicos', text: 'Mostradores para comercios y puntos de atención.', image: solution('mostradores-metalicos') },
    { title: 'Mobiliario gastronómico', text: 'Mesas de trabajo, estanterías, campanas extractoras y equipamiento para restaurantes, comedores y cocinas industriales.', image: solution('mobiliario-gastronomico') },
    { title: 'Elementos arquitectónicos', text: 'Paneles decorativos, revestimientos y componentes metálicos.', image: solution('elementos-arquitectonicos') },
  ]],
  ['Componentes y desarrollos especiales', [
    { title: 'Envolventes metálicas', text: 'Carcasas y gabinetes para alojar equipos eléctricos y electrónicos.', image: solution('envolventes'), contain: true },
    { title: 'Carcasas para equipos', text: 'Cubiertas y componentes personalizados para maquinaria.', image: solution('carcasas-equipos') },
    { title: 'Componentes de montaje en serie', text: 'Bases, soportes, placas, escuadras y piezas de fijación en cantidades industriales, según planos y medidas.', image: solution('componentes-montaje'), contain: true },
    { title: 'Piezas especiales bajo plano', text: 'Piezas desarrolladas según planos, muestras o diseños.', image: '/images/productos/piezas-especiales-1.jpg' },
  ]],
]

// Nuestra forma de trabajar: textos de la maqueta enviada por KENAMSA.
export const STEPS = [
  { number: '01', title: 'Escuchamos', text: 'Conocemos a detalle tu necesidad y requerimiento.', image: 'escuchamos-planos', icon: 'chat' },
  { number: '02', title: 'Evaluamos', text: 'Revisamos planos, medidas, materiales y posibilidades de fabricación.', image: 'evaluamos-planos', icon: 'ruler' },
  { number: '03', title: 'Proponemos', text: 'Te asesoramos y definimos la mejor alternativa técnica y comercial.', image: 'proponemos-diseno', icon: 'bulb' },
  { number: '04', title: 'Ejecutamos', text: 'Fabricamos, procesamos o coordinamos el suministro según lo acordado.', image: 'ejecutamos-soldadura', icon: 'gear' },
]

export const VALUES = [
  ['Mentalidad resolutiva', 'Buscamos alternativas ante cada desafío.', 'resolve'],
  ['Soluciones integrales', 'Fabricación, comercialización y suministro en un solo contacto.', 'layers'],
  ['Atención personalizada', 'Escuchamos y comprendemos cada requerimiento.', 'people'],
  ['Flexibilidad y adaptación', 'Atendemos pedidos convencionales y especiales.', 'split'],
  ['Transparencia comercial', 'Comunicamos con claridad lo que podemos hacer.', 'handshake'],
  ['Compromiso y cumplimiento', 'Trabajamos con responsabilidad para cumplir lo acordado.', 'shield'],
]

// Contenido adicional de algunas páginas de categoría.
export const CATEGORY_EXTRAS = {
  'equipamiento-industrial-y-almacenamiento': {
    highlights: ['Fabricación a medida', 'Estructura resistente', 'Optimización de espacios', 'Uso industrial'],
  },
  'productos-especiales-y-soluciones-a-medida': {
    gallery: ['/images/productos/piezas-especiales-1.jpg', '/images/productos/piezas-especiales-2.jpg'],
    galleryAlt: 'Piezas metálicas especiales',
    title: 'Piezas metálicas por volumen',
    text: 'Fabricamos piezas y componentes personalizados para empresas, fabricantes y contratistas, a partir de planos, muestras o especificaciones técnicas.',
    processes: ['Corte láser', 'Corte con guillotina', 'Plegado de planchas', 'Soldadura MIG', 'Soldadura TIG', 'Soldadura láser', 'Pintura electrostática', 'Fabricación y ensamblaje'],
    note: 'Atendemos pedidos al por mayor y por lotes. La cantidad mínima se evalúa según el tipo de pieza, el material, la complejidad y el proceso.',
    compact: true,
  },
}
