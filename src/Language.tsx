import { useSyncExternalStore } from 'react';

type Locale = 'en' | 'es';
const base = import.meta.env.BASE_URL;
const key = 'site.language';
function current(): Locale {
  return location.pathname === base + 'es/' ? 'es' : 'en';
}

function syncHead() {
  const lang = current();
  document.documentElement.lang = lang;
  for (const element of document.head.querySelectorAll<HTMLElement>('[data-en][data-es]')) {
    const value = element.dataset[lang]!;
    if (element instanceof HTMLTitleElement) element.text = value;
    else element.setAttribute(element instanceof HTMLLinkElement ? 'href' : 'content', value);
  }
}

function subscribe(listener: () => void) {
  window.addEventListener('popstate', listener);
  return () => window.removeEventListener('popstate', listener);
}
if (typeof window !== 'undefined') window.addEventListener('popstate', syncHead);
if (typeof document !== 'undefined' && document.documentElement.lang !== current()) syncHead();

const english = (en: string, _es: string) => en;
const spanish = (_en: string, es: string) => es;

export function useText() {
  return useSyncExternalStore(subscribe, current) === 'es' ? spanish : english;
}

function remember(lang: Locale) {
  try {
    localStorage.setItem(key, lang);
  } catch {
    /* Storage may be disabled. */
  }
}
export function Language() {
  const t = useText();
  return (
    <nav className="site-language" aria-label={t('Language', 'Idioma')}>
      {(['en', 'es'] as const).map((lang) => (
        <a
          key={lang}
          lang={lang}
          hrefLang={lang}
          href={base + (lang === 'es' ? 'es/' : '') + location.search + location.hash}
          aria-label={lang === 'es' ? 'Español' : 'English'}
          aria-current={lang === current() ? 'page' : undefined}
          onClick={(event) => {
            if (event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey)
              return;
            event.preventDefault();
            remember(lang);
            if (lang !== current()) {
              history.pushState(history.state, '', event.currentTarget.href);
              window.dispatchEvent(new PopStateEvent('popstate'));
            }
          }}
        >
          {lang.toUpperCase()}
        </a>
      ))}
    </nav>
  );
}

