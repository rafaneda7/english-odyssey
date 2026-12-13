// The rescued fragment is kept byte-for-byte. Its word order is part of the save format.
import { levels, lessons as firstLessons } from './curriculum-pre-a1.mjs';
export { levels };

const example = (en, es) => ({ en, es });
const word = (en, es, example, variants = {}) => ({ en, es, example, ...variants });
const choice = (prompt, options, answer, hint, why) =>
  ({ kind: 'choice', prompt, options, answers: [answer], hint, why });
const listen = (audio, prompt, options, answer, hint, why) =>
  ({ kind: 'listen', audio, prompt, options, answers: [answer], hint, why });
const write = (prompt, answers, hint, why) => ({ kind: 'write', prompt, answers, hint, why });

export const lessons = [
  ...firstLessons,
  {
    id: 'market-please', level: 'Pre-A1', title: 'Un pedido para Milo',
    goal: 'Pedir una cantidad concreta en el mercado y dar las gracias.',
    tip: 'Para pedir algo que tienes delante, di la cantidad, el color y el objeto. Añade please, «por favor». Una manzana es one apple. Dos son two apples. Después de recibirlas, puedes decir Thank you.',
    examples: [
      example('Two red apples, please.', 'Dos manzanas rojas, por favor.'),
      example('Thank you, Milo!', '¡Gracias, Milo!')
    ],
    words: [
      word('apple', 'manzana', 'One apple, please.'),
      word('please', 'por favor', 'Two red apples, please.'),
      word('thank you', 'gracias', 'Thank you for the apples.')
    ],
    tasks: [
      choice('Milo necesita saber cuántas manzanas rojas quieres. ¿Qué pide exactamente dos con cortesía?',
        ['Two red apples, please.', 'One red apple, please.', 'Two blue bags, please.'], 'Two red apples, please.',
        'Indica cuántas son, su color y el nombre del objeto.', 'Two es «dos». Red indica el color. Apples está en plural y please hace el pedido cortés.'),
      listen('One green apple, please.', '¿Qué pondrías en la cesta del cliente?',
        ['Dos manzanas verdes', 'Una manzana roja', 'Una manzana verde'], 'Una manzana verde',
        'Escucha la cantidad y el color por separado.', 'One green apple pide una sola manzana verde.'),
      write('Ordena exactamente estas cuatro palabras para hacer el pedido de la misión. «please / apples / two / red».',
        ['Two red apples, please.'], 'Empieza por two y termina con please.',
        'Two red apples, please coloca primero la cantidad, luego el color y el objeto, y cierra con la fórmula de cortesía.'),
      choice('Milo te entrega la bolsa. ¿Qué dices para agradecerle el gesto?',
        ['How many?', 'Thank you!', 'Good morning!'], 'Thank you!',
        'El pedido ya ha terminado.', 'Thank you expresa agradecimiento por lo que acabas de recibir.')
    ]
  },
  {
    id: 'kingdom-neighbours', level: 'A1', title: 'La nueva vecina',
    goal: 'Presentar a otra persona, decir a qué se dedica y reconocer de quién se habla.',
    tip: 'Usa I am, you are y he/she is para presentar personas. Después de be, los oficios en singular suelen llevar a o an. Mira es cartógrafa se dice Mira is a mapmaker. Para preguntar, invierte el orden: Is she a mapmaker?',
    examples: [
      example('She is a mapmaker.', 'Ella es cartógrafa.'),
      example('Are you a guide?', '¿Eres guía?')
    ],
    words: [
      word('guide', 'guía', 'I am a guide.'),
      word('neighbour', 'vecino o vecina', 'My neighbour draws maps.', { us: 'neighbor', gb: 'neighbour' }),
      word('mapmaker', 'cartógrafo o cartógrafa', 'The mapmaker lives here.')
    ],
    tasks: [
      choice('Lina va a presentar a Mira, la cartógrafa. Elige una oración completa.',
        ['She are a mapmaker.', 'She is a mapmaker.', 'She am mapmaker.'], 'She is a mapmaker.',
        'Con she, be cambia a is.', 'She is concuerda en tercera persona. El oficio singular lleva a.'),
      listen('I am a guide. My sister is a mapmaker.', '¿Quién dibuja mapas?',
        ['La hermana de quien habla', 'La persona que habla', 'El hermano de quien habla'], 'La hermana de quien habla',
        'Distingue I de my sister.', 'La primera persona es guía. Su hermana se presenta como mapmaker.'),
      write('Varios guías llegan juntos. Completa con una forma de be. «They ___ guides».',
        ['are'], 'They se combina con la misma forma que we.', 'They are guides está en plural y guides no lleva a.'),
      choice('En la puerta lees «I am a guide». Quieres comprobarlo directamente. ¿Qué le preguntas a esa persona?',
        ['Is she a guide?', 'Are they guides?', 'Are you a guide?'], 'Are you a guide?',
        'Hablas con la persona que está delante de ti.', 'You se dirige al interlocutor y are va delante del sujeto en la pregunta.')
    ]
  },
  {
    id: 'kingdom-timetable', level: 'A1', title: 'El horario del mercado',
    goal: 'Consultar horarios y distinguir la frecuencia de una rutina.',
    tip: 'Para horarios repetidos usamos el presente simple. Con he, she o it, un verbo como start añade -s. Para preguntar usa does + sujeto + verbo sin -s. At introduce una hora y every day significa «cada día».',
    examples: [
      example('The market starts at nine.', 'El mercado empieza a las nueve.'),
      example('We sail every day.', 'Zarpamos todos los días.')
    ],
    words: [
      word('market', 'mercado', 'The market opens at nine.'),
      word('every day', 'cada día', 'We sail every day.'),
      word('harbour', 'puerto', 'Meet me at the harbour.', { us: 'harbor', gb: 'harbour' })
    ],
    tasks: [
      choice('El cartel de los barqueros dice «We sail every day». ¿Con qué frecuencia salen?',
        ['Una vez al mes', 'Solo los domingos', 'Cada día'], 'Cada día',
        'Every señala que la acción se repite.', 'Every day incluye cada día, no solo los días de mercado.'),
      listen('The market opens at nine. The boat leaves at ten.', 'Ya has comprado fruta. ¿A qué hora sale el barco?',
        ['A las nueve', 'A las diez', 'A las once'], 'A las diez',
        'La segunda frase menciona el barco.', 'The boat leaves at ten indica la hora de salida, distinta de la apertura del mercado.'),
      write('Completa con la forma de start. “The market ___ at nine”.', ['starts'],
        'The market equivale a it.', 'El presente simple añade -s en tercera persona del singular.'),
      choice('Pregúntale al barquero por la hora de salida.',
        ['What time does the boat leave?', 'What time does the boat leaves?', 'What time do the boat leaves?'], 'What time does the boat leave?',
        'La marca de tercera persona ya está en does.', 'Después de does se usa leave, la forma base.')
    ]
  },
  {
    id: 'valley-footprints', level: 'A2', title: 'Huellas junto al río',
    goal: 'Entender qué ocurrió y ordenar acciones terminadas.',
    tip: 'Yesterday sitúa una acción en el pasado. Los verbos regulares añaden -ed: walk → walked. Go y see cambian a went y saw. Después de did o didn’t recuperamos la forma base: Did you go? I didn’t see it.',
    examples: [
      example('Yesterday we saw footprints by the river.', 'Ayer vimos huellas junto al río.'),
      example('Did you go to the bridge?', '¿Fuiste al puente?')
    ],
    words: [
      word('footprints', 'huellas', 'We saw footprints in the mud.'),
      word('bridge', 'puente', 'I walked to the bridge.'),
      word('yesterday', 'ayer', 'The boat left yesterday.')
    ],
    tasks: [
      choice('El diario dice «First we crossed the bridge. Then we saw footprints». ¿Qué pasó antes?',
        ['Cruzaron el puente', 'Vieron las huellas', 'Regresaron al pueblo'], 'Cruzaron el puente',
        'First introduce el primer hecho.', 'Crossed cuenta el hecho anterior. Then sitúa el hallazgo después.'),
      listen('I went to the river, but I did not see the boat.', '¿Qué afirma el testigo?',
        ['Vio el barco desde el puente', 'Se quedó en el pueblo', 'Fue al río y no vio el barco'], 'Fue al río y no vio el barco',
        'Presta atención al cambio que introduce but.', 'Went confirma el desplazamiento y did not see niega el avistamiento.'),
      write('Completa con la forma correcta de go. «Did Mira ___ to the river yesterday?»', ['go'],
        'Did ya expresa el pasado.', 'Después de did se usa go. Went se usaría en una oración afirmativa sin did.'),
      choice('Elige la nota que cuenta un hecho terminado ayer.',
        ['Yesterday I see a boat.', 'Yesterday I saw a boat.', 'Yesterday I am seeing a boat.'], 'Yesterday I saw a boat.',
        'See tiene un pasado irregular.', 'Saw es el pasado de see y concuerda con yesterday.')
    ]
  },
  {
    id: 'valley-crossing', level: 'A2', title: 'La próxima travesía',
    goal: 'Comparar rutas y comunicar un plan de viaje.',
    tip: 'Shorter than compara la longitud y safer than compara la seguridad. Para un plan decidido, utiliza am/is/are going to + verbo. By boat indica el medio de transporte.',
    examples: [
      example('The river path is shorter than the hill path.', 'El camino del río es más corto que el de la colina.'),
      example('We are going to cross by boat.', 'Vamos a cruzar en barco.')
    ],
    words: [
      word('path', 'sendero', 'Follow the path to the river.'),
      word('shorter', 'más corto', 'This path is shorter.'),
      word('by boat', 'en barco', 'We travel by boat.')
    ],
    tasks: [
      choice('En el mapa lees «The hill path is safer than the river path». Si tu prioridad es la seguridad, ¿cuál eliges?',
        ['El sendero del río', 'El sendero de la colina', 'Una ruta que combina los dos'], 'El sendero de la colina',
        'La ruta más segura aparece antes de is safer.', 'La comparación atribuye mayor seguridad al sendero de la colina.'),
      listen('We are going to leave on Friday and cross the river on Saturday.', '¿Qué día tienen previsto cruzar el río?',
        ['El sábado', 'El jueves', 'El viernes'], 'El sábado',
        'La segunda acción es cross the river.', 'Friday corresponde a la salida. On Saturday acompaña al cruce.'),
      write('Usa la forma comparativa de short. «The new path is ___ than the old one».', ['shorter'],
        'Short es un adjetivo corto.', 'Short añade -er para comparar dos rutas.'),
      choice('El guía ya tiene el billete. ¿Qué frase anuncia un plan para mañana?',
        ['I crossed yesterday.', 'I go by boat every day.', 'I am going to cross tomorrow.'], 'I am going to cross tomorrow.',
        'Busca una construcción de intención y un marcador de futuro.', 'Am going to cross expresa el plan, y tomorrow sitúa la acción en el futuro.')
    ]
  },
  {
    id: 'city-witness', level: 'B1', title: 'La entrevista del archivo',
    goal: 'Preguntar por una experiencia y precisar cuándo ocurrió.',
    tip: 'Have you ever seen…? pregunta por una experiencia hasta el presente. Si el testigo indica un momento terminado, continúa con el pasado simple: When did you see it? Since da el punto de partida de un periodo que continúa.',
    examples: [
      example('Have you ever seen this seal?', '¿Has visto alguna vez este sello?'),
      example('I found it last winter.', 'Lo encontré el invierno pasado.')
    ],
    words: [
      word('witness', 'testigo', 'The witness remembers the storm.'),
      word('seal', 'sello', 'The letter bears a blue seal.'),
      word('since', 'desde', 'She has worked here since May.')
    ],
    tasks: [
      choice('Una archivera dice «I have seen that seal before». ¿Qué puedes registrar con certeza?',
        ['Lo vio esta mañana', 'Lo ha visto en alguna ocasión anterior', 'Ella fabricó el sello'], 'Lo ha visto en alguna ocasión anterior',
        'Busca un momento concreto en el testimonio.', 'Have seen y before indican experiencia previa sin precisar una fecha.'),
      listen('I have seen the seal twice. The first time was last winter.', '¿Qué detalle aporta el testigo sobre el primer encuentro?',
        ['Sucedió el invierno pasado', 'Ocurrió dos veces el mismo día', 'Todavía no ha ocurrido'], 'Sucedió el invierno pasado',
        'Distingue el número de ocasiones de la fecha de la primera.', 'Twice cuenta las ocasiones. Last winter sitúa únicamente la primera.'),
      write('Completa con el participio de see. «Have you ever ___ this seal?»', ['seen'],
        'La serie es see, saw, …', 'Después de have necesitas el participio seen. Saw es pasado simple.'),
      choice('El testigo responde «Yes, I have». Ahora quieres una fecha concreta. Elige tu pregunta.',
        ['How many seals are there?', 'Do you see it every day?', 'When did you see it?'], 'When did you see it?',
        'La siguiente pregunta se refiere a una ocasión acabada.', 'When did you see it? pasa del historial de experiencias a un episodio concreto.')
    ]
  },
  {
    id: 'city-floodgate', level: 'B1', title: 'La compuerta de la ciudad',
    goal: 'Proponer una solución y explicar su consecuencia probable.',
    tip: 'Para una posibilidad futura real usa if + presente y will + forma base en el resultado. Because introduce una causa. So introduce un resultado. Mira qué parte de la oración explica la otra.',
    examples: [
      example('If we open the gate, the water will fall.', 'Si abrimos la compuerta, bajará el agua.'),
      example('The steps are wet, so we should wait.', 'Los escalones están mojados, así que deberíamos esperar.')
    ],
    words: [
      word('gate', 'puerta o compuerta', 'They opened the river gate.'),
      word('flood', 'inundación', 'The flood blocked the street.'),
      word('unless', 'a menos que', 'The hall will flood unless we act.')
    ],
    tasks: [
      choice('Lee la advertencia «The hall will flood unless we act». ¿Qué pasará si nadie hace nada?',
        ['Se abrirá la puerta automáticamente', 'El agua bajará', 'La sala se inundará'], 'La sala se inundará',
        'Unless we act equivale a if we do not act.', 'La inacción es la condición bajo la que se inundará la sala.'),
      listen('If the water rises, we will move the books upstairs.', '¿Cuándo trasladarán los libros?',
        ['Cuando se sequen los escalones', 'Si sube el agua', 'Aunque no haya ningún riesgo'], 'Si sube el agua',
        'La condición empieza con if.', 'El traslado depende de que suba el agua. El testigo todavía no afirma que haya subido.'),
      write('Completa con la forma de open. «If Mira ___ the gate, we will save the books».', ['opens'],
        'La parte con if usa presente simple.', 'Después de if se usa opens porque Mira es tercera persona del singular.'),
      choice('The boats cannot pass. The gate is shut. Elige el informe que presenta la causa correcta.',
        ['The boats cannot pass because the gate is shut.', 'The gate is shut because the boats cannot pass.', 'The boats cannot pass although the gate is open.'], 'The boats cannot pass because the gate is shut.',
        'La puerta cerrada explica el problema de los barcos.', 'Después de because va la causa de que los barcos no puedan pasar.')
    ]
  },
  {
    id: 'highlands-accounts', level: 'B1+', title: 'Dos versiones de la niebla',
    goal: 'Comparar testimonios y separar coincidencias de contradicciones.',
    tip: 'According to introduce una fuente. Both señala un punto compartido. Whereas contrapone dos versiones dentro de una misma oración. Although introduce una circunstancia que vuelve inesperado el hecho principal.',
    examples: [
      example('Both guards heard a bell.', 'Ambos guardias oyeron una campana.'),
      example('One guard saw a rider, whereas the other saw nobody.', 'Un guardia vio a un jinete, mientras que el otro no vio a nadie.')
    ],
    words: [
      word('account', 'relato o versión', 'Her account differs from his.'),
      word('whereas', 'mientras que', 'The east was clear, whereas the west was foggy.'),
      word('according to', 'según', 'According to the guard, the bell rang twice.')
    ],
    tasks: [
      choice('Mira: «I heard a bell, but I saw no rider». Lina: «I heard the bell, then I saw a rider». ¿En qué coinciden?',
        ['Ambas oyeron una campana', 'Ambas vieron a un jinete', 'Ambas sitúan al jinete antes de la campana'], 'Ambas oyeron una campana',
        'Localiza qué hecho está presente en los dos relatos.', 'Ambas dicen explícitamente que oyeron una campana. Mira no vio a ningún jinete; Lina sí.'),
      listen('According to Lina, the bridge was empty. Milo, however, saw a cart on it.', '¿Qué punto está en disputa?',
        ['Si el puente tenía barandilla', 'Si Milo habló con Lina', 'Si había alguien o algo en el puente'], 'Si había alguien o algo en el puente',
        'However anuncia un contraste que afecta a empty.', 'Un carro sobre el puente contradice la descripción de un puente vacío.'),
      write('Completa la expresión fija para atribuir una fuente. «According ___ the guard, a cart crossed».', ['to'],
        'Falta una preposición.', 'According to the guard atribuye la información al guardia y deja abierta la verificación.'),
      choice('Un guardia dice que la puerta estaba cerrada. Otra dice que estaba abierta. ¿Qué informe conserva ambas voces?',
        ['Both guards say the door was shut.', 'One guard says it was shut, whereas the other says it was open.', 'Neither guard saw the door.'], 'One guard says it was shut, whereas the other says it was open.',
        'El informe debe contrastar las dos declaraciones y atribuirlas.', 'Whereas mantiene las dos versiones sin dar una por demostrada.')
    ]
  },
  {
    id: 'highlands-agreement', level: 'B1+', title: 'Un pacto en el paso',
    goal: 'Negociar una concesión y dejar clara la condición del acuerdo.',
    tip: 'Would you be willing to…? permite proponer algo con tacto. Provided that y as long as introducen condiciones exigidas. Even if señala que el resultado se mantiene en ambos casos.',
    examples: [
      example('We can lend you a cart as long as you bring it back by sunset.', 'Podemos prestarte un carro siempre que lo devuelvas antes de que se ponga el sol.'),
      example('Would you be willing to share the cost?', '¿Estarías dispuesto a compartir el coste?')
    ],
    words: [
      word('agreement', 'acuerdo', 'We reached an agreement.'),
      word('provided that', 'siempre que', 'You can enter provided that you sign.'),
      word('deadline', 'fecha u hora límite', 'The deadline is noon.')
    ],
    tasks: [
      choice('The guild agrees to lend a cart provided that it comes back by noon. ¿Qué promesa cumple el trato?',
        ['We will pay double next week.', 'We will return it before midday.', 'We will leave it outside overnight.'], 'We will return it before midday.',
        'By noon fija la hora límite.', 'Devolverlo antes de mediodía cumple la condición aunque el trato no mencione dinero.'),
      listen('We can lower the price as long as your group carries its own bags.', '¿Qué condición pone la guía para bajar el precio?',
        ['Que el grupo lleve su equipaje', 'Que el grupo compre bolsas nuevas', 'Que todos viajen antes del amanecer'], 'Que el grupo lleve su equipaje',
        'La parte que empieza con as long as contiene la condición.', 'El descuento depende de que el grupo se ocupe de sus bolsas.'),
      write('Completa la fórmula de negociación con el verbo share. «Would you be willing to ___ the cost?»', ['share'],
        'Después de to se usa la forma base.', 'Be willing to share pregunta si la otra parte estaría dispuesta a compartir el coste.'),
      choice('Quieres dejar claro que el paso abrirá incluso con lluvia. Elige el aviso.',
        ['The pass will open only if it rains.', 'The pass will open unless it rains.', 'The pass will open even if it rains.'], 'The pass will open even if it rains.',
        'La lluvia no altera la decisión.', 'Even if mantiene la apertura tanto con lluvia como sin ella.')
    ]
  },
  {
    id: 'citadel-evidence', level: 'B2', title: 'La prueba del archivo',
    goal: 'Atribuir afirmaciones y graduar cuánta certeza permite una prueba.',
    tip: 'Might have + participio expresa una explicación posible del pasado. Must have expresa una deducción fuerte. En «The seal is said to be genuine», la pasiva atribuye una afirmación sin que quien habla la confirme personalmente.',
    examples: [
      example('The mark might have been made later.', 'Es posible que la marca se hiciera más tarde.'),
      example('The seal is said to be genuine.', 'Se dice que el sello es auténtico.')
    ],
    words: [
      word('evidence', 'indicios o pruebas', 'The evidence supports two explanations.'),
      word('genuine', 'auténtico', 'The signature appears to be genuine.'),
      word('allegedly', 'supuestamente', 'The letter was allegedly found near the gate.')
    ],
    tasks: [
      choice('The ink is fresh, but nobody saw who added the mark. Which note respects that limit?',
        ['The scribe definitely forged the seal.', 'Nobody could have added the mark.', 'The mark might have been added later.'], 'The mark might have been added later.',
        'La evidencia sugiere una posibilidad, sin identificar a la persona.', 'Might have been added permite una hipótesis sobre el pasado y evita dar autoría por probada.'),
      listen('The seal is said to be genuine, but the ink has not yet been tested.', 'Which conclusion would be justified?',
        ['Tests have proved it is a forgery.', 'Authenticity has been claimed but still needs checking.', 'The ink proves when the seal was made.'], 'Authenticity has been claimed but still needs checking.',
        'Distingue el origen de la afirmación de la prueba que falta.', 'Is said to be atribuye la afirmación. Has not yet been tested explica por qué sigue abierta.'),
      write('Supply the past participle of make in the passive deduction. «The mark might have been ___ later».', ['made'],
        'Después de been en esta pasiva va un participio.', 'Might have been made combina posibilidad pasada con voz pasiva.'),
      choice('«I found the key yesterday», said Lina on Tuesday. You report her words on Thursday. Which version keeps the original day?',
        ['Lina said she had found the key on Monday.', 'Lina said she would find the key on Friday.', 'Lina said she found the key on Wednesday.'], 'Lina said she had found the key on Monday.',
        'Yesterday se refiere al día anterior al martes.', 'El lunes fue el día del hallazgo. Had found sitúa el hecho antes de la declaración.')
    ]
  },
  {
    id: 'citadel-council', level: 'B2', title: 'La recomendación del consejo',
    goal: 'Sopesar pruebas, conceder una objeción y proponer una medida proporcionada.',
    tip: 'Although introduce una cláusula con sujeto y verbo. Despite precede a un sustantivo o una forma en -ing. To some extent limita el alcance de una afirmación. In light of conecta una recomendación con la evidencia que la motiva.',
    examples: [
      example('Although the trial was small, its results deserve attention.', 'Aunque la prueba fue pequeña, sus resultados merecen atención.'),
      example('In light of the risks, I recommend a second trial.', 'En vista de los riesgos, recomiendo una segunda prueba.')
    ],
    words: [
      word('drawback', 'inconveniente', 'The main drawback is the cost.'),
      word('trade-off', 'equilibrio entre ventajas e inconvenientes', 'The council faces a trade-off between speed and safety.'),
      word('in light of', 'en vista de', 'In light of the results, we should wait.')
    ],
    tasks: [
      choice('A two-day trial reduced queues at one gate. Which recommendation best fits the evidence?',
        ['Every gate should adopt the plan permanently today.', 'Try the plan at a second gate before extending it to the whole city.', 'The trial proves that queues never form.'], 'Try the plan at a second gate before extending it to the whole city.',
        'El ensayo es prometedor, pero breve y localizado.', 'Probar otro lugar comprueba la generalización sin asumir que una puerta representa a toda la ciudad.'),
      listen('Although the lanterns saved oil, repairs cost more than expected. I would keep them at one gate for another month.', 'What is the speaker recommending?',
        ['Continue a limited trial while checking costs.', 'Replace all the lanterns immediately.', 'End the trial because it saved no oil.'], 'Continue a limited trial while checking costs.',
        'Considera tanto la ventaja como la objeción que menciona.', 'El ahorro de aceite favorece continuar y el coste de reparación justifica limitar la escala.'),
      write('Replace «although» with «despite» and supply the -ing form of be. «Despite ___ small, the trial produced useful results».', ['being'],
        'Despite admite una forma en -ing.', 'Despite being small expresa la concesión. Although the trial was small también es correcto con una cláusula completa.'),
      choice('Which response acknowledges the objection before offering a proportionate action?',
        ['Everyone agrees, so the guild must sign today.', 'Cost is irrelevant because the lanterns are new.', 'The repairs are costly. Even so, a short extension could show whether the savings last.'], 'The repairs are costly. Even so, a short extension could show whether the savings last.',
        'Busca una objeción explícita y una propuesta que deje margen a nueva evidencia.', 'Even so retoma la objeción, y could señala el valor posible de prolongar el ensayo.')
    ]
  }
];

