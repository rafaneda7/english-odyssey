// R3 editorial overlay only. Exact module IDs or documented family conventions; never mutate runtime.
export const thematicModules={
 identity:'first-hello skills-register skills-name-badge dialogue-gate-check production-personal-card application-basic-questions'.split(' '),
 relations:'kingdom-neighbours skills-family-card lex-feelings lex-emotional-nuance application-possessive-reference'.split(' '),
 routines:'kingdom-timetable skills-home-routine skills-daily-schedule skills-new-flat skills-weather-clothes production-home-neighbourhood lex-basic-actions lex-home-objects lex-daily-chores lex-calendar-phrases lex-weather-details lex-kitchen-equipment lex-digital-routines lex-clothes-details'.split(' '),
 shopping:'colours-and-numbers market-please cafe returns extended-market-list extended-recipe-swap dialogue-guild-supplies dialogue-bakery-order dialogue-parcel-counter dialogue-service-complaint lex-food-measures lex-shop-details lex-ingredients lex-customer-support'.split(' '),
 work:'work skills-classroom-kit skills-team-message skills-job-experience skills-project-status extended-school-exchange culture-workshop-board culture-apprentice-journey dialogue-library-help dialogue-shift-briefing dialogue-feedback-meeting dialogue-scope-meeting production-team-handover production-negotiation-brief lex-classroom-tools lex-workplace-collocations lex-project-language lex-education-collocations lex-work-communication lex-workplace-idioms lex-professional-writing lex-academic-process'.split(' '),
 travel:'find-the-well valley-crossing directions travel skills-travel-change skills-travel-disruption extended-signs-building culture-park-map culture-train-options culture-bike-hire culture-nature-trail dialogue-hall-locations dialogue-bus-help dialogue-hotel-issue production-travel-problems lex-positions-extra lex-transport-parts lex-journey-changes lex-hotel-stay lex-travel-phrasals lex-travel-landmarks'.split(' '),
 health:'appointments dialogue-appointment-change skills-community-services extended-club-notice extended-lost-property culture-pet-tags culture-sports-centre lex-body lex-wellbeing lex-animals lex-city-services lex-sports-hobbies lex-household-repairs lex-personal-items lex-basic-descriptions production-objects-places'.split(' '),
 past:'valley-footprints city-witness highlands-accounts skills-weekend-message production-social-stories culture-oral-history culture-heritage-display'.split(' '),
 future:'skills-event-invitation production-daily-messages lex-risk-planning'.split(' '),
 argument:'city-floodgate highlands-agreement citadel-evidence citadel-council skills-complaint-resolution skills-evidence-opinion skills-volunteer-project skills-digital-check skills-team-negotiation skills-evidence-argument skills-public-debate skills-formal-resolution extended-repair-brief extended-energy-choice extended-volunteer-conflict extended-data-privacy extended-news-framing culture-community-garden culture-repair-cafe culture-music-review culture-unreliable-narrator culture-urban-shade culture-science-communication dialogue-group-disagreement dialogue-evidence-briefing dialogue-committee-debate dialogue-research-interview dialogue-formal-escalation production-community-solutions production-evidence-summary production-argument-lab production-formal-resolution lex-negotiation-language lex-evidence-lexicon lex-formal-register lex-environment-language lex-argument-language lex-public-policy lex-creative-arts lex-nature-landscape lex-literary-language lex-media-literacy capstone-citadel'.split(' '),
 culture:'culture-film-programme culture-photo-exhibition extended-museum-visit'.split(' ')
};
export const tenseIds=['present-simple','past-simple','future-simple','present-continuous','past-continuous','future-continuous','present-perfect','past-perfect','future-perfect','present-perfect-continuous','past-perfect-continuous','future-perfect-continuous'];
// Grammar and vocabulary here are module-level suggested preparation, not per-item mastery requirements.
export const grammarLinks={
 identity:['alphabet-phonics','writing-basics','to-be','pronouns','numbers-dates-time'],
 relations:['to-be','pronouns','nouns-plurals','adjectives-adverbs'],
 routines:['present-simple','present-continuous','adjectives-adverbs','prepositions'],
 shopping:['articles-determiners','nouns-plurals','modals','numbers-dates-time'],
 work:['present-simple','questions-there-have','modals','prepositions'],
 travel:['prepositions','questions-there-have','modals','adjectives-adverbs'],
 health:['to-be','modals','questions-there-have'],
 past:['past-simple','past-continuous','present-perfect','auxiliaries-short-answers'],
 future:['future-simple','to-be','prepositions'],
 argument:['connectors-conditionals','modals-deduction','relative-clauses'],
 culture:['numbers-dates-time','prepositions']
};
export const proposals=[
 {id:'R3-PROP-001',taskId:'production-personal-card-p7',field:'prompt',before:'My identity and everyday details — Pregunta cómo se llama otra persona y despídete.',after:'My identity and everyday details — Pregunta cómo se llama otra persona, agradece su respuesta y despídete.',reason:'La rúbrica exige agradecimiento sin que la consigna lo pida explícitamente. Alinea la consigna con los tres criterios existentes.',impact:'No cambiar modelo, rúbrica ni puntos; cambia la exigencia visible. Los intentos previos siguen siendo históricos; no recalificar. No hay audio específico en el objeto.',test:'Aprobar cambio por separado; comprobar prompt exacto, rúbrica y modelo idénticos, ID y guardado v1, nueva huella de objetos autorizada.'},
 {id:'R3-PROP-002',taskId:'skills-family-card-p1',field:'rubric',before:['Presenta dos personas.','Identifica sus relaciones.','Incluye al menos un nombre.'],after:['Presenta dos personas en tres frases.','Identifica sus relaciones.','Incluye al menos un nombre.'],reason:'La consigna pide tres frases pero ningún criterio lo exige expresamente. Revisar si la longitud es objetivo real o solo orientación; esta propuesta conserva la consigna.',impact:'Cambio potencial en evaluación autoevaluada; requiere decisión específica sobre criterio, no cambia número de puntos. Historial no recalificado. No tocar audio ni modelos.',test:'Validar contra producciones de dos y tres frases con revisión humana; comprobar rúbrica, passPoints, ID, historial y baseline aprobada.'}
];

