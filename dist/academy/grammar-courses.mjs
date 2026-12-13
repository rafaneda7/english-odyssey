import {additionalGrammarCourses} from './grammar-extension.mjs';
// Shared course source for foundations and grammar, without duplicating lesson data.
export const grammarCourses=[
  {
    "id": "alphabet-phonics",
    "title": "Sounds, letters & IPA",
    "stage": 1,
    "essential": true,
    "goal": "Distinguir letras, sonidos y acento de palabra.",
    "sections": [
      [
        "Las letras y los sonidos",
        "El alfabeto tiene 26 letras, pero una misma letra puede representar diferentes sonidos. En cat la a se aproxima a /æ/, en name forma parte de /eɪ/. La combinación sh de ship representa /ʃ/. No intentes leer inglés aplicando automáticamente las reglas del español."
      ],
      [
        "Primeros contrastes",
        "En ship /ʃɪp/ y sheep /ʃiːp/, la diferencia no es solo duración: /ɪ/ y /iː/ tienen calidades distintas. En fan /fæn/ y van /væn/ intervienen f y v. Para /v/, vibra la voz mientras el labio inferior toca suavemente los dientes superiores. En think /θɪŋk/ y this /ðɪs/, coloca la lengua suavemente entre los dientes; this usa voz."
      ],
      [
        "IPA y acento",
        "El IPA representa sonidos, no letras. /ˈ/ indica acento principal, como en /ˈteɪbəl/ (table). /ə/ es una vocal débil frecuente en sílabas no acentuadas. Escucha modelos y comprueba la inteligibilidad; no hay una única pronunciación válida. El audio disponible depende del navegador y la variante."
      ],
      [
        "Practica con el lote",
        "El alfabeto y el deletreo se trabajan en las lecciones originales del Lote 01. Aquí se introducen contrastes de sonidos para no duplicar esas lecciones."
      ]
    ],
    "examples": [
      [
        "ship / sheep",
        "barco / oveja"
      ],
      [
        "fan / van",
        "ventilador / furgoneta"
      ],
      [
        "think / this",
        "pensar / esto"
      ],
      [
        "table",
        "mesa"
      ]
    ],
    "errors": [
      [
        "Leer todas las letras como en español.",
        "Escuchar y comprobar el IPA.",
        "La ortografía no predice todos los sonidos."
      ]
    ],
    "tasks": [
      [
        "¿Qué representa /ˈ/ en /ˈteɪbəl/?",
        "El acento principal",
        "Una letra muda",
        "Una pausa obligatoria",
        "El símbolo se coloca antes de la sílaba acentuada."
      ],
      [
        "ship y sheep se distinguen principalmente por…",
        "La vocal /ɪ/ frente a /iː/",
        "La letra inicial",
        "Un plural",
        "Son un contraste vocálico, no solo de duración."
      ],
      [
        "¿Qué sonido inicia think?",
        "/θ/",
        "/t/",
        "/s/",
        "Think comienza con una fricativa dental sorda."
      ],
      [
        "¿Cuál es un sonido típico de sílaba no acentuada?",
        "/ə/",
        "/θ/",
        "/ʃ/",
        "Schwa es una vocal frecuente en sílabas débiles."
      ],
      [
        "La letra a en cat y name…",
        "Puede representar sonidos distintos",
        "Siempre se pronuncia /a/",
        "Siempre es muda",
        "La letra y el sonido no son equivalentes."
      ]
    ]
  },
  {
    "id": "numbers-dates-time",
    "title": "Numbers, dates & time",
    "stage": 1,
    "essential": true,
    "goal": "Usar cardinales, ordinales, fechas y horas sin confundir convenciones.",
    "sections": [
      [
        "Cardinales",
        "Los números 1–20 se practican en el lote. Para decenas: twenty, thirty, forty (sin u), fifty, sixty, seventy, eighty, ninety. 21 = twenty-one; 100 = one hundred; 1,000 = one thousand. Hundred no lleva -s cuando va precedido de una cifra exacta (two hundred), pero hundreds of significa cientos de."
      ],
      [
        "Ordinales",
        "First, second y third son irregulares; fourth, fifth, eighth, ninth y twelfth tienen formas que conviene memorizar. En compuestos cambia el último elemento: twenty-first, thirty-second. Los ordinales identifican posición y suelen usarse al leer fechas."
      ],
      [
        "Fechas",
        "Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday; January, February, March, April, May, June, July, August, September, October, November, December. Días y meses llevan mayúscula. Spring, summer, autumn (también fall en EE. UU.), winter. En formato británico 8 December, en estadounidense December 8; los formatos numéricos 08/12 y 12/08 pueden ser ambiguos."
      ],
      [
        "Horas",
        "It's nine o'clock. It's half past nine (9:30). It's a quarter past nine (9:15). It's a quarter to ten (9:45). También puedes decir nine thirty, nine fifteen, nine forty-five. AM/PM distingue mañana/tarde: noon = mediodía, midnight = medianoche. Para horarios usa at: at nine."
      ]
    ],
    "examples": [
      [
        "forty-two",
        "cuarenta y dos"
      ],
      [
        "the twenty-first of May",
        "el veintiuno de mayo"
      ],
      [
        "It's a quarter to ten.",
        "Son las diez menos cuarto."
      ],
      [
        "The meeting is on Monday at nine.",
        "La reunión es el lunes a las nueve."
      ]
    ],
    "errors": [
      [
        "fourty",
        "forty",
        "La grafía inglesa de 40 es forty."
      ],
      [
        "in Monday",
        "on Monday",
        "On se utiliza con días."
      ]
    ],
    "tasks": [
      [
        "Escribe 40 en inglés.",
        "forty",
        "fourty",
        "fourteen",
        "Forty es la grafía correcta."
      ],
      [
        "¿Cómo se escribe 21.º?",
        "twenty-first",
        "twenty-oneth",
        "twentieth-one",
        "Solo cambia el último elemento a ordinal."
      ],
      [
        "9:45 = It's ___.",
        "a quarter to ten",
        "a quarter past ten",
        "half past nine",
        "Faltan quince minutos para las diez."
      ],
      [
        "The lesson is ___ Monday.",
        "on",
        "in",
        "at",
        "On + día."
      ],
      [
        "Two ___ people came.",
        "hundred",
        "hundreds",
        "hundredth",
        "Con cantidad exacta, hundred no lleva -s."
      ],
      [
        "¿Qué fecha escrita evita ambigüedad?",
        "8 December",
        "08/12",
        "12/08",
        "El mes escrito evita confusión entre formatos."
      ]
    ]
  },
  {
    "id": "parts-of-speech",
    "title": "Parts of speech",
    "stage": 2,
    "essential": true,
    "goal": "Reconocer qué función tiene cada palabra antes de construir oraciones.",
    "sections": [
      [
        "Palabras con significado léxico",
        "Un sustantivo (noun) nombra una persona, lugar, cosa o concepto: teacher, city, book, freedom. Un verbo (verb) expresa una acción, estado o relación: work, know, be. Un adjetivo (adjective) describe un sustantivo o funciona como atributo: a red book; the book is red. Un adverbio (adverb) modifica un verbo, adjetivo, otro adverbio o toda una oración: slowly, very, often, fortunately."
      ],
      [
        "Palabras funcionales",
        "Un pronombre (pronoun) puede ocupar el lugar de un grupo nominal: she, him, they. Un determinante acompaña a un sustantivo: a, the, my, some. Una preposición relaciona elementos: in the room, at nine. Una conjunción conecta elementos: and, but, because. Un auxiliar contribuye a la estructura verbal: do, be, have, will."
      ],
      [
        "Función frente a categoría",
        "La misma palabra puede tener distintas categorías. Work es verbo en I work y sustantivo en my work. El sujeto es una función sintáctica, no una categoría: Lina y she pueden ser sujetos. Un objeto es el elemento al que se dirige una acción transitiva; no todos los verbos lo requieren. Un complemento del sujeto describe o identifica al sujeto: Lina is a teacher."
      ],
      [
        "Reconocimiento",
        "En She reads books quietly, she es pronombre y sujeto; reads, verbo; books, sustantivo y objeto; quietly, adverbio. En She is happy, happy es adjetivo y complemento del sujeto, no objeto."
      ]
    ],
    "examples": [
      [
        "Lina reads books quietly.",
        "Lina lee libros en silencio."
      ],
      [
        "The book is red.",
        "El libro es rojo."
      ],
      [
        "We work in Valencia.",
        "Trabajamos en Valencia."
      ],
      [
        "I like tea, but she likes coffee.",
        "Me gusta el té, pero a ella le gusta el café."
      ]
    ],
    "errors": [
      [
        "She is a teacher: teacher es objeto.",
        "A teacher es complemento del sujeto.",
        "Be no expresa aquí una acción transitiva."
      ]
    ],
    "tasks": [
      [
        "In 'She reads books', what is 'books'?",
        "Noun and object",
        "Verb and subject",
        "Adverb",
        "Books es un sustantivo que funciona como objeto."
      ],
      [
        "In 'She is happy', happy is…",
        "An adjective and subject complement",
        "An object",
        "An auxiliary",
        "Describe al sujeto después de be."
      ],
      [
        "In 'They work quietly', quietly is…",
        "An adverb",
        "A noun",
        "A pronoun",
        "Modifica la manera de trabajar."
      ],
      [
        "In 'Do you work?', do is…",
        "An auxiliary",
        "The object",
        "An adjective",
        "Do construye la pregunta."
      ],
      [
        "In 'I live in Valencia', in is…",
        "A preposition",
        "A verb",
        "A conjunction",
        "Introduce una relación de lugar."
      ],
      [
        "¿Cuál conecta dos proposiciones?",
        "because",
        "teacher",
        "quickly",
        "Because introduce una causa."
      ]
    ]
  },
  {
    "id": "sentence-order",
    "title": "Building sentences",
    "stage": 2,
    "essential": true,
    "goal": "Construir oraciones con sujeto, verbo, objeto o complemento.",
    "sections": [
      [
        "Sujeto obligatorio en la mayoría de oraciones",
        "El inglés suele expresar un sujeto, incluso cuando el español lo omite: I work, no simplemente Work para decir yo trabajo. En imperativos se omite normalmente you: Open the door. Para el tiempo atmosférico y expresiones impersonales se usa it: It is raining."
      ],
      [
        "Patrones principales",
        "S + V: Birds fly. S + V + O: She reads books. S + V + C: She is happy. S + V + lugar/tiempo: I work at the inn on Mondays. Los verbos intransitivos no necesitan objeto; un complemento predicativo no es un objeto. En orden neutral, lugar suele preceder a tiempo."
      ],
      [
        "Auxiliares y preguntas",
        "Subject + auxiliary + main verb: She does not work. Auxiliary + subject + main verb?: Does she work? Con be, el propio verbo se invierte: Is she ready? Cuando who es el sujeto de una pregunta afirmativa, no se añade do: Who works here?"
      ],
      [
        "Adjetivos y modificadores",
        "El adjetivo atributivo suele ir antes del sustantivo (a red book), no se pluraliza (red books). No se traduce palabra por palabra el orden español. Con be puede ir después: The books are red."
      ]
    ],
    "examples": [
      [
        "Birds fly.",
        "Los pájaros vuelan."
      ],
      [
        "She reads books.",
        "Ella lee libros."
      ],
      [
        "She is happy.",
        "Ella está contenta."
      ],
      [
        "Do you work here?",
        "¿Trabajas aquí?"
      ],
      [
        "It is raining.",
        "Está lloviendo."
      ]
    ],
    "errors": [
      [
        "Is raining.",
        "It is raining.",
        "En una oración impersonal de tiempo se usa it."
      ],
      [
        "I have a book red.",
        "I have a red book.",
        "El adjetivo atributivo va antes del sustantivo."
      ]
    ],
    "tasks": [
      [
        "Selecciona una oración S + V sin objeto.",
        "Birds fly.",
        "Birds fly books.",
        "Fly birds.",
        "Fly puede ser intransitivo."
      ],
      [
        "Orden neutral: ella lee libros.",
        "She reads books.",
        "Reads she books.",
        "She books reads.",
        "Sujeto + verbo + objeto."
      ],
      [
        "Está lloviendo.",
        "It is raining.",
        "Is raining.",
        "It raining.",
        "It y auxiliar be son necesarios."
      ],
      [
        "¿Trabajas aquí?",
        "Do you work here?",
        "You do work here?",
        "Do work you here?",
        "Auxiliar + sujeto + base."
      ],
      [
        "Choose the noun phrase.",
        "a red book",
        "a book red",
        "a reds book",
        "Adjetivo antes del sustantivo e invariable."
      ],
      [
        "¿Quién trabaja aquí? (pregunta por el sujeto)",
        "Who works here?",
        "Who does works here?",
        "Who working here?",
        "Who es el sujeto."
      ]
    ]
  },
  {
    "id": "to-be",
    "title": "The verb to be",
    "stage": 2,
    "essential": true,
    "goal": "Dominar am, is, are, was y were como verbo principal y auxiliar.",
    "sections": [
      [
        "Ser y estar",
        "Be puede expresar identidad, profesión, origen, estado y lugar: I am Rafa; She is a teacher; We are from Spain; He is tired; They are at home. No hay correspondencia uno a uno con ser/estar. Para la edad se usa be: I am twenty, no I have twenty years."
      ],
      [
        "Presente y pasado",
        "I am; he/she/it is; you/we/they are. Pasado: I/he/she/it was; you/we/they were. Be en presente y pasado simples normalmente no usa do: Am I late? Is she ready? Were they there?"
      ],
      [
        "Negaciones y contracciones",
        "I am not / I'm not; he is not / he isn't / he's not; we are not / we aren't / we're not. Was not → wasn't; were not → weren't. En respuestas cortas afirmativas se usa la forma completa: Yes, I am (no Yes, I'm)."
      ],
      [
        "Be como auxiliar",
        "Be + -ing forma el continuo: She is studying. Be + past participle puede formar la pasiva: The door is closed by the guard. Para futuro simple se usa will be: I will be ready. No confundir be con el verbo léxico en estructuras como I study English."
      ]
    ],
    "examples": [
      [
        "I am a student.",
        "Soy estudiante."
      ],
      [
        "She isn't at home.",
        "Ella no está en casa."
      ],
      [
        "Are you ready? — Yes, I am.",
        "¿Estás listo? — Sí."
      ],
      [
        "They were tired yesterday.",
        "Estaban cansados ayer."
      ],
      [
        "I will be ready tomorrow.",
        "Estaré listo mañana."
      ]
    ],
    "errors": [
      [
        "I have 25 years.",
        "I am 25 years old.",
        "La edad usa be."
      ],
      [
        "Does she be tired?",
        "Is she tired?",
        "Be se invierte sin does."
      ],
      [
        "I am study English.",
        "I study English.",
        "Un hábito no necesita be."
      ]
    ],
    "tasks": [
      [
        "I ___ from Venezuela.",
        "am",
        "is",
        "are",
        "I concuerda con am."
      ],
      [
        "She ___ a teacher.",
        "is",
        "am",
        "are",
        "She concuerda con is."
      ],
      [
        "___ they at home?",
        "Are",
        "Do",
        "Does",
        "Be se invierte."
      ],
      [
        "Are you ready? — Yes, ___.",
        "I am",
        "I'm",
        "I do",
        "Respuesta corta afirmativa con forma completa."
      ],
      [
        "He ___ tired yesterday.",
        "was",
        "were",
        "is",
        "Yesterday pide pasado; he usa was."
      ],
      [
        "Tomorrow, we ___ ready.",
        "will be",
        "will are",
        "will to be",
        "Will + base be."
      ],
      [
        "Tengo 25 años.",
        "I am 25 years old.",
        "I have 25 years.",
        "I am 25 years.",
        "La edad se expresa con be."
      ]
    ]
  },
  {
    "id": "pronouns",
    "title": "Pronouns & possession",
    "stage": 2,
    "essential": true,
    "goal": "Elegir pronombres de sujeto, objeto y posesión.",
    "sections": [
      [
        "Pronombres personales",
        "Sujeto: I, you, he, she, it, we, they. Objeto: me, you, him, her, it, us, them. Usa sujeto delante del verbo (She sees me) y objeto después de verbo o preposición (Talk to him). I siempre lleva mayúscula."
      ],
      [
        "Posesión",
        "My, your, his, her, its, our, their son determinantes posesivos y van antes de sustantivos. Mine, yours, his, hers, ours, theirs pueden sustituir el grupo nominal: This is my book; this book is mine. Its (posesivo) no lleva apóstrofo; it's = it is o it has."
      ],
      [
        "Reflexivos",
        "Myself, yourself, himself, herself, itself, ourselves, yourselves, themselves. Se emplean cuando sujeto y objeto coinciden (She taught herself) o para énfasis (I made it myself). No se usan como sustitutos generales de I/me."
      ],
      [
        "Demostrativos e indefinidos",
        "This/that/these/those indican cercanía y número; el lote los introduce. Someone/somebody, anyone/anybody, no one/nobody, everyone/everybody se refieren a personas no especificadas. Everyone concuerda usualmente con singular: Everyone is ready; they puede referirse a una persona de género no especificado."
      ]
    ],
    "examples": [
      [
        "She sees him.",
        "Ella lo ve."
      ],
      [
        "This is our house.",
        "Esta es nuestra casa."
      ],
      [
        "The house is ours.",
        "La casa es nuestra."
      ],
      [
        "He hurt himself.",
        "Él se hizo daño."
      ],
      [
        "Everyone is ready.",
        "Todo el mundo está listo."
      ]
    ],
    "errors": [
      [
        "Me like coffee.",
        "I like coffee.",
        "I es sujeto."
      ],
      [
        "This is mine book.",
        "This is my book.",
        "My acompaña al sustantivo."
      ],
      [
        "The dog eats it's food.",
        "The dog eats its food.",
        "Its posesivo no lleva apóstrofo."
      ]
    ],
    "tasks": [
      [
        "___ like coffee.",
        "I",
        "Me",
        "Mine",
        "I es sujeto."
      ],
      [
        "Lina speaks to ___.",
        "him",
        "he",
        "his",
        "Tras preposición usa objeto."
      ],
      [
        "This is ___ book.",
        "my",
        "mine",
        "me",
        "My acompaña al sustantivo."
      ],
      [
        "The book is ___.",
        "mine",
        "my",
        "me",
        "Mine sustituye al grupo nominal."
      ],
      [
        "The dog hurt ___.",
        "itself",
        "its",
        "it",
        "Reflexivo cuando el sujeto y el objeto coinciden."
      ],
      [
        "Everyone ___ ready.",
        "is",
        "are",
        "be",
        "Everyone lleva concordancia singular."
      ]
    ]
  },
  {
    "id": "articles-determiners",
    "title": "Articles & determiners",
    "stage": 2,
    "essential": true,
    "goal": "Usar a/an, the, artículo cero y cuantificadores.",
    "sections": [
      [
        "A/an y the",
        "A/an introduce un sustantivo singular contable no identificado. Elige por sonido, no por letra: a university (/j/), an hour (h muda). The identifica algo reconocible por contexto, conocimiento compartido o mención previa: I bought a book. The book is red."
      ],
      [
        "Artículo cero",
        "Para hablar en general, los plurales y no contables suelen ir sin artículo: Dogs are friendly; Water is essential. Nombres propios y muchos países no llevan the: Spain, Valencia; hay excepciones como the United Kingdom. Un sustantivo contable singular normalmente requiere determinante."
      ],
      [
        "Some/any y cantidad",
        "Some suele aparecer en afirmativas; any en muchas preguntas y negativas. Some es natural en ofrecimientos y peticiones (Would you like some tea?). Many + plural contable; much + no contable; a lot of sirve con ambos. Few/a few con contables; little/a little con no contables. A few/a little indican cierta cantidad; few/little expresan escasez."
      ],
      [
        "This/that",
        "This/these se usan para cercanía y that/those para distancia, física o discursiva. This/that singular; these/those plural. El lote 01 contiene actividades específicas."
      ]
    ],
    "examples": [
      [
        "I need an umbrella.",
        "Necesito un paraguas."
      ],
      [
        "She studies at a university.",
        "Estudia en una universidad."
      ],
      [
        "The umbrella is red.",
        "El paraguas es rojo."
      ],
      [
        "I have a few friends here.",
        "Tengo algunos amigos aquí."
      ],
      [
        "Would you like some tea?",
        "¿Quieres un poco de té?"
      ]
    ],
    "errors": [
      [
        "an university",
        "a university",
        "La palabra comienza por sonido /j/."
      ],
      [
        "much books",
        "many books",
        "Books es plural contable."
      ]
    ],
    "tasks": [
      [
        "___ hour",
        "an",
        "a",
        "many",
        "Hour comienza con sonido vocálico."
      ],
      [
        "___ university",
        "a",
        "an",
        "much",
        "University comienza con /j/."
      ],
      [
        "I bought a book. ___ book is red.",
        "The",
        "A",
        "An",
        "El referente ya está identificado."
      ],
      [
        "___ books are useful. (libros en general)",
        "Books",
        "The books",
        "A books",
        "Plural genérico sin artículo."
      ],
      [
        "How ___ water do you need?",
        "much",
        "many",
        "few",
        "Water no es contable en este sentido."
      ],
      [
        "Would you like ___ tea?",
        "some",
        "many",
        "few",
        "Some es natural en un ofrecimiento."
      ]
    ]
  },
  {
    "id": "nouns-plurals",
    "title": "Nouns, plurals & possession",
    "stage": 2,
    "essential": true,
    "goal": "Distinguir contables y no contables, plurales y genitivo.",
    "sections": [
      [
        "Plurales",
        "La mayoría añade -s: book/books; tras s, sh, ch, x se añade -es: box/boxes. Consonante + y → -ies: city/cities; vocal + y → -s: day/days. Irregulares: man/men, woman/women, child/children, person/people, foot/feet, tooth/teeth, mouse/mice. Algunos no cambian: sheep/sheep. Algunas terminaciones -f/-fe cambian a -ves, pero no todas (leaf/leaves, roof/roofs)."
      ],
      [
        "Contables y no contables",
        "Un contable puede tener singular/plural y combinarse con a/an o números: two apples. Un no contable suele expresarse como una masa o concepto: water, information, advice, furniture. No uses an advice ni informations; di a piece of advice, some information. El significado puede cambiar la contabilidad: a coffee = una taza o consumición de café."
      ],
      [
        "Posesión",
        "Para una persona/animal singular: Lina's book. Para plural regular terminado en -s: the students' books. Para plural irregular: the children's toys. Of también expresa relaciones: the door of the house. No todos los usos de 's son posesivos: she's working = she is."
      ],
      [
        "Concordancia",
        "This book is red; these books are red. Some information is useful. Un sustantivo contable singular suele requerir un determinante."
      ]
    ],
    "examples": [
      [
        "three boxes",
        "tres cajas"
      ],
      [
        "two children",
        "dos niños"
      ],
      [
        "some information",
        "algo de información"
      ],
      [
        "the children's toys",
        "los juguetes de los niños"
      ]
    ],
    "errors": [
      [
        "an advice",
        "a piece of advice",
        "Advice es no contable en inglés."
      ],
      [
        "two childs",
        "two children",
        "Plural irregular."
      ]
    ],
    "tasks": [
      [
        "Plural de city.",
        "cities",
        "citys",
        "cityes",
        "Consonante + y → -ies."
      ],
      [
        "Plural de child.",
        "children",
        "childs",
        "childrens",
        "Es un plural irregular."
      ],
      [
        "Necesito información.",
        "I need some information.",
        "I need an information.",
        "I need informations.",
        "Information es no contable."
      ],
      [
        "Los juguetes de los niños.",
        "the children's toys",
        "the childrens' toys",
        "the childrens toys",
        "Children ya es plural irregular; añade 's."
      ],
      [
        "Plural de sheep.",
        "sheep",
        "sheeps",
        "sheepes",
        "No cambia."
      ],
      [
        "Two ___ of water.",
        "bottles",
        "waters",
        "bottle",
        "La unidad contable bottles lleva plural."
      ]
    ]
  },
  {
    "id": "adjectives-adverbs",
    "title": "Adjectives & adverbs",
    "stage": 6,
    "essential": true,
    "goal": "Describir, comparar y expresar frecuencia o manera.",
    "sections": [
      [
        "Adjetivos",
        "Van normalmente antes del sustantivo (a small house) o como complemento tras be/seem/look (The house is small). No concuerdan en número. En cadenas de adjetivos suele aparecer opinión antes de tamaño, edad, forma, color, origen, material y finalidad; no se necesita memorizar todas las categorías para hablar de forma básica."
      ],
      [
        "Comparación",
        "Adjetivos cortos suelen usar -er/-est: small/smaller/smallest. Con consonante + y: happy/happier/happiest. Adjetivos largos normalmente usan more/most: more useful, the most useful. Irregulares: good/better/best; bad/worse/worst. Than introduce el segundo término; as ... as compara igualdad. Evita more better."
      ],
      [
        "Adverbios",
        "Muchos de modo añaden -ly: slow/slowly, careful/carefully; algunos no (fast, hard). Hardly significa apenas, no duramente. Well es el adverbio típico de good. Los de frecuencia suelen ir antes del verbo léxico y después de be. Los de grado modifican adjetivos/adverbios: very fast, quite slowly."
      ],
      [
        "Tiempo y lugar",
        "Yesterday, tomorrow, here, there y soon dan contexto. El orden neutral de complementos suele ser lugar + tiempo: I met Lina at the inn yesterday."
      ]
    ],
    "examples": [
      [
        "This book is cheaper than that one.",
        "Este libro es más barato que aquel."
      ],
      [
        "She speaks slowly.",
        "Ella habla despacio."
      ],
      [
        "He is often tired.",
        "Él suele estar cansado."
      ],
      [
        "She works hard.",
        "Ella trabaja duro."
      ],
      [
        "This is the best option.",
        "Esta es la mejor opción."
      ]
    ],
    "errors": [
      [
        "more better",
        "better",
        "No dupliques la marca comparativa."
      ],
      [
        "He speaks English good.",
        "He speaks English well.",
        "Well modifica speaks."
      ]
    ],
    "tasks": [
      [
        "Comparativo de good.",
        "better",
        "gooder",
        "more better",
        "Es irregular."
      ],
      [
        "This bag is ___ than that one.",
        "cheaper",
        "cheapest",
        "more cheaper",
        "Comparativo de adjetivo corto."
      ],
      [
        "She speaks ___.",
        "slowly",
        "slow",
        "slower than",
        "Adverbio de modo."
      ],
      [
        "He is ___ tired. (frecuencia)",
        "often",
        "oftens",
        "oftenly",
        "Often va después de be."
      ],
      [
        "Choose a superlative.",
        "the most useful",
        "more useful",
        "the usefuler",
        "Most expresa superlativo."
      ],
      [
        "Hardly ever significa…",
        "Casi nunca",
        "Muy duramente",
        "Cada día",
        "Hardly ever expresa frecuencia muy baja."
      ]
    ]
  },
  {
    "id": "prepositions",
    "title": "Prepositions of time, place & movement",
    "stage": 6,
    "essential": true,
    "goal": "Elegir preposiciones según relación espacial y temporal.",
    "sections": [
      [
        "Tiempo",
        "At + hora/momento (at nine, at night); on + día o fecha (on Monday, on 8 December); in + mes/año/estación/parte del día (in May, in 2026, in the morning). At the weekend es frecuente en Reino Unido; on the weekend en EE. UU. En inglés no se usa normalmente preposición con next/last/this + unidad temporal: next week."
      ],
      [
        "Lugar y movimiento",
        "In indica interior o área (in the room); on, superficie (on the table); at, punto o ubicación funcional (at the station). To indica destino (go to school); from origen (come from Spain); into entrada, out of salida. Between y among no se distinguen solo por número: between puede relacionar entidades identificables; among, pertenencia o distribución dentro de un grupo."
      ],
      [
        "Duración y límite",
        "Since + inicio (since 2020); for + duración (for two years); during + acontecimiento o periodo (during the lesson); by + límite (by Friday). Until marca continuidad hasta un punto: stay until Friday. By y until no son equivalentes."
      ],
      [
        "Patrones léxicos",
        "Algunas combinaciones se aprenden como unidades: interested in, good at, wait for, listen to, depend on. No traduzcas preposiciones del español de manera mecánica."
      ]
    ],
    "examples": [
      [
        "The book is on the table.",
        "El libro está sobre la mesa."
      ],
      [
        "We arrive at nine.",
        "Llegamos a las nueve."
      ],
      [
        "She has lived here since 2020.",
        "Vive aquí desde 2020."
      ],
      [
        "Send it by Friday.",
        "Envíalo como máximo el viernes."
      ],
      [
        "Stay until Friday.",
        "Quédate hasta el viernes."
      ]
    ],
    "errors": [
      [
        "listen music",
        "listen to music",
        "Listen normalmente lleva to antes del objeto."
      ],
      [
        "since two years",
        "for two years",
        "For expresa duración."
      ]
    ],
    "tasks": [
      [
        "The train leaves ___ nine.",
        "at",
        "on",
        "in",
        "At + hora."
      ],
      [
        "The book is ___ the table. (sobre)",
        "on",
        "at",
        "to",
        "On + superficie."
      ],
      [
        "She has lived here ___ 2020.",
        "since",
        "for",
        "during",
        "Since señala inicio."
      ],
      [
        "Finish it ___ Friday. (como máximo)",
        "by",
        "until",
        "during",
        "By marca fecha límite."
      ],
      [
        "I listen ___ music.",
        "to",
        "at",
        "for",
        "Listen to es la combinación habitual."
      ],
      [
        "We are going ___ the market.",
        "to",
        "from",
        "during",
        "To marca destino."
      ]
    ]
  },
  {
    "id": "modals",
    "title": "Modal verbs",
    "stage": 6,
    "essential": true,
    "goal": "Expresar capacidad, permiso, obligación, posibilidad y consejo.",
    "sections": [
      [
        "Estructura",
        "Can, could, may, might, must, should, will, would y shall son modales centrales. Van seguidos de la base sin to; no llevan -s en tercera persona. Negación: modal + not; pregunta: modal + sujeto + base? No requieren do. Can → can't, could → couldn't, should → shouldn't, must → mustn't."
      ],
      [
        "Funciones",
        "Can expresa capacidad o permiso. Could puede expresar capacidad pasada general, posibilidad o petición cortés. May/might expresan posibilidad; may también permiso formal. Must expresa obligación o deducción fuerte; should, consejo o expectativa. Would sirve para peticiones corteses, situaciones hipotéticas y hábitos pasados en ciertos contextos. Will expresa compromisos/predicciones; shall aparece especialmente en ofrecimientos con I/we."
      ],
      [
        "Contrastes",
        "Mustn't significa prohibición; don't have to, ausencia de obligación. Need to y have to se comportan como verbos ordinarios en muchas estructuras: Does she have to go? Be able to expresa capacidad en construcciones donde can no puede aparecer (will be able to). Ought to se aproxima a should, pero lleva to."
      ],
      [
        "Contexto",
        "No atribuyas porcentajes fijos a may/might/could. La elección depende del contexto, formalidad y seguridad del hablante."
      ]
    ],
    "examples": [
      [
        "Can you help me?",
        "¿Puedes ayudarme?"
      ],
      [
        "You mustn't smoke here.",
        "No puedes fumar aquí (prohibición)."
      ],
      [
        "You don't have to come.",
        "No tienes que venir."
      ],
      [
        "You should rest.",
        "Deberías descansar."
      ],
      [
        "She might be at home.",
        "Puede que esté en casa."
      ]
    ],
    "errors": [
      [
        "She cans swim.",
        "She can swim.",
        "Can no lleva -s."
      ],
      [
        "He will can help.",
        "He will be able to help.",
        "Evita encadenar will y can."
      ]
    ],
    "tasks": [
      [
        "She ___ swim.",
        "can",
        "cans",
        "can to",
        "Modal + base, sin -s."
      ],
      [
        "___ you help me, please?",
        "Could",
        "Do could",
        "Does",
        "Modal se invierte con el sujeto."
      ],
      [
        "You ___ smoke here. (está prohibido)",
        "mustn't",
        "don't have to",
        "needn't",
        "Mustn't expresa prohibición."
      ],
      [
        "You ___ come. (no es obligatorio)",
        "don't have to",
        "mustn't",
        "must",
        "Don't have to indica ausencia de obligación."
      ],
      [
        "He will ___ drive.",
        "be able to",
        "can",
        "can to",
        "Usa be able to tras will."
      ],
      [
        "You look tired. You ___ rest. (consejo)",
        "should",
        "mustn't",
        "can't",
        "Should expresa consejo."
      ]
    ]
  },
  {
    "id": "questions-there-have",
    "title": "Questions, there is/are & have",
    "stage": 2,
    "essential": true,
    "goal": "Preguntar, describir existencia y expresar posesión.",
    "sections": [
      [
        "WH-questions",
        "What (qué), who (quién), where (dónde), when (cuándo), why (por qué), how (cómo), which (cuál entre opciones), whose (de quién). How much pregunta cantidad no contable/precio; how many, número contable. En preguntas de objeto se usa el orden WH + auxiliar + sujeto + base: What do you want? En preguntas de sujeto: Who lives here?"
      ],
      [
        "There is / There are",
        "There is a book on the table; there are two books on the table. Is there a bank near here? Are there any shops? There isn't / there aren't. En pasado: there was / there were. En futuro: there will be, igual para singular y plural."
      ],
      [
        "Have y have got",
        "I have a car; She has a car. Do you have a car? I don't have a car. Have got expresa posesión en presente, especialmente en inglés británico: I've got a car; Have you got a car? She hasn't got a car. No se usa have got para todos los usos dinámicos de have: I have lunch at noon."
      ],
      [
        "Imperativos y respuestas",
        "Open the door; Don't open the door. Please suaviza peticiones. Las respuestas cortas suelen repetir el auxiliar: Yes, I do; No, she isn't; Yes, there are."
      ]
    ],
    "examples": [
      [
        "Where do you live?",
        "¿Dónde vives?"
      ],
      [
        "Who lives here?",
        "¿Quién vive aquí?"
      ],
      [
        "There are two shops.",
        "Hay dos tiendas."
      ],
      [
        "Have you got a ticket?",
        "¿Tienes un billete?"
      ],
      [
        "Don't touch the door.",
        "No toques la puerta."
      ]
    ],
    "errors": [
      [
        "Where you live?",
        "Where do you live?",
        "Pregunta de verbo léxico con auxiliar."
      ],
      [
        "There is two books.",
        "There are two books.",
        "Concordancia estándar en plural."
      ]
    ],
    "tasks": [
      [
        "___ do you live? (dónde)",
        "Where",
        "When",
        "Who",
        "Where pregunta por lugar."
      ],
      [
        "___ lives here? (sujeto)",
        "Who",
        "Who does",
        "Where does",
        "Who funciona como sujeto."
      ],
      [
        "There ___ three shops.",
        "are",
        "is",
        "be",
        "Plural estándar: are."
      ],
      [
        "___ there a bank nearby?",
        "Is",
        "Do",
        "Are",
        "There is se invierte a Is there."
      ],
      [
        "She ___ a car.",
        "has",
        "have",
        "haves",
        "Have → has."
      ],
      [
        "___ touch the door! (negativo)",
        "Don't",
        "Doesn't",
        "Not to",
        "Imperativo negativo: don't + base."
      ]
    ]
  },
  {
    "id": "connectors-conditionals",
    "title": "Connecting ideas & conditionals",
    "stage": 8,
    "essential": false,
    "goal": "Organizar ideas y reconocer estructuras condicionales.",
    "sections": [
      [
        "Conectores",
        "And añade, but contrasta, or presenta alternativas, because indica causa, so consecuencia. Although introduce contraste; however conecta ideas con puntuación adecuada (It was late. However, we stayed). First, then, next, finally organizan una narración."
      ],
      [
        "Condicional cero y primero",
        "Zero: if + present, present para reglas o generalizaciones (If you heat ice, it melts). First: if + present, will + base para una posibilidad futura (If it rains, we'll stay home). También son posibles modales e imperativos en la principal; no todo if requiere will."
      ],
      [
        "Segundo y tercero",
        "Second: if + past, would + base para hipótesis presente/futura (If I had time, I would travel). En registros formales o hipotéticos se usa a menudo were con todas las personas. Third: if + past perfect, would have + participio para una hipótesis pasada no realizada (If I had studied, I would have passed). Mixed combina referencias temporales distintas: If I had studied medicine, I would be a doctor now."
      ],
      [
        "Evitar reglas mecánicas",
        "If y when no significan lo mismo: if presenta una condición; when presupone un momento esperado. Los tiempos pueden tener usos especiales; estas fórmulas son modelos iniciales, no reglas sin excepción."
      ]
    ],
    "examples": [
      [
        "I stayed home because it was raining.",
        "Me quedé en casa porque llovía."
      ],
      [
        "If it rains, we'll stay home.",
        "Si llueve, nos quedaremos en casa."
      ],
      [
        "If I had time, I would travel.",
        "Si tuviera tiempo, viajaría."
      ],
      [
        "If I had known, I would have called.",
        "Si lo hubiera sabido, habría llamado."
      ]
    ],
    "errors": [
      [
        "If it will rain, we'll stay home.",
        "If it rains, we'll stay home.",
        "En el modelo de primera condicional, presente en la condición."
      ]
    ],
    "tasks": [
      [
        "I was tired, ___ I went home.",
        "so",
        "but",
        "although",
        "So introduce resultado."
      ],
      [
        "If you heat ice, it ___.",
        "melts",
        "would melt yesterday",
        "will have melted",
        "Generalización: zero conditional."
      ],
      [
        "If it rains tomorrow, we ___ home.",
        "will stay",
        "stayed",
        "would have stayed",
        "Posibilidad futura: first conditional."
      ],
      [
        "If I had time, I ___ travel.",
        "would",
        "will",
        "did",
        "Hipótesis: would + base."
      ],
      [
        "If I had studied, I ___ passed.",
        "would have",
        "will",
        "would",
        "Third conditional: would have + participio."
      ]
    ]
  },
  {
    "id": "advanced-structures",
    "title": "Beyond the foundations",
    "stage": 8,
    "essential": false,
    "goal": "Reconocer estructuras avanzadas sin convertirlas en prerrequisitos del inglés básico.",
    "sections": [
      [
        "Relative clauses",
        "Who para personas, which para cosas, that en muchas relativas especificativas: The woman who works here is Lina. Una relativa no especificativa añade información y se separa con comas: Lina, who works here, is my friend. No se usa that en este tipo."
      ],
      [
        "Passive voice",
        "Be + past participle: The letter was written yesterday. Cambia el foco al objeto afectado; el agente puede añadirse con by. Ajusta be al tiempo verbal. La pasiva no es siempre preferible a la activa."
      ],
      [
        "Reported speech",
        "Lina said that she was tired. Al informar después, puede haber cambios de pronombres, expresiones temporales y desplazamiento de tiempo; no siempre es obligatorio si el contenido sigue siendo válido. En preguntas indirectas se usa orden afirmativo: She asked where I lived, no where did I live."
      ],
      [
        "Gerunds, infinitives & phrasal verbs",
        "Algunos verbos seleccionan -ing (enjoy reading), otros to + base (want to read); otros admiten ambos con diferencias de significado (stop smoking vs stop to smoke). Los phrasal verbs combinan verbo y partícula (turn on, look after); algunos son separables: turn the light on / turn it on. Question tags suelen reutilizar auxiliar y polaridad opuesta: You're ready, aren't you?"
      ]
    ],
    "examples": [
      [
        "The woman who works here is Lina.",
        "La mujer que trabaja aquí es Lina."
      ],
      [
        "The letter was written yesterday.",
        "La carta fue escrita ayer."
      ],
      [
        "She asked where I lived.",
        "Ella preguntó dónde vivía."
      ],
      [
        "I enjoy reading.",
        "Disfruto leyendo."
      ],
      [
        "Turn it on.",
        "Enciéndelo."
      ]
    ],
    "errors": [
      [
        "She asked where did I live.",
        "She asked where I lived.",
        "La pregunta indirecta utiliza orden afirmativo."
      ],
      [
        "I enjoy to read.",
        "I enjoy reading.",
        "Enjoy selecciona -ing."
      ]
    ],
    "tasks": [
      [
        "The woman ___ works here is Lina.",
        "who",
        "where",
        "when",
        "Who se refiere a persona."
      ],
      [
        "The letter was ___ yesterday.",
        "written",
        "wrote",
        "write",
        "Pasiva: be + participio."
      ],
      [
        "She asked where I ___.",
        "lived",
        "did live",
        "do live",
        "Pregunta indirecta con orden afirmativo."
      ],
      [
        "I enjoy ___.",
        "reading",
        "to read",
        "read",
        "Enjoy + -ing."
      ],
      [
        "Turn ___ on.",
        "it",
        "on it",
        "to it",
        "Con un pronombre, turn on se separa."
      ],
      [
        "You're ready, ___?",
        "aren't you",
        "don't you",
        "are you not ready",
        "Tag normal: auxiliar be y polaridad opuesta."
      ]
    ]
  }
];
grammarCourses.push(...additionalGrammarCourses);
export const grammarTasks=c=>c.tasks.map(([prompt,answer,b,d,why],i)=>({id:c.id+'-g'+(i+1),kind:'choice',prompt,options:[answer,b,d],answers:[answer],hint:'Revisa las reglas y los ejemplos del tema.',why}));
