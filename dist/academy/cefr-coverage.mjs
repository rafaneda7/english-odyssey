// Editorial evidence register, supplementary to the six primary examples per stage.
// Scale names are CEFR search targets, not claims that a task satisfies every descriptor.
export const supplementaryEvidence=[
 ['Pre-A1','extended-signs-building-r1','Reading for orientation','Reconocer la entrada abierta en un aviso.','controlled'],
 ['Pre-A1','skills-classroom-kit-l1','Understanding an interlocutor','Seguir una indicación breve sobre un objeto.','guided'],
 ['Pre-A1','skills-name-badge-p1','Notes, messages and forms','Rellenar una ficha personal elemental.','self'],
 ['Pre-A1','production-objects-places-p6','Obtaining goods and services','Pedir un lápiz y agradecer.','guided'],
 ['Pre-A1','pronunciation-short-long-i-s1','Phonological control','Practicar contraste de vocales con modelo.','partial'],
 ['A1','culture-film-programme-r3','Reading for orientation','Localizar precios y calcular una entrada combinada.','controlled'],
 ['A1','production-daily-messages-p4','Online conversation and discussion','Responder a una invitación en un chat ficticio.','guided'],
 ['A1','dialogue-bus-help-s2','Asking for clarification','Confirmar una indicación de transporte.','guided'],
 ['A1','production-home-neighbourhood-p6','Sustained monologue: giving information','Explicar dos indicaciones para llegar a una panadería.','self'],
 ['A1','pronunciation-fricatives-th-s1','Phonological control','Practicar contraste consonántico.','partial'],
 ['A2','extended-recipe-swap-r1','Reading instructions','Identificar el siguiente ingrediente en una receta.','controlled'],
 ['A2','production-social-stories-p4','Creative writing','Recomendar una obra sin revelar su final.','self'],
 ['A2','production-travel-problems-p1','Online conversation and discussion','Responder al alojamiento sobre una llegada tardía.','guided'],
 ['A2','production-travel-problems-p8','Compensating','Reformular una ruta que no se ha entendido.','guided'],
 ['A2','dialogue-hotel-issue-s1','Obtaining goods and services','Comunicar una incidencia de alojamiento.','guided'],
 ['B1','production-team-handover-p6','Asking for clarification','Pedir aclaración sobre responsable y fecha.','guided'],
 ['B1','skills-job-experience-p2','Interviewing and being interviewed','Responder con situación, acción y resultado.','guided'],
 ['B1','production-team-handover-p2','Online conversation and discussion','Pedir información en un hilo de trabajo simulado.','guided'],
 ['B1','culture-nature-trail-w1','Relaying specific information in writing','Comunicar cambios y precauciones de una ruta.','self'],
 ['B1','production-community-solutions-p3','Collaborating to construct meaning','Reformular dos opiniones y proponer compromiso.','partial'],
 ['B1+','dialogue-evidence-briefing-s1','Sustained monologue: giving information','Comunicar cifras con una limitación.','self'],
 ['B1+','production-negotiation-brief-p3','Goal-oriented online transactions and collaboration','Aclarar alcance en un hilo simulado.','guided'],
 ['B1+','dialogue-group-disagreement-s1','Facilitating collaborative interaction with peers','Moderar intereses contrapuestos.','partial'],
 ['B1+','skills-digital-check-p1','Processing text in writing','Distinguir afirmación, dato y limitación.','self'],
 ['B1+','culture-music-review-w1','Expressing a personal response to creative texts','Valorar una interpretación musical.','partial'],
 ['B2','culture-unreliable-narrator-r4','Reading as a leisure activity','Identificar omisión significativa en un relato.','controlled'],
 ['B2','extended-news-framing-r1','Reading for information and argument','Comparar la perspectiva de dos titulares.','controlled'],
 ['B2','production-formal-resolution-p3','Goal-oriented online transactions and collaboration','Confirmar acuerdos y dependencias en un hilo simulado.','guided'],
 ['B2','dialogue-research-interview-s2','Interviewing and being interviewed','Responder a una objeción sobre incertidumbre.','guided'],
 ['B2','culture-science-communication-w1','Processing text in writing','Adaptar información científica a una audiencia general.','self']
];
export const evidenceModes={controlled:'Respuesta controlada',guided:'Simulación guiada',self:'Producción autoevaluada',partial:'Práctica parcial'};
export const coverageGaps=[
 ['All stages','Authentic interaction','Sin interlocutor real ni turnos imprevisibles; validar con pareja/docente.'],
 ['All stages','Phonological control','TTS y grabadora no acreditan inteligibilidad, prosodia ni reconocimiento de voz.'],
 ['Pre-A1','Relaying specific information in writing','El aviso es textual; falta validar con apoyo ilustrado.'],
 ['A1–B2','Online conversation and discussion','Hilos estáticos, sin intercambio real, colaboración simultánea o respuesta imprevista.'],
 ['A2–B2','Explaining data in speech / writing','Existen datos en textos; no se ha verificado interpretación de gráficos y tablas complejos.'],
 ['B1–B2','Mediating concepts / communication','Simulaciones de acuerdos; falta observación de facilitación de grupos reales.'],
 ['All stages','Plurilingual and pluricultural competence','Ejemplos bilingües y temas culturales no acreditan adaptación intercultural.'],
 ['All stages','Difficulty and full descriptor coverage','Etiquetas editoriales; falta revisión de cada descriptor aplicable, muestras de alumnado y calibración.']
];
export function evidenceRegister(path,units){
 const index=new Map(units.flatMap(u=>u.tasks.map(t=>[t.id,{unit:u,task:t}])));
 const primary=path.flatMap(s=>s.evidence.map(([skill,id,scale,description])=>[s.level,id,scale,description,skill==='interaction'?'guided':skill==='mediation'&&s.level==='Pre-A1'?'partial':['writing','speaking','mediation'].includes(skill)?'self':'controlled']));
 return [...primary,...supplementaryEvidence].map(([level,id,scale,description,mode])=>{
  const e=index.get(id);if(!e||e.unit.level!==level||!Object.hasOwn(evidenceModes,mode))throw Error('Invalid evidence '+id);
  return {level,id,unitId:e.unit.id,taskSkill:e.task.skill,scale,description,mode,manual:e.task.grading==='human_or_self_rubric'};
 });
}
