// Side quests implement the original Batch 01 quest proposals; original JSON stays unchanged.
export const questSpecs=[
  [
    "eo-pre-a1-u01-l02",
    "lina",
    [
      [
        "listen",
        "Escucha la letra que pide Lina. Elige su ficha mayúscula.",
        "M",
        [
          "M",
          "N",
          "W"
        ],
        "La grabación dice M.",
        "M",
        "audio/alphabet/m-normal.mp3",
        "audio/alphabet/m-slow.mp3"
      ],
      [
        "write",
        "Nora llega al registro. Escribe su inicial en mayúscula.",
        "N",
        [],
        "Nora empieza por N."
      ],
      [
        "speaking",
        "Pronuncia E y después I en inglés. Escucha el modelo después de intentarlo.",
        "E / I",
        [],
        "En inglés, E suena /iː/ e I /aɪ/.",
        [
          "He pronunciado E con /iː/.",
          "He pronunciado I con /aɪ/."
        ]
      ]
    ]
  ],
  [
    "eo-pre-a1-u01-l03",
    "lina",
    [
      [
        "write",
        "Lina pregunta: How do you spell your name? Tu alias para este encargo es MIRA. Escribe sus cuatro letras separadas por guiones.",
        "M-I-R-A",
        [],
        "El alias tiene las letras M, I, R, A."
      ],
      [
        "listen",
        "Escucha el alias que deletrea Lina. En la ficha pone M-I-L-A. ¿Qué letra debe ocupar la tercera posición?",
        "R",
        [
          "R",
          "L",
          "N"
        ],
        "M-I-R-A tiene R en la tercera posición. Así localizas el error antes de escribir la corrección completa.",
        "M. I. R. A."
      ],
      [
        "write",
        "Lina pregunta: M-I-L-A? Corrige la letra equivocada escribiendo No, seguido del deletreo correcto.",
        "No, M-I-R-A",
        [],
        "No, M-I-R-A corrige L por R."
      ]
    ]
  ],
  [
    "eo-pre-a1-u02-l02",
    "market",
    [
      [
        "listen",
        "Escucha el pedido de Milo y selecciona la cantidad de bolsas.",
        "12",
        [
          "12",
          "10",
          "20"
        ],
        "Twelve significa doce.",
        "Twelve bags, please."
      ],
      [
        "write",
        "How many keys? Inventario: 🔑 🔑 🔑 🔑 · 🔑 🔑 🔑 🔑 · 🔑 🔑 🔑 🔑 · 🔑 🔑 🔑 🔑. Escribe la cantidad en inglés.",
        "sixteen",
        [],
        "Cuatro grupos de cuatro son dieciséis."
      ],
      [
        "choice",
        "Pedido escrito: nineteen apples. Milo pregunta: Nine apples? Selecciona la corrección.",
        "Nineteen apples.",
        [
          "Nineteen apples.",
          "Nine apples.",
          "Ninety apples."
        ],
        "Nineteen es 19, nine es 9 y ninety es 90."
      ]
    ]
  ],
  [
    "eo-pre-a1-u02-l03",
    "market",
    [
      [
        "choice",
        "Milo pide: Four purple bags. Selecciona la etiqueta correcta del lote.",
        "4 · purple · bags",
        [
          "4 · purple · bags",
          "4 · blue · bags",
          "5 · purple · bags"
        ],
        "Four purple bags significa cuatro bolsas moradas."
      ],
      [
        "choice",
        "Milo necesita light blue, no dark blue. Cambia la etiqueta.",
        "light blue",
        [
          "light blue",
          "dark blue",
          "brown"
        ],
        "Light blue significa azul claro."
      ],
      [
        "speaking",
        "La caja está etiquetada brown. Milo pregunta: What colour? Responde en voz alta.",
        "It's brown.",
        [],
        "Brown significa marrón.",
        [
          "He nombrado el color brown.",
          "Mi respuesta es comprensible."
        ]
      ]
    ]
  ],
  [
    "eo-pre-a1-u03-l01",
    "market",
    [
      [
        "choice",
        "Milo pide: An umbrella, please. Elige el objeto.",
        "umbrella",
        [
          "book",
          "umbrella",
          "envelope"
        ],
        "Umbrella es paraguas; an precede al sonido vocálico."
      ],
      [
        "write",
        "Escribe una etiqueta en inglés para una manzana roja (incluye artículo).",
        "a red apple",
        [],
        "El artículo precede al adjetivo red, que comienza por sonido consonántico."
      ],
      [
        "choice",
        "Entrega an orange bag.",
        "bolsa naranja",
        [
          "bolsa naranja",
          "naranja (fruta)",
          "bolsa roja"
        ],
        "Bag identifica el objeto; orange lo describe."
      ]
    ]
  ],
  [
    "eo-pre-a1-u03-l02",
    "lina",
    [
      [
        "write",
        "Tienes un billete en la mano. Lina pregunta: What is this? Responde con una frase completa.",
        "This is a ticket.",
        [],
        "This señala el billete cercano."
      ],
      [
        "write",
        "Hay una moneda en una mesa distante. Lina pregunta: What is that? Responde con una frase completa.",
        "That is a coin.",
        [],
        "That señala el referente distante."
      ],
      [
        "choice",
        "Lina señala la moneda distante: Is that a ticket? Corrige su identificación.",
        "No, that's a coin.",
        [
          "No, that's a coin.",
          "Yes, that's a ticket.",
          "No, this is a ticket."
        ],
        "No niega la identificación y that mantiene el referente distante."
      ]
    ]
  ]
];