export const assessments = {
  'Pre-A1': [
    choice('Te presentan a una viajera. Dice «Hello! My name is May». ¿Cómo se llama?',
      ['May', 'Hello', 'Name'], 'May', 'Escucha qué va después de My name is.', 'My name is introduce el nombre propio May.'),
    listen('Two blue bags, please.', 'Llevas el encargo al almacén. ¿Qué recoges?',
      ['Dos bolsas verdes', 'Tres bolsas azules', 'Dos bolsas azules'], 'Dos bolsas azules',
      'Identifica número y color antes de bags.', 'Two blue bags son dos bolsas azules. Please añade cortesía.'),
    write('Sigue la flecha que apunta a la derecha. Completa en inglés «Turn ___».', ['right'],
      'La palabra se opone a left.', 'Turn right indica un giro hacia la derecha.'),
    choice('Una nota dice «The key is next to the bell». ¿Dónde buscas la llave?',
      ['Dentro de la campana', 'Al lado de la campana', 'Detrás del mercado'], 'Al lado de la campana',
      'Fíjate en next to.', 'Next to sitúa la llave junto a la campana.')
  ],
  A1: [
    choice('En una credencial lees «My name is Lina. I am a guide». Presenta a Lina a otra viajera.',
      ['She are a guide.', 'She is a guide.', 'She is guides.'], 'She is a guide.',
      'Al hablar de Lina usa she.', 'She is a guide concuerda en singular y usa un artículo con el oficio.'),
    listen('The guide starts work at eight and leaves at four.', '¿Cuándo empieza a trabajar la guía?',
      ['A las cinco', 'A las cuatro', 'A las ocho'], 'A las ocho',
      'Localiza starts work.', 'At eight acompaña a starts work. At four indica la hora de salida.'),
    write('Completa usando la palabra de la ficha que significa «vecina». «Lina lives next door. She is my ___».', ['neighbour', 'neighbor'],
      'La variante británica tiene una u que se omite en la estadounidense.', 'Neighbour y neighbor son las grafías británica y estadounidense de la misma palabra.'),
    choice('Los músicos actúan los viernes. ¿Qué dice el cartel?',
      ['They play every Friday.', 'They plays every Friday.', 'They are play every Friday.'], 'They play every Friday.',
      'El sujeto es plural y la acción es habitual.', 'Con they el verbo principal permanece en su forma base en presente simple.')
  ],
  A2: [
    choice('Lee «Yesterday we missed the boat. Later, a guide took us across». ¿Qué ocurrió primero?',
      ['Una guía los llevó al otro lado', 'Llegaron por otro puente', 'Perdieron el barco'], 'Perdieron el barco',
      'Later marca la segunda acción.', 'Missed the boat narra el primer hecho y took us across describe cómo resolvieron el problema.'),
    listen('We missed the boat yesterday, so we are going to walk tomorrow.', '¿Qué plan anuncia la viajera?',
      ['Caminar mañana', 'Coger el barco ayer', 'Esperar mañana en el puerto'], 'Caminar mañana',
      'Distingue la causa pasada de la decisión futura.', 'Are going to walk tomorrow expresa el plan de mañana.'),
    write('Completa con el pasado de go en esta afirmación. «Last night Mira ___ home».', ['went'],
      'Aquí no hay un auxiliar did.', 'Go tiene el pasado irregular went cuando lleva por sí mismo la marca de pasado.'),
    choice('The footpath is shorter than the road. ¿Qué mensaje transmite la misma comparación?',
      ['The road and the footpath are equally long.', 'The road is longer than the footpath.', 'The footpath is longer than the road.'], 'The road is longer than the footpath.',
      'Al invertir los dos elementos, invierte el comparativo.', 'Si el sendero es más corto, la carretera es más larga que el sendero.')
  ],
  B1: [
    choice('El testigo te dice «I have seen the missing key». Quieres saber el lugar de aquel hallazgo. ¿Cómo continúas?',
      ['Where did you see it?', 'How often do you lose it?', 'Has it been here for a year?'], 'Where did you see it?',
      'Pregunta por un episodio concreto.', 'Where did you see it? pide el lugar donde ocurrió el episodio mencionado.'),
    listen('I have lived here since May, but I first visited the city last winter.', '¿Qué ocurrió en mayo?',
      ['Terminó la primera visita', 'Empezó a vivir en la ciudad', 'Visitó la ciudad por primera vez'], 'Empezó a vivir en la ciudad',
      'Since señala el comienzo de una situación que continúa.', 'Since May sitúa el inicio de la residencia. Last winter sitúa una visita anterior.'),
    write('Completa con la forma de rise. «If the river ___ tonight, we will close the path».', ['rises'],
      'Se plantea una condición real para el futuro.', 'El presente simple rises aparece en la cláusula con if. Will marca la consecuencia.'),
    choice('Lee «The road will stay closed unless we repair the bridge». ¿Qué opción conserva el mensaje?',
      ['The road will open even without repairs.', 'Closing the road has already repaired the bridge.', 'If we do not repair the bridge, the road will stay closed.'], 'If we do not repair the bridge, the road will stay closed.',
      'Reformula unless como if… not.', 'La advertencia vincula la falta de reparaciones al cierre continuado de la carretera.')
  ],
  'B1+': [
    choice('Milo: «The cart arrived before dusk». Lina: «The cart arrived after dusk». ¿Qué síntesis respeta ambas versiones?',
      ['Both say the cart arrived after dusk.', 'They agree it arrived but disagree about when.', 'Only Milo saw a cart arrive.'], 'They agree it arrived but disagree about when.',
      'Distingue el hecho de su momento.', 'Ambos testigos describen una llegada. Before y after dusk sitúan ese hecho en momentos distintos.'),
    listen('We can lend you the lantern provided that you return it before dawn.', '¿Qué respuesta acepta la condición concreta?',
      ['I will pay you at dawn.', 'I will collect it after dawn.', 'I will bring it back before dawn.'], 'I will bring it back before dawn.',
      'Provided that introduce un requisito.', 'La condición exige devolver la linterna antes del amanecer.'),
    write('Completa la fórmula con as. «We can travel together as long ___ everyone agrees».', ['as'],
      'La expresión completa incluye la misma palabra dos veces.', 'As long as introduce la condición de que todo el grupo esté de acuerdo.'),
    choice('Which notice makes the same promise in both good and bad weather?',
      ['The ferry will run even if it rains.', 'The ferry will run only if it rains.', 'The ferry will run unless it rains.'], 'The ferry will run even if it rains.',
      'Busca la frase que mantiene el servicio bajo las dos condiciones.', 'Even if trata la lluvia como una posible dificultad que no cancela el servicio.')
  ],
  B2: [
    choice('A single damaged hinge was found after the gate collapsed. Which claim stays within the evidence?',
      ['The gatekeeper must have broken the hinge deliberately.', 'All the other hinges must have been intact.', 'The damaged hinge may have contributed to the collapse.'], 'The damaged hinge may have contributed to the collapse.',
      'Un hallazgo aislado permite plantear una explicación.', 'May have contributed ofrece una hipótesis causal sin atribuir intención ni excluir otras causas.'),
    listen('The proposal is reported to have reduced delays, although only one gate has been studied.', 'What qualification should go into the minutes?',
      ['There are reports of improvement, but the evidence is local.', 'No improvements were reported at the gate.', 'The proposal has been proven effective throughout the city.'], 'There are reports of improvement, but the evidence is local.',
      'Observa tanto is reported como only one gate.', 'Las mejoras se atribuyen a informes y la muestra limita la generalización.'),
    write('Complete the passive report with the participle of say. «The gate is ___ to be safe, but tests are pending».', ['said'],
      'La estructura es be + participio + to…', 'Is said to be presenta la seguridad como una afirmación atribuida mientras las pruebas están pendientes.'),
    choice('A pilot cut waiting times but increased repair costs. Which recommendation weighs both findings?',
      ['Adopt it permanently because waiting times fell.', 'Continue on a small scale and compare the savings with repair costs.', 'End it because waiting times increased.'], 'Continue on a small scale and compare the savings with repair costs.',
      'Busca una propuesta que recoja la ventaja, el coste y la incertidumbre.', 'Un ensayo limitado permite comparar ambos efectos antes de tomar una decisión permanente.')
  ]
};