// Targeted source inspection of every non-listening historical lesson item (position stays immutable).
// The labels describe the elicited response, not a new runtime skill or demonstrated proficiency.
const legacyReview={
 'first-hello':[['controlled-recognition','Seleccionar saludo adecuado a la hora.'],['vocabulary','Recuperar name en la fórmula de presentación.'],['controlled-recognition','Reconocer la pregunta por el nombre.']],
 'colours-and-numbers':[['reading','Identificar una cantidad y color en una etiqueta escrita.'],['vocabulary','Escribir five a partir de la cantidad.'],['grammar','Elegir orden cantidad + adjetivo + nombre.']],
 'find-the-well':[['reading','Interpretar una indicación escrita de dirección.'],['vocabulary','Recuperar left en una instrucción.'],['reading','Identificar ubicación next to en una nota.']],
 'market-please':[['controlled-recognition','Seleccionar pedido cortés con cantidad y color.'],['grammar','Ordenar cuatro palabras del pedido.'],['controlled-recognition','Elegir fórmula de agradecimiento.']],
 'kingdom-neighbours':[['grammar','Elegir concordancia de be y artículo de profesión.'],['grammar','Completar be en plural.'],['grammar','Elegir inversión de be en pregunta directa.']],
 'kingdom-timetable':[['reading','Interpretar frecuencia en un cartel.'],['grammar','Completar tercera persona de start.'],['grammar','Elegir pregunta con does y verbo base.']],
 'valley-footprints':[['reading','Ordenar dos eventos a partir de un diario.'],['grammar','Recuperar base después de did.'],['grammar','Elegir pasado irregular con yesterday.']],
 'valley-crossing':[['reading','Interpretar una comparación de seguridad escrita.'],['grammar','Formar comparativo de short.'],['grammar','Elegir going to para plan decidido.']],
 'city-witness':[['reading','Interpretar experiencia sin fecha concreta.'],['grammar','Recuperar participio de see.'],['controlled-recognition','Elegir pregunta de seguimiento por una fecha.']],
 'city-floodgate':[['reading','Interpretar la consecuencia de una advertencia con unless.'],['grammar','Completar presente en cláusula if.'],['controlled-recognition','Elegir un informe que conserva la relación causal.']],
 'highlands-accounts':[['reading','Identificar coincidencia entre dos testimonios escritos.'],['vocabulary','Completar according to.'],['controlled-recognition','Elegir síntesis que conserva dos declaraciones.']],
 'highlands-agreement':[['reading','Interpretar una condición temporal en un acuerdo.'],['grammar','Completar be willing to con verbo base.'],['grammar','Elegir even if para resultado invariable.']],
 'citadel-evidence':[['controlled-recognition','Seleccionar hipótesis que respeta el límite de evidencia.'],['grammar','Formar participio pasivo de make.'],['grammar','Elegir estilo indirecto que mantiene la fecha original.']],
 'citadel-council':[['controlled-recognition','Seleccionar recomendación proporcional a prueba breve.'],['grammar','Completar despite con gerundio de be.'],['controlled-recognition','Elegir respuesta que reconoce objeción y propone acción.']]
};
export const targetedSkillReview=Object.fromEntries(Object.entries(legacyReview).flatMap(([module,items])=>items.map(([skill,objective],i)=>['inventory-legacy-'+module+'-'+[0,2,3][i],{skill,objective}])));
const sideReview={
 'eo-pre-a1-u01-l02':{2:['controlled-written-form','Escribir inicial mayúscula N.'],3:['speaking','Pronunciar E e I; autoevaluación de contraste.']},
 'eo-pre-a1-u01-l03':{1:['controlled-written-form','Escribir alias deletreado M-I-R-A.'],3:['controlled-written-form','Corregir alias con No y deletreo.']},
 'eo-pre-a1-u02-l02':{2:['vocabulary','Expresar cantidad sixteen.'],3:['controlled-recognition','Seleccionar corrección de cantidad 19.']},
 'eo-pre-a1-u02-l03':{1:['reading','Interpretar cantidad, color y objeto en etiqueta.'],2:['vocabulary','Distinguir light blue de dark blue.'],3:['speaking','Nombrar brown oralmente; autoevaluación.']},
 'eo-pre-a1-u03-l01':{1:['vocabulary','Identificar umbrella en pedido.'],2:['grammar','Escribir etiqueta con artículo y adjetivo.'],3:['reading','Interpretar an orange bag en encargo.']},
 'eo-pre-a1-u03-l02':{1:['grammar','Formar This is a ticket.'],2:['grammar','Formar That is a coin.'],3:['controlled-recognition','Elegir corrección con that para objeto lejano.']}
};
for(const [module,items] of Object.entries(sideReview))for(const [position,[skill,objective]] of Object.entries(items))targetedSkillReview['village-side-'+module+'-'+position]={skill,objective};
