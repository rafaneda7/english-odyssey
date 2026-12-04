// Transcripción parcial del currículo visible en la sesión de desarrollo.
// El cierre de la lista permite auditar estas tres lecciones de forma aislada.
// Each activity keeps its feedback beside the language used in the scene.
export const levels = [
  { id: 'Pre-A1', region: 'The First Village', goal: 'Presentarte, reconocer objetos y hacer tu primer pedido.' },
  { id: 'A1', region: 'The Kingdom of Beginnings', goal: 'Describir a personas y preguntar por rutinas y horarios.' },
  { id: 'A2', region: 'The Valley of Conversations', goal: 'Reconstruir un trayecto pasado y organizar el siguiente.' },
  { id: 'B1', region: 'The City of Stories', goal: 'Entrevistar a un testigo y proponer soluciones a un problema.' },
  { id: 'B1+', region: 'The Highlands of Fluency', goal: 'Relacionar testimonios y negociar un acuerdo con condiciones.' },
  { id: 'B2', region: 'The Citadel of Mastery', goal: 'Interpretar grados de certeza y construir una recomendación matizada.' }
];

const example = (en, es) => ({ en, es });
const word = (en, es, example) => ({ en, es, example });
function choice(prompt, options, answer, hint, why) {
  return { kind: 'choice', prompt, options, answers: [answer], hint, why };
}
function listen(audio, prompt, options, answer, hint, why) {
  return { kind: 'listen', audio, prompt, options, answers: [answer], hint, why };
}
function write(prompt, answers, hint, why) {
  return { kind: 'write', prompt, answers, hint, why };
}
export const lessons = [
  {
    id: 'first-hello', level: 'Pre-A1', title: 'La primera palabra',
    goal: 'Saludar a Lina, decir tu nombre y reconocer el suyo.',
    tip: 'Hello y Hi sirven para saludar. Para presentarte puedes usar I’m o My name is. En una despedida oirás Bye.',
    examples: [example('Hello! I’m Lina.', '¡Hola! Soy Lina.'), example('What is your name?', '¿Cómo te llamas?')],
    words: [word('hello', 'hola', 'Hello, Lina!'), word('name', 'nombre', 'My name is Lina.'), word('good morning', 'buenos días', 'Good morning, Mira!')],
    tasks: [
      choice('Lina llega a la plaza por la mañana. Salúdala.', ['Good night!', 'Good morning!', 'Goodbye!'], 'Good morning!', 'Acaba de empezar el día.', 'Good morning es un saludo que se usa por la mañana.'),
      listen('Hello! My name is Mira.', 'Escucha y elige cómo se llama quien habla.', ['Lina', 'Mira', 'Nora'], 'Mira', 'Busca el nombre justo después de My name is.', 'My name is introduce el nombre de la persona que habla.'),
      write('Interpreta a Lina. Completa «Hello! My ___ is Lina».', ['name'], 'Significa «nombre».', 'My name is Lina significa «Me llamo Lina».'),
      choice('Lina quiere saber cómo te llamas. ¿Qué pregunta te hace?', ['What is this?', 'How many?', 'What is your name?'], 'What is your name?', 'Your name significa «tu nombre».', 'What is your name? pide el nombre de otra persona.')
    ]
  },
  {
    id: 'colours-and-numbers', level: 'Pre-A1', title: 'Los colores del puesto',
    goal: 'Reconocer cantidades del uno al cinco y distinguir objetos por su color.',
    tip: 'Cuenta one, two, three, four, five. Coloca la cantidad y el color delante del objeto. Two red apples son dos manzanas rojas.',
    examples: [example('Three blue bags.', 'Tres bolsas azules.'), example('One green apple.', 'Una manzana verde.')],
    words: [word('red', 'rojo', 'I see a red apple.'), word('blue', 'azul', 'Lina has a blue bag.'), word('two', 'dos', 'I have two apples.')],
    tasks: [
      choice('Encuentra la cesta marcada «three green apples».', ['Dos manzanas verdes', 'Tres manzanas verdes', 'Tres manzanas rojas'], 'Tres manzanas verdes', 'Three indica cantidad y green indica color.', 'Three es «tres» y green es «verde».'),
      listen('Four blue bags.', '¿Qué debes recoger del suelo?', ['Cuatro bolsas azules', 'Cinco bolsas azules', 'Cuatro bolsas rojas'], 'Cuatro bolsas azules', 'Escucha el número antes del color.', 'Four blue bags son cuatro bolsas azules.'),
      write('La mesa tiene cinco llaves. Escribe «cinco» en inglés.', ['five'], 'Empieza por f.', 'Five representa el número 5.'),
      choice('Describe dos piedras rojas para el guardia.', ['Two stones red', 'Red two stones', 'Two red stones'], 'Two red stones', 'Primero va la cantidad y después el color.', 'El orden habitual es cantidad + adjetivo + objeto.')
    ]
  },
  {
    id: 'find-the-well', level: 'Pre-A1', title: 'El camino al pozo',
    goal: 'Seguir instrucciones cortas y encontrar un lugar de la aldea.',
    tip: 'Go significa «ve». Turn left pide girar a la izquierda y turn right, a la derecha. Next to sitúa dos cosas una junto a la otra.',
    examples: [example('Go north.', 'Ve hacia el norte.'), example('The well is next to the tower.', 'El pozo está al lado de la torre.')],
    words: [word('well', 'pozo', 'Find the well.'), word('left', 'izquierda', 'Turn left.'), word('right', 'derecha', 'Turn right.')],
    tasks: [
      choice('El cartel dice «Go north». ¿Qué rumbo tomas?', ['Sur', 'Norte', 'Este'], 'Norte', 'Busca el punto cardinal que empieza por n.', 'North significa «norte».'),
      listen('Turn right at the well.', 'Al llegar al pozo, ¿hacia dónde giras?', ['A la derecha', 'A la izquierda', 'Hacia atrás'], 'A la derecha', 'Escucha la palabra que sigue a Turn.', 'Turn right indica un giro a la derecha.'),
      write('Completa «Turn ___» para indicar un giro a la izquierda.', ['left'], 'La palabra empieza por l.', 'Turn left significa «gira a la izquierda».'),
      choice('La nota dice «Find the book next to the bell». ¿Dónde está el libro?', ['Dentro del pozo', 'Debajo del puente', 'Al lado de la campana'], 'Al lado de la campana', 'Next to conecta dos lugares próximos.', 'Next to the bell significa «al lado de la campana».')
    ]
  }
];
