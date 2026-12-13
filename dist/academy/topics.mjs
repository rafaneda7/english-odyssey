// Thematic index; legacy lesson IDs and ordering remain authoritative in curriculum.js.
export const stages = [
  [
    "First Steps",
    "Saludos, letras, números y colores"
  ],
  [
    "Building Sentences",
    "Sujetos, verbos y oraciones"
  ],
  [
    "Talking About the Present",
    "Rutinas y horarios"
  ],
  [
    "Talking About the Past",
    "Relatos y acciones pasadas"
  ],
  [
    "Talking About the Future",
    "Planes e intenciones"
  ],
  [
    "Expanding Your English",
    "Gramática y estructuras complementarias"
  ],
  [
    "Everyday Communication",
    "Situaciones comunicativas reales"
  ],
  [
    "Consolidation & Beyond",
    "Comprensión y producción más avanzadas"
  ]
];
const links = [
  [
    "first-hello",
    1,
    [
      "foundations",
      "everyday",
      "speaking"
    ]
  ],
  [
    "colours-and-numbers",
    1,
    [
      "foundations",
      "vocabulary"
    ]
  ],
  [
    "find-the-well",
    7,
    [
      "everyday",
      "grammar",
      "listening"
    ]
  ],
  [
    "market-please",
    7,
    [
      "everyday",
      "vocabulary",
      "speaking"
    ]
  ],
  [
    "kingdom-neighbours",
    2,
    [
      "foundations",
      "grammar",
      "present-simple"
    ]
  ],
  [
    "kingdom-timetable",
    3,
    [
      "present-simple",
      "everyday",
      "listening"
    ]
  ],
  [
    "valley-footprints",
    4,
    [
      "past-simple",
      "reading"
    ]
  ],
  [
    "valley-crossing",
    5,
    [
      "future-simple",
      "everyday"
    ]
  ],
  [
    "city-witness",
    6,
    [
      "grammar",
      "past-simple",
      "speaking"
    ]
  ],
  [
    "city-floodgate",
    8,
    [
      "grammar",
      "writing"
    ]
  ],
  [
    "highlands-accounts",
    8,
    [
      "grammar",
      "reading"
    ]
  ],
  [
    "highlands-agreement",
    8,
    [
      "grammar",
      "speaking"
    ]
  ],
  [
    "citadel-evidence",
    8,
    [
      "grammar",
      "reading"
    ]
  ],
  [
    "citadel-council",
    8,
    [
      "grammar",
      "writing"
    ]
  ]
];
export const topicLinks = Object.freeze(Object.fromEntries(links.map(([id,stage,topics])=>[id,{stage,topics}])));
export const topics = [
 ['foundations','English Foundations','Fundamentos desde cero'],
 ['grammar','Grammar Academy','Construcción y gramática'],
 ['present-simple','Present Simple','Hábitos y hechos'],
 ['past-simple','Past Simple','Acciones y relatos pasados'],
 ['future-simple','Future Forms','Planes y futuro'],
 ['vocabulary','Vocabulary Academy','Palabras de uso cotidiano'],
 ['reading','Reading Academy','Comprensión lectora'],
 ['listening','Listening Academy','Comprensión auditiva'],
 ['writing','Writing Academy','Producción escrita'],
 ['speaking','Speaking Academy','Producción oral'],
 ['everyday','Everyday English','Situaciones reales']
];
export function lessonsFor(lessons,topic){return lessons.filter(l=>topicLinks[l.id]?.topics.includes(topic));}
export function orderedLessons(lessons){return [...lessons].sort((a,b)=>(topicLinks[a.id]?.stage??99)-(topicLinks[b.id]?.stage??99));}
export function nextLesson(lessons,completed){const ordered=orderedLessons(lessons);return ordered.find(l=>!(completed[l.id]>=75))||ordered[0];}
export function topicProgress(lessons,completed,topic){const list=lessonsFor(lessons,topic);return {total:list.length,done:list.filter(l=>completed[l.id]>=75).length};}
