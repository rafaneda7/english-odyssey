function reading(prompt, options, answer, hint, why) {
  return { kind: 'choice', prompt, options, answers: [answer], hint, why };
}

// Each document was written for the fictional world. The model is one possible reply.
export const transfer = {
  'Pre-A1': {
    title: 'La bolsa de Lina',
    genre: 'Nota de un pedido',
    text: 'Milo,\nTwo red apples, please.\nOne blue bag, please.\nThank you!\nLina',
    reading: reading(
      '¿Qué tiene que poner Milo en la bolsa azul?',
      ['Una manzana roja', 'Dos manzanas rojas', 'Dos manzanas verdes'],
      'Dos manzanas rojas',
      'Fíjate en las palabras que van delante de apples.',
      'Two red apples pide dos manzanas rojas. One blue bag pide una sola bolsa azul.'
    ),
    writing: {
      prompt: 'Escribe tu propio pedido para Milo. Salúdale, pide una o dos manzanas del color que elijas y dale las gracias.',
      starter: 'Hello! …',
      model: 'Hello! One green apple, please. Thank you!',
      checklist: [
        'He saludado a Milo.',
        'He escrito la cantidad y el color antes de apple o apples. Para dos manzanas he usado el plural.',
        'He pedido la fruta con please y he dado las gracias.'
      ]
    }
  },
  A1: {
    title: 'La barca del mediodía',
    genre: 'Horario del embarcadero',
    text: 'River boat\nMonday to Saturday\nMarket to Village: 9 am and 12 noon\nVillage to Market: 10 am and 1 pm\nNo boats on Sunday.',
    reading: reading(
      'Es sábado. Estás en la aldea a las nueve y media de la mañana. ¿Cuál es la próxima salida hacia el mercado?',
      ['12 noon', '9 am', '10 am'],
      '10 am',
      'Busca primero la línea que sale de Village.',
      'Desde Village salen barcos a las diez y a la una. A las nueve y media todavía llegas al de las diez.'
    ),
    writing: {
      prompt: 'Avisa a Lina del viaje del mediodía del viernes. Dile la hora, de dónde sale el barco y adónde va. Añade qué día no hay servicio. Escribe dos frases en inglés.',
      starter: 'On Friday, the boat leaves …',
      model: 'On Friday, the boat leaves the market at noon and goes to the village. There are no boats on Sunday.',
      checklist: [
        'He indicado que el viernes la barca sale del mercado y va a la aldea.',
        'He dado la hora con at noon, at midday o at twelve.',
        'He indicado que el domingo no hay servicio.'
      ]
    }
  },
  A2: {
    title: 'Dos caminos al valle',
    genre: 'Mensaje dejado en la posada',
    text: 'Lina,\nYesterday we took the river path. It was short, but the bridge was closed. We walked back to the inn. The hill path is longer, but its bridge is open. We’re going to take that path tomorrow. Can you come?\nMilo',
    reading: reading(
      '¿Por qué volvió ayer el grupo de Milo a la posada?',
      ['El puente del camino del río estaba cerrado.', 'El puente de la colina estaba cerrado.', 'El camino del río era más largo.'],
      'El puente del camino del río estaba cerrado.',
      'Distingue el camino que tomaron ayer del que planean tomar mañana.',
      'Ayer tomaron el camino corto del río y encontraron su puente cerrado. El puente abierto pertenece al camino de la colina.'
    ),
    writing: {
      prompt: 'Responde a Milo en tres frases. Cuéntale qué hiciste ayer, compara los dos caminos y dile si te unirás al grupo mañana.',
      starter: 'Yesterday I …',
      model: 'Yesterday I stayed at the inn. The hill path is longer than the river path. I’m going to take the hill path with you tomorrow.',
      checklist: [
        'He contado una acción de ayer usando un verbo en pasado.',
        'He comparado los caminos usando un comparativo y than.',
        'He explicado mi plan para mañana y Milo puede saber si voy con el grupo.'
      ]
    }
  },
  B1: {
    title: 'Los libros de la sala baja',
    genre: 'Correo a una persona voluntaria',
    text: 'Subject: Friday at the archive\nWe moved three boxes upstairs on Tuesday after rain came in through a window. I’ve checked the room every morning since then. The floor is dry today, but two boxes are still by the window. If water comes in again, we’ll need someone to move them. Could you check the room on Friday?\nMira',
    reading: reading(
      '¿Por qué pide Mira otra visita aunque hoy esté seco el suelo?',
      ['Las tres cajas de arriba todavía están mojadas.', 'Dos cajas siguen junto a la ventana por la que entró agua.', 'Nadie ha revisado la sala desde el martes.'],
      'Dos cajas siguen junto a la ventana por la que entró agua.',
      'Relaciona lo que pasó el martes con la posición de las cajas restantes.',
      'Mira ha revisado la sala a diario. Si vuelve a entrar agua, habrá que apartar las dos cajas que siguen junto a la ventana.'
    ),
    writing: {
      prompt: 'Contesta a Mira en tres o cuatro frases. Menciona alguna experiencia previa de ayuda, precisa cuándo ocurrió y explica qué harás el viernes si vuelve a entrar agua.',
      starter: 'I’ve helped with …',
      model: 'I’ve helped move books before. Last winter I carried three boxes upstairs at the village school. I can check the room on Friday. If water comes in, I’ll move the two boxes upstairs.',
      checklist: [
        'He presentado una experiencia con have + participio.',
        'He usado el pasado simple para dar un detalle de una ocasión terminada.',
        'Mi respuesta dice qué haré el viernes si vuelve a entrar agua.'
      ]
    }
  },
  'B1+': {
    title: 'El carro de las cinco',
    genre: 'Partes de guardia y mensaje del gremio',
    text: 'West gate, 5 pm — Lina\nI heard the bell and saw a covered cart pass through the gate. I couldn’t see who was driving.\n\nWest gate, 5 pm — Milo\nI heard the bell too. The road looked empty from the tower, but the roof above the gate blocked part of my view.\n\nMessage from the guild\nYou can borrow our tower key tomorrow if you return it by noon.',
    reading: reading(
      'Which sentence could go into the joint report?',
      ['Both guards knew who was driving the cart.', 'Milo had a clear view of the entire road.', 'Both heard the bell, but only Lina says she saw a cart.'],
      'Both heard the bell, but only Lina says she saw a cart.',
      'Distingue lo que vio cada persona de lo que ambas oyeron.',
      'Ambas personas oyeron la campana. Lina vio un carro y Milo tuvo una vista parcial de la carretera. Ninguno identificó a quien conducía.'
    ),
    writing: {
      prompt: 'Contesta al gremio en tres o cuatro frases. Resume una coincidencia entre los dos relatos y explica por qué las personas pudieron ver cosas distintas. Negocia quedarte la llave hasta la una y ofrece algo a cambio.',
      starter: 'Both guards …',
      model: 'Both guards heard the bell, but only Lina saw the cart. According to Milo, the roof blocked part of his view. Would you be willing to lend us the key until one? We can bring it to your office so you won’t have to collect it.',
      checklist: [
        'He dicho en qué coinciden los testimonios y he atribuido a Milo la explicación sobre su visibilidad.',
        'He pedido con cortesía ampliar el plazo hasta la una.',
        'He ofrecido una contrapartida concreta que el gremio puede aceptar o rechazar.'
      ]
    }
  },
  B2: {
    title: 'El ensayo del embarcadero',
    genre: 'Extracto del acta del consejo',
    text: 'For two weeks, traders arriving at the east gate could book a time slot. Average waiting time fell from twenty minutes to twelve. During the same period, however, the river was unusually low and fewer boats reached the gate. The west gate kept its usual system and recorded no waiting times. Two clerks reported working late to handle booking changes. The cost of their overtime is still unknown. Next month the council will vote on whether to extend the booking system to both gates.',
    reading: reading(
      'Which conclusion could the clerk defend using these minutes?',
      ['Recorded waits fell, but lower traffic makes it hard to credit the booking system alone.', 'The west gate’s figures confirm that booking accounted for the improvement.', 'The shorter waits have already covered the clerks’ overtime costs.'],
      'Recorded waits fell, but lower traffic makes it hard to credit the booking system alone.',
      'Comprueba qué se midió en cada puerta y qué cambió al mismo tiempo.',
      'En la puerta este coincidieron la prueba y la caída del tráfico. Faltan tiempos de la otra puerta y una cifra para las horas extra.'
    ),
    writing: {
      prompt: 'Escribe una recomendación de unas 55–80 palabras para el consejo. Cita una cifra, distingue el resultado observado de su posible causa y propón una prueba que ayude a decidir si extender el sistema. Incluye el coste que habría que medir.',
      starter: 'The figures show …',
      model: 'Average waits fell from twenty minutes to twelve at the east gate. The booking system may have helped, although fewer boats were arriving during the trial. I recommend keeping the trial at one gate for a month. Record both gates’ waiting times and boat numbers over the same period, and include the clerks’ overtime in the cost estimate. That would give the council a fairer comparison.',
      checklist: [
        'He citado una cifra del acta y he distinguido un resultado medido de una explicación posible.',
        'He formulado una recomendación y he explicado qué medición permitiría contrastarla.',
        'He considerado el coste de las horas extra antes de recomendar una extensión permanente.'
      ]
    }
  }
};