const words = {
  Untitled: 'Sin título',
  'Drag across the wall to make a gradient.': 'Arrastrá por el mural para crear un degradado.',

  Red: 'Rojo',
  Orange: 'Naranja',
  Amber: 'Ámbar',
  Yellow: 'Amarillo',
  Lime: 'Lima',
  Green: 'Verde',
  Emerald: 'Esmeralda',
  Teal: 'Verde azulado',
  Cyan: 'Cian',
  Sky: 'Celeste',
  Blue: 'Azul',
  Indigo: 'Índigo',
  Violet: 'Violeta',
  Purple: 'Púrpura',
  Fuchsia: 'Fucsia',
  Pink: 'Rosa',
  Rose: 'Rosado',
  Slate: 'Pizarra',
  Gray: 'Gris',
  Stone: 'Piedra',
  Black: 'Negro',
  White: 'Blanco',
  Brown: 'Marrón',
  Crimson: 'Carmesí',
  Grass: 'Pasto',
  Info: 'Información',
  Mauve: 'Malva',
  Mint: 'Menta',
  Mist: 'Neblina',
  Olive: 'Oliva',
  Plum: 'Ciruela',
  Ruby: 'Rubí',
  Sage: 'Salvia',
  Sand: 'Arena',
  Taupe: 'Topo',
  Tomato: 'Tomate',
  Apricot: 'Damasco',
  Aquamarine: 'Aguamarina',
  Avocado: 'Palta',
  Azure: 'Azul celeste',
  'Blue Grey': 'Azul grisáceo',
  Bronze: 'Bronce',
  Byzantium: 'Bizancio',
  Cerulean: 'Cerúleo',
  'Cyber Yellow': 'Amarillo neón',
  'Deep Orange': 'Naranja intenso',
  'Deep Purple': 'Púrpura intenso',
  Electric: 'Eléctrico',
  'Electric Blue': 'Azul eléctrico',
  Flamingo: 'Flamenco',
  'Hot Pink': 'Rosa intenso',
  'Laser Red': 'Rojo láser',
  Lavender: 'Lavanda',
  'Light Blue': 'Azul claro',
  'Light Green': 'Verde claro',
  Mahogany: 'Caoba',
  Mulberry: 'Mora',
  Mustard: 'Mostaza',
  Neon: 'Neón',
  'Neon Green': 'Verde neón',
  Orchid: 'Orquídea',
  Pear: 'Pera',
  'Plasma Purple': 'Púrpura plasma',
  Steel: 'Acero',
  Turmeric: 'Cúrcuma',
  Turquoise: 'Turquesa',
  white: 'blanco',

  App: 'App',
  Charts: 'Gráficos',
  Poster: 'Afiche',
  Scene: 'Escena',
  Mix: 'Mezcla',
  Gradient: 'Degradado',
  Picture: 'Imagen',
  Page: 'Página',
  Light: 'Claro',
  Dark: 'Oscuro',
  light: 'claro',
  dark: 'oscuro',
  You: 'Vos',
  'Normal vision': 'Visión normal',
  'Red-blind': 'Sin rojo',
  'Green-blind': 'Sin verde',
  'Blue-blind': 'Sin azul',
  'No color': 'Sin color',
  'In the sun': 'Al sol',
  'Protanopia. About 1 man in 100': 'Protanopía. Cerca de 1 de cada 100 varones',
  'Deuteranopia. About 1 man in 100. The milder form, about 5 in 100':
    'Deuteranopía. Cerca de 1 de cada 100 varones. En su forma leve, 5 de cada 100',
  'Tritanopia. Rare': 'Tritanopía. Poco frecuente',
  'Black and white, as on paper or e-ink': 'Blanco y negro, como en papel o tinta electrónica',
  'A phone at 1,000 nits, outdoors, 14,000 lux':
    'Un celular a 1000 nits al aire libre, con 14 000 lux',
  Open: 'Abrir',
  'Name of this set': 'Nombre de esta paleta',
  'Seen by': 'Visión',
  'Undo (Ctrl Z)': 'Deshacer (Ctrl Z)',
  Undo: 'Deshacer',
  'Redo (Ctrl Shift Z)': 'Rehacer (Ctrl Shift Z)',
  Redo: 'Rehacer',
  'Copy link': 'Copiar enlace',
  Save: 'Guardar',
  'Dark or light surround': 'Fondo oscuro o claro',
  'Not saved · Retry save': 'Sin guardar · Reintentar',
  'Color wall': 'Mural de colores',
  'Tune all': 'Ajustar todo',
  gray: 'gris',
  Tinted: 'Con tinte',
  Neutral: 'Neutro',
  'Locked. New colors leave it alone': 'Bloqueado. No cambia al generar colores',
  Lock: 'Bloquear',
  'Your color, exact': 'Tu color exacto',
  'More vivid on wide screens': 'Más intenso en pantallas de gama amplia',
  'In use': 'En uso',
  'Add a color': 'Agregá un color',
  'Check a page': 'Revisá una página',
  'Open a picture': 'Abrí una imagen',
  'New colors': 'Nuevos colores',
  Space: 'Espacio',
  How: 'Cómo',
  Opposite: 'Opuesto',
  Neighbor: 'Vecino',
  Third: 'Tríada',
  Split: 'Dividido',
  Square: 'Cuadrado',
  'Same hue': 'Mismo tono',
  Harmony: 'Armonía',
  of: 'de',
  'Color count': 'Cantidad de colores',
  'in all': 'en total',
  Chroma: 'Croma',
  Lightness: 'Luminosidad',
  Done: 'Listo',
  Generate: 'Generar',
  Analogous: 'Análogos',
  Complementary: 'Complementarios',
  'Split complement': 'Complementarios divididos',
  Triadic: 'Tríada',
  Monochromatic: 'Monocromática',
  Tetradic: 'Tétrada',
  'Neighboring hues with a gentle visual rhythm.': 'Tonos vecinos que se combinan con suavidad.',
  'Two opposing hue families with strong separation.':
    'Dos familias de tonos opuestos bien diferenciadas.',
  'A base hue plus both neighbors of its opposite.':
    'Un tono base y los dos vecinos de su opuesto.',
  'Three evenly spaced hue families with broad range.':
    'Tres familias de tonos a igual distancia, con mucha variedad.',
  'One hue expressed through lightness and chroma.': 'Un tono con distinta luminosidad y croma.',
  'Two complementary pairs, balanced around the wheel.':
    'Dos pares complementarios en el círculo cromático.',
  'Four hue anchors at equal intervals.': 'Cuatro tonos a igual distancia.',
  'Every tone at once': 'Todos los tonos a la vez',
  'Turn the hue': 'Girar el tono',
  'Hue rotation': 'Rotación del tono',
  Saturation: 'Saturación',
  Brightness: 'Brillo',
  'Back to exact': 'Volver al original',
  Hue: 'Tono',
  Name: 'Nombre',
  Color: 'Color',
  'Move up': 'Subir',
  'Move down': 'Bajar',
  Remove: 'Quitar',
  Contrast: 'Contraste',
  'Add to gradient': 'Sumar al degradado',
  pink: 'rosa',
  red: 'rojo',
  orange: 'naranja',
  amber: 'ámbar',
  yellow: 'amarillo',
  lime: 'lima',
  green: 'verde',
  teal: 'verde azulado',
  cyan: 'cian',
  blue: 'azul',
  indigo: 'índigo',
  violet: 'violeta',
  purple: 'púrpura',
  Series: 'Series',
  'to fix': 'por corregir',
  Fix: 'Corregir',
  'Manage versions': 'Administrar versiones',
  'Compare with': 'Comparar con',
  Keep: 'Guardar',
  'Keep this version': 'Guardar versión',
  Options: 'Opciones',
  Automatic: 'Automático',
  'Copy takes the clean CSS': 'Copiá el CSS limpio',
  'Everything reads': 'Se lee todo',
  'Nothing to fix': 'Todo bien',
  'Compare versions': 'Comparar versiones',
  Now: 'Ahora',
  'Hold to see before': 'Mantené para ver el antes',
  'Take back': 'Deshacer',
  'tones read as text on it': 'tonos se leen sobre este fondo',
  in: 'en modo',
  'tones work here. Pick one.': 'tonos sirven acá. Elegí uno.',
  'in the': 'en el gráfico',
  'chart.': '.',
  'tones stay easy to tell from the others.': 'tonos se distinguen del resto.',
  Paint: 'Pintura',
  'Pick any tone.': 'Elegí cualquier tono.',
  'Upper part of each tone: now. Lower part: Version':
    'Arriba ves el tono actual. Abajo, la versión',
  'Nothing could move without touching a locked color.':
    'No se pudo ajustar nada sin tocar un color bloqueado.',
  'The rest stayed exactly as it was.': 'El resto quedó igual.',
  'The wall shows only the tones this page needs. The number is how often it uses each one.':
    'El mural muestra solo los tonos que necesita esta página y cuántas veces usa cada uno.',
  'Drag across the wall for another one, or press a tone to add it at the end.':
    'Arrastrá por el mural para crear otro degradado o tocá un tono para sumarlo al final.',
  'Drag across the wall. The gradient takes the tones you cross.':
    'Arrastrá por el mural. El degradado toma los tonos que cruzás.',
  'Everything still reads outdoors.': 'Se sigue leyendo todo al aire libre.',
  'Everything reads. Without color, only words and shapes tell things apart.':
    'Se lee todo. Sin color, solo las palabras y las formas marcan la diferencia.',
  'Press a tone to see what reads on it. Press a part of the drawing below to change its color.':
    'Tocá un tono para ver qué se lee encima. Tocá una parte del dibujo de abajo para cambiarle el color.',
  'Press a tone to see what reads on it, or drag it onto anything on the right to paint with it.':
    'Tocá un tono para ver qué se lee encima o arrastralo a la derecha para pintar.',
  'Hours on repeat': 'Horas en bucle',
  Lines: 'Líneas',
  'Stacked bars': 'Barras apiladas',
  Opera: 'Ópera',
  'A poster with a wrestling mask': 'Un afiche con una máscara de lucha libre',
  'Friday, 9 pm': 'Viernes, 21 h',
  'Three falls': 'Tres caídas',
  'A living room': 'Una sala de estar',
  Paper: 'Papel',
  Rays: 'Rayos',
  Mask: 'Máscara',
  'Side panels': 'Laterales',
  Flames: 'Llamas',
  Trim: 'Ribete',
  'Eyes and mouth': 'Ojos y boca',
  Star: 'Estrella',
  Lettering: 'Letras',
  'Small print': 'Letra chica',
  Wall: 'Pared',
  Skirting: 'Zócalo',
  Floor: 'Piso',
  Rug: 'Alfombra',
  'Rug pattern': 'Estampado',
  Sofa: 'Sillón',
  'Sofa shade': 'Sombra del sillón',
  Cushions: 'Almohadones',
  'Window light': 'Luz de la ventana',
  'Low sun': 'Sol bajo',
  Frames: 'Marcos',
  'Picture shape': 'Figura del cuadro',
  Lampshade: 'Pantalla de la lámpara',
  Plant: 'Planta',
  Pot: 'Maceta',
  Legs: 'Patas',
  'Mix colors. Use arrows to move, Enter to add.':
    'Mezclá colores. Movete con las flechas y agregá con Enter.',
  As: 'Como',
  'Two colors': 'Dos colores',
  'Press the table to add that color to the wall': 'Tocá la tabla para sumar ese color al mural',
  'Press it to keep a color': 'Tocá para guardar un color',
  'Drag across the wall to give it a flavor': 'Arrastrá por el mural para darle color',
  'Gradient type': 'Tipo de degradado',
  Linear: 'Lineal',
  Radial: 'Radial',
  Conic: 'Cónico',
  at: 'a',
  Angle: 'Ángulo',
  through: 'en',
  Interpolation: 'Interpolación',
  Reverse: 'Invertir',
  'Space evenly': 'Distribuir',
  Clear: 'Limpiar',
  'Add stop': 'Sumar punto',
  'Use palette': 'Usar paleta',
  'Stop color': 'Color del punto',
  Position: 'Posición',
  'Stop position': 'Posición del punto',
  'Stop position in percent': 'Posición del punto en porcentaje',
  'Remove stop': 'Quitar punto',
  'Sample a pixel with arrows and Enter': 'Elegí un píxel con las flechas y Enter',
  'Colors of your wall': 'Colores de tu mural',
  'Pixels across': 'Píxeles de ancho',
  'As it is': 'Original',
  'Painted with the wall': 'Con el mural',
  Dotted: 'Punteado',
  Flat: 'Plano',
  Colors: 'Colores',
  'Start again with these': 'Volver a empezar con estos',
  'Picture file': 'Archivo de imagen',
  'Choose image': 'Elegí una imagen',
  'Paste the CSS of a page. You get back the few colors it really needs.':
    'Pegá el CSS de una página para ver qué colores necesita.',
  'Page CSS': 'CSS de la página',
  'Check it': 'Revisar',
  'Try an example': 'Probá un ejemplo',
  'From a screenshot': 'Desde una captura',
  Screenshot: 'Captura de pantalla',
  'From a page that is open': 'Desde una página abierta',
  'Open the page and press F12, then Console.': 'Abrí la página, apretá F12 y elegí Consola.',
  'Copy this reader': 'Copiá este lector',
  'and paste it there. Nothing leaves your computer.': 'y pegalo ahí. Todo queda en tu compu.',
  'Come back and paste what it copied here.': 'Volvé y pegá acá lo que copió.',
  'colors in use.': 'colores en uso.',
  'do the same work.': 'alcanzan para lo mismo.',
  'Its own colors': 'Sus colores',
  'My wall': 'Mi mural',
  'Another page': 'Otra página',
  'Every text reads': 'Se lee todo',
  'What becomes what': 'Qué cambia por qué',
  'All tones': 'Todos los tonos',
  Interface: 'Interfaz',
  Pixels: 'Píxeles',
  Tones: 'Tonos',
  'Chart colors': 'Colores del gráfico',
  'Interface colors': 'Colores de la interfaz',
  Palette: 'Paleta',
  'Clean CSS': 'CSS limpio',
  'Old to new': 'Antes y después',
  'HEX fallback': 'Alternativa HEX',
  'GPL for Aseprite': 'GPL para Aseprite',
  'HEX list': 'Lista HEX',
  'HTML theme': 'Tema del HTML',
  'Color format': 'Formato de color',
  'See all': 'Ver todo',
  'Download file': 'Descargar',
  Copy: 'Copiar',
  Close: 'Cerrar',
  Versions: 'Versiones',
  'Choose Keep this version in App, Charts, Poster or Scene to save a comparison.':
    'Elegí Guardar versión en App, Gráficos, Afiche o Escena para guardar una comparación.',
  changed: 'cambios',
  'Version name': 'Nombre de la versión',
  Compare: 'Comparar',
  Restore: 'Restaurar',
  Repair: 'Corregir',
  Foreground: 'Primer plano',
  Background: 'Fondo',
  Swap: 'Invertir',
  Mixer: 'Mezclador',
  Start: 'Inicio',
  End: 'Final',
  'Mix in': 'Mezclar en',
  Amount: 'Cantidad',
  'Mix amount': 'Proporción de la mezcla',
  'Add to wall': 'Sumar al mural',
  'Use as': 'Usar como',
  foreground: 'primer plano',
  background: 'fondo',
  start: 'inicio',
  end: 'final',
  Pass: 'Pasa',
  Fail: 'Falla',
  'Large text only': 'Solo texto grande',
  'Large AA': 'Grande AA',
  'Large AAA': 'Grande AAA',
  'Repair to': 'Ajustar a',
  'Palette pairs': 'Pares de la paleta',
  'Matrix contrast target': 'Contraste objetivo de la matriz',
  'Large text · 3:1': 'Texto grande · 3:1',
  'Choose from the wall': 'Elegí del mural',
  'Import a file': 'Importar archivo',
  'Download backup': 'Descargar respaldo',
  'Palette file': 'Archivo de paleta',
  'Saved here': 'Guardadas acá',
  'Find one': 'Buscar',
  Favorites: 'Favoritas',
  'Export library': 'Exportar biblioteca',
  'Saved palette name': 'Nombre de la paleta guardada',
  'Starting points': 'Para empezar',
  'Known scales': 'Escalas conocidas',
  Custom: 'Personalizado',
  'Build scales': 'Crear escalas',
  'Paste colors or JSON': 'Pegá colores o JSON',
  'Import colors': 'Importar colores',
  Scale: 'Escala',
  Preset: 'Ajuste',
  'Scale color format': 'Formato de la escala',
  'Import custom scale': 'Importar escala propia',
  'Remove preset': 'Eliminar ajuste',
  'Reset all': 'Restablecer todo',
  'Scale layout': 'Distribución de la escala',
  Rows: 'Filas',
  Columns: 'Columnas',
  Compact: 'Compacta',
  Reset: 'Restablecer',
  Grid: 'Grilla',
  Preview: 'Vista previa',
  'Edit as palette': 'Editar como paleta',
  Add: 'Agregar',
  'Test in Contrast': 'Probar en Contraste',
  'Scale export': 'Exportar escala',
  'Copy scales': 'Copiar escalas',
  'Sunday morning': 'Domingo a la mañana',
  'Electric dreams': 'Sueños eléctricos',
  'Out of office': 'Fuera de la oficina',
  'Soft signal': 'Señal suave',
  'After the rain': 'Después de la lluvia',
  'Print club': 'Club de grabado',
  'Warm welcome': 'Bienvenida cálida',
  'Deep end': 'Aguas profundas',
  paint: 'pigmento',
  Stop: 'Punto',
  Roles: 'Funciones',
  Code: 'Código',
  Reader: 'Lector',
  Scales: 'Escalas',
  Link: 'Enlace',
  Layout: 'Diseño',
  Type: 'Letra',
  sans: 'sin serif',
  serif: 'con serif',
  mono: 'monoespaciada',
  Spacing: 'Espaciado',
  comfortable: 'amplio',
  compact: 'compacto',
  'Colors back to automatic': 'Restablecer colores automáticos',
  Corners: 'Esquinas',
  'Text size': 'Tamaño de letra',
  Width: 'Ancho',
  Fit: 'Ajustar',
  'Theme colors': 'Colores del tema',
  Inspect: 'Inspeccionar',
  'Custom code': 'Código propio',
  'Cat sitter': 'Cuidado de Miso',
  Components: 'Componentes',
  Editorial: 'Editorial',
  'Your HTML and CSS': 'Tu HTML y CSS',
  Surface: 'Superficie',
  Text: 'Texto',
  'Muted text': 'Texto tenue',
  Border: 'Borde',
  Primary: 'Principal',
  'On primary': 'Sobre el principal',
  Secondary: 'Secundario',
  'On secondary': 'Sobre el secundario',
  Accent: 'Acento',
  'On accent': 'Sobre el acento',
  Success: 'Éxito',
  Warning: 'Aviso',
  Danger: 'Peligro',
  'Body text': 'Cuerpo de texto',
  'Text on surface': 'Texto sobre la superficie',
  'Muted on surface': 'Texto tenue sobre la superficie',
  'Error on surface': 'Error sobre la superficie',
  'Primary text': 'Texto principal',
  'Primary button': 'Botón principal',
  'Secondary button': 'Botón secundario',
  'Accent label': 'Etiqueta destacada',
  'Input border': 'Borde del campo',
  'Success text': 'Texto de éxito',
  'Warning text': 'Texto de aviso',
  'Error text': 'Texto de error',
  Edit: 'Editar',
  Repairs: 'Arreglos',
  'The last shop that still mends umbrellas': 'El último taller que todavía arregla paraguas',
  'By Inés Vidal, 6 min': 'Por Inés Vidal, 6 min',
  'The bench is older than the street lights. On dry weeks nobody comes in, so Marta sharpens scissors for the florist next door.':
    'El banco de trabajo es más viejo que los faroles de la calle. Cuando no llueve no entra nadie y Marta afila tijeras para la florería de al lado.',
  '“It only ever needs one good rib.”': '«Con una buena varilla alcanza».',
  'Then it rains, and the queue goes around the corner.':
    'Después llueve y la fila da la vuelta a la esquina.',
  'Photo story': 'Fotorreportaje',
  'Read the rest': 'Seguir leyendo',
  'Feeding Miso': 'Comidas de Miso',
  'Very hungry': 'Con hambre',
  'Day 3 with the sitter': 'Día 3 con la cuidadora',
  'Tuna, warm': 'Atún tibio',
  'Dry food': 'Balanceado',
  'One treat': 'Un premio',
  'The water bowl is almost empty': 'Casi no queda agua en el plato',
  'Note for the family': 'Nota para la familia',
  'Asleep in the sink again': 'Otra vez duerme en la pileta',
  'The pill is still on the plate': 'La pastilla sigue en el plato',
  'Litter changed at 9:15': 'Cambié las piedritas a las 9:15',
  'Serve lunch': 'Servir almuerzo',
  'Call the vet': 'Llamar al veterinario',
  'THE EVERYDAY SYSTEM / 01': 'EL SISTEMA DE TODOS LOS DÍAS / 01',
  'Small details.': 'Pequeños detalles.',
  'A complete language.': 'Un lenguaje completo.',
  'Put every token to work. Type, click, focus, and try the states.':
    'Probá cada variable. Escribí, hacé clic y recorré los campos para ver los estados.',
  'ACTION & EMPHASIS': 'ACCIÓN Y ÉNFASIS',
  'A clear next step.': 'Un próximo paso claro.',
  Choose: 'Elegí el plan',
  monthly: 'mensual',
  annual: 'anual',
  'Compare plans': 'Comparar planes',
  'See details': 'Ver detalles',
  Unavailable: 'No disponible',
  '/ month': '/ mes',
  'Save 20%': 'Ahorrá un 20 %',
  'Billed monthly': 'Pago mensual',
  'A sample plan. Try the controls to compare the states.':
    'Un plan de ejemplo. Probá los controles y compará los estados.',
  'INPUT & FEEDBACK': 'CAMPOS Y RESPUESTAS',
  'Make yourself at home.': 'Sentite como en casa.',
  'Email address': 'Correo electrónico',
  'you@example.com': 'vos@example.com',
  'Enter a valid email address.': 'Ingresá un correo válido.',
  'Keep me in the loop': 'Quiero recibir novedades',
  'You are on the list': 'Ya estás en la lista',
  'Join the list': 'Sumarme a la lista',
  'Changes saved': 'Cambios guardados',
  'Your latest direction is ready.': 'Tu última propuesta está lista.',
  'Take another look': 'Revisá otra vez',
  'This combination needs attention.': 'Revisá esta combinación.',
  'Something needs fixing': 'Hay algo por corregir',
  'A clear message, with a way forward.': 'Un mensaje claro que te dice cómo seguir.',
  'TYPE IN CONTEXT': 'TIPOGRAFÍA EN CONTEXTO',
  'Good ideas deserve': 'Las buenas ideas merecen',
  'a little breathing room.': 'un poco de aire.',
  'Custom playground code': 'Código propio de la vista previa',
  'Code language': 'Lenguaje del código',
  'Pause live preview': 'Pausar vista previa',
  'Resume live preview': 'Reanudar vista previa',
  Run: 'Ejecutar',
  'Reset custom code to starter': 'Volver al código inicial',
  'Close code editor': 'Cerrar editor',
  Live: 'En vivo',
  Paused: 'En pausa',
  lines: 'líneas',
  Use: 'Usá',
  'and your other theme tokens. Tab inserts spaces; Escape leaves the editor.':
    'y las demás variables del tema. Tab inserta espacios y Escape sale del editor.',
  unsupported: 'sin compatibilidad.',
  'element or attribute is': 'El elemento o atributo queda',
  'elements or attributes are': 'Los elementos o atributos quedan',
  'omitted from the preview. Scripts, navigation and remote assets are disabled. Your source stays intact.':
    'fuera de la vista previa. Los scripts, la navegación y los recursos externos están desactivados. Tu código queda intacto.',
  'Restore workspace': 'Restaurar espacio de trabajo',
  'Restore a workspace': 'Restaurá un espacio de trabajo',
  'Bring back a full backup: palette, gradient, scales, playground, settings, and library.':
    'Recuperá la paleta, el degradado, las escalas, las pruebas, los ajustes y la biblioteca.',
  'Workspace backup file': 'Archivo de respaldo del espacio de trabajo',
  'Reading backup…': 'Leyendo respaldo…',
  'Choose backup file': 'Elegí un respaldo',
  'saved palettes ·': 'paletas guardadas ·',
  'gradient stops ·': 'puntos de degradado ·',
  'custom scale presets': 'ajustes de escala propios',
  'Restoring replaces your current workspace and library. You can undo the restore while this tab stays open. To add palettes to your library, use Import colors.':
    'Vas a reemplazar el espacio de trabajo y la biblioteca. Podés deshacerlo mientras esta pestaña siga abierta. Para sumar paletas a la biblioteca, usá Importar colores.',
  Cancel: 'Cancelar',
  'Restore this workspace': 'Restaurar este espacio',
  'Close dialog': 'Cerrar diálogo',
  'Choose a palette file under 250 KB.': 'Elegí un archivo de paleta de menos de 250 KB.',
  'Write HEX, RGB, HSL, OKLab or OKLCH': 'Escribí un color en HEX, RGB, HSL, OKLab u OKLCH',
  'The original only exists on wide screens': 'El original solo se ve en pantallas de gama amplia',
  'Paste some colors first': 'Primero pegá algunos colores',
  'The picture could not be opened.': 'No se pudo abrir la imagen.',
  'Each palette needs a name and a colors array.':
    'Cada paleta necesita un nombre y una lista de colores.',
  'File download is unavailable': 'No se puede descargar el archivo',
  'Shared palette opened. Your library is unchanged.':
    'Abriste la paleta compartida. Tu biblioteca sigue igual.',
  'This palette link is invalid. Your current work was kept.':
    'El enlace a la paleta no es válido. Tu trabajo sigue intacto.',
  'No colors in that text': 'No hay colores en ese texto',
  'Paste some CSS first': 'Primero pegá el CSS',
  'That page only has grays': 'Esa página solo tiene grises',
  'Choose a preset file smaller than 250 KB.': 'Elegí un archivo de ajustes de menos de 250 KB.',
  'Two files. In Figma, import each one as a mode':
    'Son dos archivos. En Figma, importá cada uno como un modo',
  'Two pictures, at 1x and at 8x': 'Dos imágenes, en 1× y 8×',
  'Workspace restored. Undo is available if you want to return to your previous work.':
    'Restauraste el espacio de trabajo. Usá Deshacer para volver al anterior.',
  'Your library has 200 palettes. Export it and remove a palette to make room.':
    'Tenés 200 paletas. Exportá la biblioteca y borrá una paleta para hacer lugar.',
  'Unable to import custom preset JSON.': 'No se pudo importar el JSON de ajustes.',
  '12 colors is the limit': 'El máximo es de 12 colores',
  '8 stops is the limit': 'El máximo es de 8 puntos',
  'Could not read this page. Check the pasted text.':
    'No se pudo leer la página. Revisá el texto que pegaste.',
  'Import 1–200 palettes at a time.': 'Importá entre 1 y 200 paletas por vez.',
  'The selected file is not valid JSON.': 'El archivo no contiene JSON válido.',
  'This JSON is not valid. Check brackets, commas, and quotes.':
    'El JSON no es válido. Revisá los corchetes, las comas y las comillas.',
  'Image processing is unavailable in this browser.': 'Este navegador no puede procesar imágenes.',
  'A color is invalid. Use HEX, RGB, HSL, OKLab, or OKLCH.':
    'Hay un color inválido. Usá HEX, RGB, HSL, OKLab u OKLCH.',
  '12 versions is the limit': 'El máximo es de 12 versiones',
  'Choose a PNG, JPEG, WebP, or AVIF image.': 'Elegí una imagen PNG, JPEG, WebP o AVIF.',
  'This image could not be opened. Try another file.':
    'No se pudo abrir la imagen. Probá con otro archivo.',
  'Choose a Color Studio workspace backup (version 1 or 2).':
    'Elegí un respaldo de Color Studio (versión 1 o 2).',
  'Choose a workspace backup smaller than 2 MB.': 'Elegí un respaldo de menos de 2 MB.',
  'Each preset needs id or name, description, and at least one family.':
    'Cada ajuste necesita id o nombre, descripción y al menos una familia.',
  'No presets were found in the provided JSON file.': 'El JSON no tiene ajustes.',
  'Preset import must be an object or an array.': 'Importá los ajustes como un objeto o una lista.',
  'Preset payload must be an object.': 'El ajuste tiene que ser un objeto.',
  'Some text is not a color. Use a color list, CSS variables, or palette JSON.':
    'Hay texto que no corresponde a un color. Usá una lista de colores, variables CSS o una paleta en JSON.',
  'This backup is not valid JSON.': 'El respaldo no contiene JSON válido.',
  'This palette file is too large. Use a file under 250 KB.':
    'El archivo es demasiado grande. Usá uno de menos de 250 KB.',
  'Use a palette with 2–12 colors.': 'Usá una paleta de 2 a 12 colores.',
  'Paste some colors or choose a palette file.': 'Pegá colores o elegí un archivo de paleta.',
  'Choose an image smaller than 20 MB.': 'Elegí una imagen de menos de 20 MB.',
  'A palette needs at least two colors.': 'Una paleta necesita al menos dos colores.',
  'Local saving is unavailable. Your work is still open; export a copy before closing.':
    'No se puede guardar en este dispositivo. Tu trabajo sigue abierto. Exportá una copia antes de cerrar.',
  'Some saved data could not be read. Valid data was kept and missing values restored.':
    'No se pudieron leer algunos datos guardados. Se conservaron los válidos y se restauraron los que faltaban.',
  'This import would exceed the 200-palette limit. Export your library and make room first.':
    'Superarías el máximo de 200 paletas. Exportá la biblioteca y hacé lugar primero.',
  'This backup has missing or invalid values. Your current workspace has not changed.':
    'El respaldo tiene datos incompletos o inválidos. Tu espacio sigue igual.',
  'This backup has an invalid scale preset. Your current workspace has not changed.':
    'El respaldo tiene un ajuste de escala inválido. Tu espacio sigue igual.',
  'Somebody will mix that one up': 'Es fácil confundir ese color con otro',
  'That one is hard to read here': 'Ese tono cuesta leerlo acá',
  'Clipboard is unavailable. Select the visible value and copy it manually.':
    'El portapapeles no está disponible. Seleccioná el valor y copialo a mano.',
  'Unable to read this backup.': 'No se pudo leer el respaldo.',
} as const;
type Phrase = keyof typeof words;
const identity = (s: string) => s;
function dynamic(s: string): string {
  if (Object.hasOwn(words, s)) return words[s as Phrase];
  if (/^[a-z]+(-\d+){1,2}$/.test(s))
    return s.replace(/^[a-z]+/, (name) =>
      Object.hasOwn(words, name) ? words[name as Phrase] : name,
    );
  const wide = '. The original only exists on wide screens';
  if (s.endsWith(wide))
    return (
      dynamic(s.slice(0, -wide.length)) + '. ' + words['The original only exists on wide screens']
    );
  if (s.endsWith(' copied')) return 'Copiaste ' + dynamic(s.slice(0, -7));
  return s
    .replace(/^(.+) saved on this device$/, 'Guardaste $1 en este dispositivo')
    .replace(/^Removed “(.+)”\.$/, 'Borraste «$1».')
    .replace(/^Removed custom preset “(.+)”\.$/, 'Borraste el ajuste «$1».')
    .replace(/^Imported (\d+) palette(s?)\.$/, 'Importaste $1 paleta$2.')
    .replace(/^Imported (\d+) custom preset(s?)\.$/, 'Importaste $1 ajuste$2 personalizado$2.')
    .replace(/^(\S+) added$/, 'Agregaste $1')
    .replace(/^(\d+) colors added$/, 'Agregaste $1 colores')
    .replace(/^(.+) is on it$/, 'Aplicaste $1')
    .replace(/^(\d+) colors read$/, 'Se leyeron $1 colores')
    .replace(/^(.+) removed\. Ctrl Z brings it back$/, 'Quitaste $1. Volvé atrás con Ctrl Z')
    .replace(/^Pixel /, 'Píxel ')
    .replace(
      /^Version (\d+) kept. Change something and press (\d+) to compare$/,
      'Guardaste la versión $1. Hacé un cambio y tocá $2 para comparar',
    )
    .replace(/^Invalid family at index (\d+)\.$/, 'La familia $1 no es válida.')
    .replace(
      /^Family (\d+) has an invalid color stop\.$/,
      'La familia $1 tiene un punto de color inválido.',
    )
    .replace(
      /^Family (\d+) needs 2–24 unique steps\.$/,
      'La familia $1 necesita entre 2 y 24 pasos distintos.',
    )
    .replace(
      /^Family (\d+) is missing required fields\.$/,
      'Faltan campos obligatorios en la familia $1.',
    )
    .replace(
      /^Preset id "(.+)" collides with an existing built-in preset\.$/,
      'El identificador «$1» ya se usa en un ajuste de fábrica.',
    )
    .replace(
      /^Preset id "(.+)" appears more than once in the imported file\.$/,
      'El identificador «$1» está repetido en el archivo.',
    )
    .replace(
      /^Preset family "(.+)" must provide either baseHue or explicit steps\.$/,
      'La familia «$1» necesita baseHue o pasos explícitos.',
    )
    .replace(/^Invalid HEX color: /, 'Color HEX inválido · ');
}
export function useWords() {
  const t = useText();
  return {
    word: (key: Phrase) => t(key, words[key]),
    term: t === spanish ? dynamic : identity,
    es: t === spanish,
  };
}

// Only built-in template labels are localized. Preserve form values, user HTML and token names.
export function englishTemplate(root: Element) {
  if (current() !== 'es') return;
  const labels = new Map<string, string>(Object.entries(words).map(([en, es]) => [es, en]));
  const restore = (s: string) => labels.get(s) ?? s;
  for (const el of [root, ...root.querySelectorAll('*')]) {
    for (const node of el.childNodes)
      if (node.nodeType === Node.TEXT_NODE && node.nodeValue)
        node.nodeValue = node.nodeValue.replace(/\S.*\S|\S/u, restore);
    for (const key of ['aria-label', 'placeholder']) {
      const value = el.getAttribute(key);
      if (value) el.setAttribute(key, value.split(', ').map(restore).join(', '));
    }
  }
}
