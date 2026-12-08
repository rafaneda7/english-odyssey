import {finalLexicalPacks} from './bank-lexicon-final-data.mjs';
import {extraLexicalPacks} from './bank-lexicon-extra-data.mjs';
// Original contextual clozes and bilingual cards; stable keys by pack and row.
const originalLexicalPacks=[
  [
    "body",
    "Pre-A1",
    "Body and movement",
    "Identificar partes del cuerpo en instrucciones básicas.",
    [
      [
        "hand",
        "mano",
        "Raise your ___.",
        "head",
        "foot",
        "Levanta la mano.",
        "Raise your hand es una instrucción habitual."
      ],
      [
        "head",
        "cabeza",
        "Touch your ___.",
        "hand",
        "arm",
        "Tócate la cabeza.",
        "Head nombra la cabeza."
      ],
      [
        "arm",
        "brazo",
        "Move your right ___.",
        "eye",
        "ear",
        "Mueve el brazo derecho.",
        "Arm es brazo."
      ],
      [
        "foot",
        "pie",
        "Put your ___ on the floor.",
        "nose",
        "mouth",
        "Pon el pie en el suelo.",
        "Foot es singular; feet es plural."
      ],
      [
        "eye",
        "ojo",
        "Close one ___.",
        "arm",
        "foot",
        "Cierra un ojo.",
        "Eye nombra el órgano de la vista."
      ],
      [
        "ear",
        "oreja",
        "Point to your ___.",
        "nose",
        "mouth",
        "Señala tu oreja.",
        "Ear significa oreja u oído."
      ],
      [
        "nose",
        "nariz",
        "Touch your ___ gently.",
        "ear",
        "hand",
        "Tócate la nariz suavemente.",
        "Nose es nariz."
      ],
      [
        "mouth",
        "boca",
        "Open your ___.",
        "eye",
        "head",
        "Abre la boca.",
        "Open your mouth es una instrucción comprensible."
      ]
    ]
  ],
  [
    "basic-actions",
    "Pre-A1",
    "Simple actions",
    "Relacionar verbos básicos con acciones cotidianas.",
    [
      [
        "sit down",
        "sentarse",
        "Please ___ on the bench.",
        "stand up",
        "turn around",
        "Por favor, siéntate en el banco.",
        "Sit down expresa pasar a estar sentado."
      ],
      [
        "stand up",
        "ponerse de pie",
        "Please ___ when I call your name.",
        "sit down",
        "close the door",
        "Por favor, ponte de pie cuando diga tu nombre.",
        "Stand up expresa ponerse de pie."
      ],
      [
        "come in",
        "entrar",
        "The door is open. Please ___.",
        "go out",
        "sit down",
        "La puerta está abierta. Por favor, entra.",
        "Come in invita a entrar."
      ],
      [
        "go out",
        "salir",
        "Please ___ through this door.",
        "come in",
        "look at",
        "Por favor, sal por esta puerta.",
        "Go out indica salir."
      ],
      [
        "look at",
        "mirar",
        "___ the picture, please.",
        "pick up",
        "put down",
        "Mira la imagen, por favor.",
        "Look at + objeto."
      ],
      [
        "pick up",
        "recoger",
        "___ the pencil from the floor.",
        "put down",
        "look at",
        "Recoge el lápiz del suelo.",
        "Pick up indica levantar o recoger."
      ],
      [
        "put down",
        "dejar (en una superficie)",
        "___ the bag on the table.",
        "pick up",
        "stand up",
        "Deja la bolsa sobre la mesa.",
        "Put down significa colocar o dejar algo."
      ],
      [
        "turn around",
        "darse la vuelta",
        "Please ___ and face the door.",
        "come in",
        "sit down",
        "Por favor, date la vuelta y mira hacia la puerta.",
        "Turn around expresa girarse."
      ]
    ]
  ],
  [
    "food-measures",
    "A1",
    "Food and quantities",
    "Usar vocabulario alimentario y unidades contables.",
    [
      [
        "a loaf of bread",
        "una barra de pan",
        "We need ___ for the picnic.",
        "a jar of jam",
        "a slice of cheese",
        "Necesitamos una barra de pan para el picnic.",
        "Bread es normalmente no contable; loaf lo cuantifica."
      ],
      [
        "a carton of milk",
        "un cartón de leche",
        "Could I have ___, please?",
        "a bag of rice",
        "a bottle of juice",
        "¿Me pone un cartón de leche, por favor?",
        "Carton identifica el envase."
      ],
      [
        "a jar of jam",
        "un tarro de mermelada",
        "She bought ___ for breakfast.",
        "a loaf of bread",
        "a packet of pasta",
        "Compró un tarro de mermelada para desayunar.",
        "Jar es un tarro."
      ],
      [
        "a slice of cheese",
        "una loncha de queso",
        "Put ___ in the sandwich.",
        "a bunch of grapes",
        "a bowl of soup",
        "Pon una loncha de queso en el sándwich.",
        "Slice permite contar porciones finas."
      ],
      [
        "a bunch of grapes",
        "un racimo de uvas",
        "There is ___ on the plate.",
        "a carton of milk",
        "a jar of jam",
        "Hay un racimo de uvas en el plato.",
        "Bunch describe un racimo."
      ],
      [
        "a packet of pasta",
        "un paquete de pasta",
        "We bought ___ at the shop.",
        "a bottle of juice",
        "a bowl of soup",
        "Compramos un paquete de pasta en la tienda.",
        "Packet es un paquete pequeño."
      ],
      [
        "a bottle of juice",
        "una botella de zumo",
        "I took ___ to the park.",
        "a loaf of bread",
        "a carton of milk",
        "Llevé una botella de zumo al parque.",
        "Bottle señala el recipiente."
      ],
      [
        "a bowl of soup",
        "un cuenco de sopa",
        "I'd like ___ for lunch.",
        "a slice of cheese",
        "a bag of rice",
        "Quisiera un cuenco de sopa para almorzar.",
        "Bowl es un recipiente hondo."
      ]
    ]
  ],
  [
    "home-objects",
    "A1",
    "Around the home",
    "Nombrar muebles y objetos domésticos en contexto.",
    [
      [
        "wardrobe",
        "armario ropero",
        "My coats are in the ___.",
        "fridge",
        "oven",
        "Mis abrigos están en el armario ropero.",
        "Wardrobe es un armario para ropa."
      ],
      [
        "curtain",
        "cortina",
        "Open the ___ to let in some light.",
        "drawer",
        "shelf",
        "Abre la cortina para que entre luz.",
        "Curtain cubre una ventana."
      ],
      [
        "shelf",
        "estante",
        "The dictionaries are on the top ___.",
        "sink",
        "carpet",
        "Los diccionarios están en el estante superior.",
        "Shelf es una superficie para colocar objetos."
      ],
      [
        "drawer",
        "cajón",
        "The keys are in the desk ___.",
        "curtain",
        "ceiling",
        "Las llaves están en el cajón del escritorio.",
        "Drawer es un compartimento extraíble."
      ],
      [
        "sink",
        "fregadero",
        "Put the dirty dishes in the ___.",
        "wardrobe",
        "shelf",
        "Pon los platos sucios en el fregadero.",
        "Sink se usa para el fregadero o lavabo según contexto."
      ],
      [
        "ceiling",
        "techo (interior)",
        "The light hangs from the ___.",
        "carpet",
        "drawer",
        "La luz cuelga del techo.",
        "Ceiling es el techo visto desde dentro."
      ],
      [
        "carpet",
        "alfombra (o moqueta)",
        "The ___ covers the living-room floor.",
        "curtain",
        "shelf",
        "La alfombra cubre el suelo del salón.",
        "Carpet es un revestimiento textil del suelo."
      ],
      [
        "pillow",
        "almohada",
        "I need a clean ___ for my bed.",
        "sink",
        "curtain",
        "Necesito una almohada limpia para mi cama.",
        "Pillow sostiene la cabeza al dormir."
      ]
    ]
  ],
  [
    "transport-parts",
    "A1",
    "Getting around",
    "Comprender vocabulario de transporte urbano.",
    [
      [
        "bus stop",
        "parada de autobús",
        "Wait for the number twelve at the ___.",
        "ticket office",
        "car park",
        "Espera el número doce en la parada de autobús.",
        "Bus stop indica el lugar de parada."
      ],
      [
        "platform",
        "andén",
        "The train leaves from ___ three.",
        "seat",
        "station entrance",
        "El tren sale del andén tres.",
        "Platform es el andén."
      ],
      [
        "timetable",
        "horario publicado",
        "Check the ___ before you leave.",
        "suitcase",
        "seat",
        "Consulta el horario antes de salir.",
        "Timetable es una lista de horarios."
      ],
      [
        "fare",
        "tarifa del trayecto",
        "The bus ___ is two pounds.",
        "platform",
        "luggage",
        "La tarifa del autobús es de dos libras.",
        "Fare es el precio del transporte."
      ],
      [
        "seat",
        "asiento",
        "Is this ___ free?",
        "fare",
        "timetable",
        "¿Está libre este asiento?",
        "Seat nombra el lugar para sentarse."
      ],
      [
        "passenger",
        "pasajero",
        "Each ___ needs a valid ticket.",
        "driver's licence",
        "platform",
        "Cada pasajero necesita un billete válido.",
        "Passenger es quien viaja como pasajero."
      ],
      [
        "luggage",
        "equipaje",
        "Keep your ___ with you.",
        "fare",
        "platform",
        "Mantén tu equipaje contigo.",
        "Luggage es normalmente no contable."
      ],
      [
        "journey",
        "trayecto",
        "The ___ takes twenty minutes.",
        "seat",
        "bus stop",
        "El trayecto dura veinte minutos.",
        "Journey describe el desplazamiento."
      ]
    ]
  ],
  [
    "wellbeing",
    "A2",
    "Talking about how you feel",
    "Describir síntomas sencillos y pedir ayuda lingüística sin ofrecer consejos médicos.",
    [
      [
        "sore throat",
        "dolor de garganta",
        "I've got a ___ and my voice is weak.",
        "sprained ankle",
        "toothache",
        "Tengo dolor de garganta y la voz débil.",
        "Sore throat nombra la molestia de garganta."
      ],
      [
        "headache",
        "dolor de cabeza",
        "I have a ___ and need a quiet room.",
        "cough",
        "rash",
        "Tengo dolor de cabeza y necesito una habitación tranquila.",
        "Headache nombra dolor de cabeza."
      ],
      [
        "cough",
        "tos",
        "I've had a ___ since Monday.",
        "bruise",
        "toothache",
        "Tengo tos desde el lunes.",
        "Cough puede ser sustantivo o verbo."
      ],
      [
        "dizzy",
        "mareado",
        "I feel ___ when I stand up.",
        "hungry",
        "sleepy",
        "Me siento mareado al levantarme.",
        "Dizzy describe sensación de mareo."
      ],
      [
        "appointment",
        "cita",
        "I'd like to make an ___ at the clinic.",
        "receipt",
        "delivery",
        "Quisiera pedir una cita en la clínica.",
        "Make an appointment es una colocación frecuente."
      ],
      [
        "pharmacy",
        "farmacia",
        "Is there a ___ near the station?",
        "bakery",
        "laundry",
        "¿Hay una farmacia cerca de la estación?",
        "Pharmacy significa farmacia."
      ],
      [
        "prescription",
        "receta médica",
        "The pharmacist asked for my ___.",
        "timetable",
        "reservation",
        "El farmacéutico me pidió la receta médica.",
        "Prescription es la receta emitida por un profesional."
      ],
      [
        "recover",
        "recuperarse",
        "I hope you ___ soon.",
        "deliver",
        "borrow",
        "Espero que te recuperes pronto.",
        "Recover puede expresar recuperarse de una enfermedad."
      ]
    ]
  ],
  [
    "daily-chores",
    "A2",
    "Household responsibilities",
    "Aprender colocaciones de tareas domésticas.",
    [
      [
        "do the laundry",
        "lavar la ropa",
        "I usually ___ on Sundays.",
        "make the bed",
        "take out the rubbish",
        "Normalmente lavo la ropa los domingos.",
        "Do the laundry es una colocación."
      ],
      [
        "make the bed",
        "hacer la cama",
        "Please ___ before breakfast.",
        "do the dishes",
        "vacuum the floor",
        "Por favor, haz la cama antes de desayunar.",
        "Make the bed significa ordenar la cama."
      ],
      [
        "take out the rubbish",
        "sacar la basura",
        "It's your turn to ___.",
        "set the table",
        "fold the clothes",
        "Te toca sacar la basura.",
        "En AmE también se dice take out the trash."
      ],
      [
        "do the dishes",
        "lavar los platos",
        "Can you ___ after dinner?",
        "make the bed",
        "water the plants",
        "¿Puedes lavar los platos después de cenar?",
        "Do the dishes es la expresión habitual."
      ],
      [
        "vacuum the floor",
        "pasar la aspiradora por el suelo",
        "We need to ___ before the guests arrive.",
        "do the laundry",
        "set the table",
        "Tenemos que pasar la aspiradora por el suelo antes de que lleguen los invitados.",
        "Vacuum funciona como verbo."
      ],
      [
        "set the table",
        "poner la mesa",
        "Could you ___ for six people?",
        "fold the clothes",
        "take out the rubbish",
        "¿Podrías poner la mesa para seis personas?",
        "Set the table significa preparar la mesa para comer."
      ],
      [
        "fold the clothes",
        "doblar la ropa",
        "I'll ___ when they are dry.",
        "water the plants",
        "do the dishes",
        "Doblaré la ropa cuando esté seca.",
        "Fold expresa doblar."
      ],
      [
        "water the plants",
        "regar las plantas",
        "Don't forget to ___ this evening.",
        "make the bed",
        "vacuum the floor",
        "No olvides regar las plantas esta tarde.",
        "Water también es verbo."
      ]
    ]
  ],
  [
    "workplace-collocations",
    "B1",
    "Workplace collocations",
    "Describir responsabilidades y resultados con expresiones naturales.",
    [
      [
        "meet a deadline",
        "cumplir un plazo",
        "We need to ___ by Friday.",
        "miss a deadline",
        "raise a concern",
        "Necesitamos cumplir un plazo para el viernes.",
        "Meet a deadline = cumplirlo."
      ],
      [
        "take responsibility",
        "asumir la responsabilidad",
        "I'll ___ for checking the figures.",
        "make a complaint",
        "reach an agreement",
        "Asumiré la responsabilidad de comprobar las cifras.",
        "Take responsibility for + sustantivo o -ing."
      ],
      [
        "give feedback",
        "dar retroalimentación",
        "Could you ___ on my first draft?",
        "meet a deadline",
        "raise a concern",
        "¿Podrías darme retroalimentación sobre mi primer borrador?",
        "Give feedback on something."
      ],
      [
        "carry out a check",
        "realizar una comprobación",
        "The team will ___ before opening.",
        "make an appointment",
        "reach an agreement",
        "El equipo realizará una comprobación antes de abrir.",
        "Carry out significa llevar a cabo."
      ],
      [
        "keep a record",
        "llevar un registro",
        "Please ___ of all deliveries.",
        "take a break",
        "meet a deadline",
        "Por favor, lleva un registro de todas las entregas.",
        "Keep a record of something."
      ],
      [
        "raise a concern",
        "plantear una preocupación",
        "I'd like to ___ about the new schedule.",
        "give feedback",
        "take responsibility",
        "Quisiera plantear una preocupación sobre el nuevo horario.",
        "Raise a concern is a neutral way to flag an issue."
      ],
      [
        "take a break",
        "tomarse un descanso",
        "Let's ___ after this meeting.",
        "carry out a check",
        "keep a record",
        "Tomémonos un descanso después de esta reunión.",
        "Take a break es una pausa."
      ],
      [
        "hand over a task",
        "traspasar una tarea",
        "I need to ___ to the evening team.",
        "take responsibility",
        "give feedback",
        "Necesito traspasar una tarea al equipo de tarde.",
        "Hand over indica transferir responsabilidad."
      ]
    ]
  ],
  [
    "journey-changes",
    "B1",
    "Travel and disruptions",
    "Comprender cambios de trayecto y alternativas.",
    [
      [
        "connection",
        "enlace (de transporte)",
        "We might miss our ___ if the first train is late.",
        "refund",
        "destination",
        "Podríamos perder nuestro enlace si el primer tren se retrasa.",
        "Connection es el siguiente servicio enlazado."
      ],
      [
        "replacement service",
        "servicio de sustitución",
        "A ___ will run between the two stations.",
        "return ticket",
        "departure lounge",
        "Habrá un servicio de sustitución entre las dos estaciones.",
        "Replacement service sustituye al servicio original."
      ],
      [
        "refund",
        "reembolso",
        "The company offered a full ___ for the cancelled trip.",
        "connection",
        "route",
        "La empresa ofreció un reembolso completo por el viaje cancelado.",
        "Refund es devolución del dinero."
      ],
      [
        "alternative route",
        "ruta alternativa",
        "We took an ___ because the main road was closed.",
        "departure time",
        "seat reservation",
        "Tomamos una ruta alternativa porque la carretera principal estaba cerrada.",
        "Alternative route es otra vía de viaje."
      ],
      [
        "departure time",
        "hora de salida",
        "Please confirm the new ___.",
        "arrival gate",
        "seat reservation",
        "Por favor, confirma la nueva hora de salida.",
        "Departure se refiere a salir."
      ],
      [
        "delay",
        "retraso",
        "There was a thirty-minute ___ due to fog.",
        "refund",
        "connection",
        "Hubo un retraso de treinta minutos debido a la niebla.",
        "Delay es un retraso."
      ],
      [
        "valid ticket",
        "billete válido",
        "You must show a ___ before boarding.",
        "missed connection",
        "replacement bus",
        "Debes mostrar un billete válido antes de embarcar.",
        "Valid significa vigente o aceptado."
      ],
      [
        "travel insurance",
        "seguro de viaje",
        "We checked our ___ before contacting the provider.",
        "boarding gate",
        "departure time",
        "Revisamos nuestro seguro de viaje antes de contactar con el proveedor.",
        "Travel insurance nombra la póliza de viaje."
      ]
    ]
  ],
  [
    "feelings",
    "B1",
    "Feelings and reactions",
    "Diferenciar adjetivos emocionales y sus causas.",
    [
      [
        "relieved",
        "aliviado",
        "I felt ___ when I found my keys.",
        "disappointed",
        "embarrassed",
        "Me sentí aliviado cuando encontré las llaves.",
        "Relieved describe el alivio tras una preocupación."
      ],
      [
        "disappointed",
        "decepcionado",
        "She was ___ when the event was cancelled.",
        "relieved",
        "proud",
        "Se sintió decepcionada cuando cancelaron el evento.",
        "Disappointed expresa una expectativa incumplida."
      ],
      [
        "embarrassed",
        "avergonzado",
        "I felt ___ after forgetting his name.",
        "grateful",
        "relaxed",
        "Me sentí avergonzado después de olvidar su nombre.",
        "Embarrassed no significa embarazada."
      ],
      [
        "grateful",
        "agradecido",
        "I'm ___ for your help.",
        "anxious",
        "frustrated",
        "Estoy agradecido por tu ayuda.",
        "Grateful for + motivo."
      ],
      [
        "anxious",
        "ansioso o preocupado",
        "He was ___ about the interview.",
        "relieved",
        "satisfied",
        "Estaba preocupado por la entrevista.",
        "Anxious about describe preocupación."
      ],
      [
        "frustrated",
        "frustrado",
        "They felt ___ when the same error appeared again.",
        "proud",
        "relieved",
        "Se sintieron frustrados cuando volvió a aparecer el mismo error.",
        "Frustrated expresa bloqueo o dificultad repetida."
      ],
      [
        "proud",
        "orgulloso",
        "I'm ___ of what our team achieved.",
        "embarrassed",
        "disappointed",
        "Estoy orgulloso de lo que consiguió nuestro equipo.",
        "Proud of + logro."
      ],
      [
        "overwhelmed",
        "abrumado",
        "She felt ___ by the amount of work.",
        "relaxed",
        "grateful",
        "Se sintió abrumada por la cantidad de trabajo.",
        "Overwhelmed by expresa sentirse sobrepasado."
      ]
    ]
  ],
  [
    "project-language",
    "B1+",
    "Project and delivery language",
    "Consolidar colocaciones sobre planificación y seguimiento.",
    [
      [
        "identify a risk",
        "identificar un riesgo",
        "The review helped us ___ before implementation.",
        "allocate resources",
        "meet a deadline",
        "La revisión nos ayudó a identificar un riesgo antes de implementar.",
        "Identify a risk significa reconocer una amenaza potencial."
      ],
      [
        "allocate resources",
        "asignar recursos",
        "We need to ___ to the highest-priority tasks.",
        "raise a concern",
        "confirm receipt",
        "Necesitamos asignar recursos a las tareas más prioritarias.",
        "Allocate + recursos + to."
      ],
      [
        "set priorities",
        "establecer prioridades",
        "Let's ___ before we start the work.",
        "track progress",
        "address feedback",
        "Establezcamos prioridades antes de empezar.",
        "Set priorities determina qué hacer primero."
      ],
      [
        "track progress",
        "hacer seguimiento del progreso",
        "We use a shared board to ___.",
        "allocate resources",
        "identify a risk",
        "Utilizamos un tablero compartido para hacer seguimiento del progreso.",
        "Track progress es monitorizar el avance."
      ],
      [
        "resolve an issue",
        "resolver una incidencia",
        "We contacted support to ___.",
        "set priorities",
        "miss a deadline",
        "Contactamos con soporte para resolver una incidencia.",
        "Resolve an issue expresa encontrar una solución."
      ],
      [
        "assess the impact",
        "evaluar el impacto",
        "We should ___ of the proposed change.",
        "meet a deadline",
        "confirm receipt",
        "Deberíamos evaluar el impacto del cambio propuesto.",
        "Assess the impact of something."
      ],
      [
        "update the schedule",
        "actualizar el calendario",
        "The delay means we must ___.",
        "carry out a check",
        "take responsibility",
        "El retraso significa que debemos actualizar el calendario.",
        "Update the schedule ajusta la planificación."
      ],
      [
        "address feedback",
        "atender la retroalimentación",
        "The next draft should ___ from the reviewers.",
        "track progress",
        "set priorities",
        "El siguiente borrador debería atender la retroalimentación de los revisores.",
        "Address feedback implica actuar sobre comentarios."
      ]
    ]
  ],
  [
    "negotiation-language",
    "B1+",
    "Negotiating options",
    "Consolidar expresiones para acuerdos, límites y concesiones.",
    [
      [
        "reach an agreement",
        "llegar a un acuerdo",
        "Both teams hope to ___ today.",
        "raise an objection",
        "reject an offer",
        "Ambos equipos esperan llegar a un acuerdo hoy.",
        "Reach an agreement = alcanzar un acuerdo."
      ],
      [
        "make a concession",
        "hacer una concesión",
        "We can ___ on price if the deadline stays the same.",
        "raise an objection",
        "reject an offer",
        "Podemos hacer una concesión en el precio si el plazo no cambia.",
        "Make a concession es ceder parcialmente."
      ],
      [
        "raise an objection",
        "plantear una objeción",
        "I'd like to ___ to the proposed condition.",
        "reach an agreement",
        "make a concession",
        "Quisiera plantear una objeción a la condición propuesta.",
        "Raise an objection to something."
      ],
      [
        "reject an offer",
        "rechazar una oferta",
        "We may have to ___ if the terms are unacceptable.",
        "reach an agreement",
        "clarify the terms",
        "Puede que tengamos que rechazar una oferta si las condiciones son inaceptables.",
        "Reject an offer es no aceptarla."
      ],
      [
        "clarify the terms",
        "aclarar las condiciones",
        "Before signing, we should ___.",
        "reject an offer",
        "make a concession",
        "Antes de firmar, deberíamos aclarar las condiciones.",
        "Clarify the terms reduce ambigüedad."
      ],
      [
        "find common ground",
        "encontrar puntos en común",
        "Let's ___ before discussing the disagreements.",
        "raise an objection",
        "reject an offer",
        "Encontremos puntos en común antes de debatir los desacuerdos.",
        "Common ground son intereses o posiciones compartidos."
      ],
      [
        "consider an alternative",
        "considerar una alternativa",
        "Could we ___ before deciding?",
        "reject an offer",
        "finalise the deal",
        "¿Podríamos considerar una alternativa antes de decidir?",
        "Consider an alternative abre opciones."
      ],
      [
        "finalise the deal",
        "cerrar el acuerdo",
        "We can ___ once both parties approve the terms.",
        "raise an objection",
        "consider an alternative",
        "Podemos cerrar el acuerdo una vez que ambas partes aprueben las condiciones.",
        "Finalise (BrE) y finalize (AmE) son variantes."
      ]
    ]
  ],
  [
    "evidence-lexicon",
    "B2",
    "Evidence and critical thinking",
    "Expresar fuerza, límites y alcance de evidencia.",
    [
      [
        "substantiate a claim",
        "fundamentar una afirmación",
        "The author needs more data to ___.",
        "draw a conclusion",
        "dismiss a concern",
        "El autor necesita más datos para fundamentar una afirmación.",
        "Substantiate aporta evidencia que respalda."
      ],
      [
        "draw a conclusion",
        "extraer una conclusión",
        "It is too early to ___ from this small sample.",
        "substantiate a claim",
        "rule out an explanation",
        "Es demasiado pronto para extraer una conclusión de esta muestra pequeña.",
        "Draw a conclusion es inferir a partir de información."
      ],
      [
        "rule out an explanation",
        "descartar una explicación",
        "The study cannot yet ___.",
        "reach a consensus",
        "state an assumption",
        "El estudio todavía no puede descartar una explicación.",
        "Rule out significa excluir una posibilidad."
      ],
      [
        "state an assumption",
        "explicitar un supuesto",
        "A careful analyst should ___ before modelling.",
        "draw a conclusion",
        "dismiss a concern",
        "Un analista cuidadoso debería explicitar un supuesto antes de modelar.",
        "State an assumption hace visible una premisa."
      ],
      [
        "account for variation",
        "tener en cuenta la variación",
        "The model should ___ across regions.",
        "reach a consensus",
        "substantiate a claim",
        "El modelo debería tener en cuenta la variación entre regiones.",
        "Account for puede expresar tener en cuenta o explicar."
      ],
      [
        "weigh the evidence",
        "sopesar la evidencia",
        "We should ___ before endorsing the proposal.",
        "state an assumption",
        "dismiss a concern",
        "Deberíamos sopesar la evidencia antes de respaldar la propuesta.",
        "Weigh the evidence implica valorar su fuerza y límites."
      ],
      [
        "challenge an inference",
        "cuestionar una inferencia",
        "The reviewer chose to ___ rather than reject all the findings.",
        "reach a consensus",
        "state an assumption",
        "El revisor decidió cuestionar una inferencia en lugar de rechazar todos los hallazgos.",
        "Challenge an inference cuestiona la conclusión derivada."
      ],
      [
        "reach a consensus",
        "alcanzar un consenso",
        "The panel could not ___ on the interpretation.",
        "account for variation",
        "draw a conclusion",
        "El panel no pudo alcanzar un consenso sobre la interpretación.",
        "Consensus es un acuerdo general."
      ]
    ]
  ],
  [
    "formal-register",
    "B2",
    "Formal correspondence",
    "Elegir expresiones precisas de registro profesional.",
    [
      [
        "acknowledge receipt",
        "acusar recibo",
        "Please ___ of the attached documents.",
        "seek clarification",
        "request an extension",
        "Por favor, acusa recibo de los documentos adjuntos.",
        "Acknowledge receipt confirma recepción."
      ],
      [
        "seek clarification",
        "solicitar una aclaración",
        "I am writing to ___ regarding the revised terms.",
        "provide an update",
        "submit a request",
        "Me pongo en contacto para solicitar una aclaración sobre las condiciones revisadas.",
        "Seek clarification es una petición formal de información."
      ],
      [
        "request an extension",
        "solicitar una prórroga",
        "We would like to ___ until next Monday.",
        "acknowledge receipt",
        "raise an objection",
        "Quisiéramos solicitar una prórroga hasta el próximo lunes.",
        "Extension amplía un plazo."
      ],
      [
        "provide an update",
        "proporcionar una actualización",
        "Could you ___ on the current status?",
        "request an extension",
        "acknowledge receipt",
        "¿Podría proporcionar una actualización sobre el estado actual?",
        "Provide an update on something."
      ],
      [
        "submit a request",
        "presentar una solicitud",
        "Please ___ through the designated form.",
        "seek clarification",
        "acknowledge receipt",
        "Por favor, presenta una solicitud a través del formulario indicado.",
        "Submit indica entregar formalmente."
      ],
      [
        "in accordance with",
        "de conformidad con",
        "The change was made ___ the agreed procedure.",
        "in spite of",
        "regardless of",
        "El cambio se realizó de conformidad con el procedimiento acordado.",
        "In accordance with indica conformidad."
      ],
      [
        "subject to approval",
        "sujeto a aprobación",
        "The proposed date is ___.",
        "without delay",
        "beyond dispute",
        "La fecha propuesta está sujeta a aprobación.",
        "Subject to approval expresa una condición."
      ],
      [
        "at your earliest convenience",
        "en cuanto le sea posible",
        "Please reply ___.",
        "by no means",
        "on the contrary",
        "Por favor, responda en cuanto le sea posible.",
        "Es una fórmula cortés sin fecha límite concreta."
      ]
    ]
  ],
  [
    "phrasal-precision",
    "B2",
    "Multi-word verbs in context",
    "Usar verbos de varias palabras con sus complementos adecuados.",
    [
      [
        "put forward",
        "proponer",
        "The committee will ___ a revised proposal.",
        "put off",
        "turn down",
        "El comité propondrá una propuesta revisada.",
        "Put forward significa presentar una propuesta."
      ],
      [
        "put off",
        "posponer",
        "They decided to ___ the meeting until Tuesday.",
        "carry out",
        "bring about",
        "Decidieron posponer la reunión hasta el martes.",
        "Put off expresa aplazar."
      ],
      [
        "bring about",
        "provocar (un cambio)",
        "The policy aims to ___ lasting improvements.",
        "turn down",
        "look into",
        "La política pretende provocar mejoras duraderas.",
        "Bring about significa causar."
      ],
      [
        "look into",
        "investigar",
        "We will ___ the reported discrepancy.",
        "put off",
        "bring about",
        "Investigaremos la discrepancia comunicada.",
        "Look into + asunto investigado."
      ],
      [
        "turn down",
        "rechazar",
        "The board may ___ the proposal if costs rise.",
        "put forward",
        "bring about",
        "El consejo puede rechazar la propuesta si aumentan los costes.",
        "Turn down expresa rechazo."
      ],
      [
        "follow up on",
        "hacer seguimiento de",
        "I'll ___ the unresolved request tomorrow.",
        "rule out",
        "put off",
        "Haré seguimiento de la solicitud sin resolver mañana.",
        "Follow up on implica retomar un asunto."
      ],
      [
        "come up with",
        "idear",
        "We need to ___ a practical solution.",
        "turn down",
        "look into",
        "Necesitamos idear una solución práctica.",
        "Come up with + idea o solución."
      ],
      [
        "fall through",
        "fracasar (un plan)",
        "If the arrangement falls apart, the deal may ___.",
        "carry out",
        "come up with",
        "Si el acuerdo se desmorona, la operación puede fracasar.",
        "Fall through es intransitivo en este sentido."
      ]
    ]
  ]
];

export const lexicalPacks=[...originalLexicalPacks,...extraLexicalPacks,...finalLexicalPacks];
