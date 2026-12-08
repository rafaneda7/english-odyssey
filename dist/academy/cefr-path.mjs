// Representative CEFR evidence and suggested sequence, not a proficiency certificate.
export const cefrPath=[
 {level:'Pre-A1',goal:'Identificar datos básicos, objetos y mensajes muy breves.',modules:['skills-register','skills-name-badge','skills-classroom-kit','skills-family-card','dialogue-gate-check','culture-workshop-board'],evidence:[
 ['reading','skills-register-r1','Reading for orientation','Identificar un nombre en una ficha.'],
 ['listening','skills-register-l1','Overall oral comprehension','Reconocer un nombre en un mensaje breve.'],
 ['writing','skills-register-p1','Overall written production','Escribir datos personales elementales.'],
 ['speaking','skills-register-p2','Overall oral production','Presentarse con datos sencillos.'],
 ['interaction','dialogue-gate-check-s1','Conversation','Responder a un saludo en una simulación.'],
 ['mediation','culture-workshop-board-w1','Relaying specific information in writing','Transmitir horarios y salas de un aviso a Lina.']],transfer:['expansion/misiones/lina','Misiones de Lina: letras y datos básicos']},
 {level:'A1',goal:'Comunicar rutinas, lugares, horarios y necesidades inmediatas.',modules:['skills-home-routine','skills-daily-schedule','skills-new-flat','skills-weather-clothes','dialogue-bakery-order','culture-train-options'],evidence:[
 ['reading','skills-home-routine-r1','Reading for orientation','Localizar información de vivienda.'],
 ['listening','skills-home-routine-l1','Overall oral comprehension','Comprender ubicación de un objeto.'],
 ['writing','skills-home-routine-p1','Creative writing','Describir espacios y hábitos.'],
 ['speaking','skills-home-routine-p2','Sustained monologue: describing experience','Describir una rutina breve.'],
 ['interaction','dialogue-bakery-order-s1','Obtaining goods and services','Pedir comida y preguntar el precio.'],
 ['mediation','culture-train-options-w1','Relaying specific information in writing','Transmitir un cambio de tren a un compañero.']],transfer:['leccion/kingdom-timetable','Aplicar horarios en el reino']},
 {level:'A2',goal:'Relatar experiencias y resolver situaciones cotidianas.',modules:['skills-travel-change','skills-weekend-message','skills-event-invitation','skills-community-services','dialogue-appointment-change','culture-community-garden'],evidence:[
 ['reading','skills-travel-change-r1','Reading for information and argument','Identificar motivo de una cancelación.'],
 ['listening','skills-travel-change-l1','Understanding audio recordings','Identificar la alternativa de transporte.'],
 ['writing','skills-travel-change-p1','Creative writing','Explicar un cambio de viaje.'],
 ['speaking','skills-travel-change-p2','Overall oral production','Explicar un problema y pedir una alternativa.'],
 ['interaction','dialogue-appointment-change-s1','Obtaining goods and services','Simular un cambio de cita.'],
 ['mediation','culture-community-garden-w1','Relaying specific information in writing','Transmitir instrucciones a un voluntario.']],transfer:['leccion/valley-crossing','Aplicar planes en el valle']},
 {level:'B1',goal:'Producir mensajes conectados, narrar y justificar propuestas.',modules:['skills-team-message','skills-job-experience','skills-volunteer-project','skills-travel-disruption','dialogue-shift-briefing','culture-oral-history'],evidence:[
 ['reading','skills-team-message-r1','Reading for information and argument','Interpretar tareas completadas.'],
 ['listening','skills-team-message-l1','Understanding audio recordings','Identificar una responsabilidad pendiente.'],
 ['writing','skills-team-message-p1','Correspondence','Redactar un mensaje de coordinación.'],
 ['speaking','skills-team-message-p2','Sustained monologue: giving information','Explicar una incidencia.'],
 ['interaction','dialogue-shift-briefing-s1','Goal-oriented co-operation','Solicitar aclaración en una simulación.'],
 ['mediation','culture-oral-history-w1','Processing text in writing','Resumir un testimonio y contrastar hechos.']],transfer:['leccion/city-floodgate','Aplicar condiciones en la ciudad']},
 {level:'B1+',goal:'Consolidar B1 con negociación, fuentes y precisión antes de B2.',modules:['skills-complaint-resolution','skills-project-status','skills-team-negotiation','skills-digital-check','dialogue-scope-meeting','culture-heritage-display'],evidence:[
 ['reading','skills-complaint-resolution-r1','Reading correspondence','Identificar una solicitud.'],
 ['listening','skills-complaint-resolution-l1','Understanding audio recordings','Reconocer una condición de devolución.'],
 ['writing','skills-complaint-resolution-p1','Correspondence','Redactar una reclamación razonada.'],
 ['speaking','skills-complaint-resolution-p2','Sustained monologue: putting a case','Justificar una preferencia.'],
 ['interaction','dialogue-scope-meeting-s1','Goal-oriented co-operation','Negociar una entrega por fases.'],
 ['mediation','culture-heritage-display-w1','Processing text in writing','Sintetizar fuentes y limitaciones.']],transfer:['leccion/highlands-agreement','Aplicar negociación en las tierras altas']},
 {level:'B2',goal:'Interpretar argumentos, justificar decisiones y comunicar matices.',modules:['skills-evidence-opinion','skills-evidence-argument','skills-public-debate','skills-formal-resolution','dialogue-committee-debate','culture-science-communication','capstone-citadel'],evidence:[
 ['reading','skills-evidence-opinion-r1','Reading for information and argument','Distinguir observación de conclusión.'],
 ['listening','skills-evidence-opinion-l1','Understanding audio recordings','Identificar una limitación.'],
 ['writing','skills-evidence-opinion-p1','Reports and essays','Argumentar usando datos y reservas.'],
 ['speaking','skills-evidence-opinion-p2','Sustained monologue: putting a case','Defender una recomendación.'],
 ['interaction','dialogue-committee-debate-s1','Formal discussion','Responder a una objeción en una simulación.'],
 ['mediation','capstone-citadel-w1','Processing text in writing','Sintetizar dos fuentes para un consejo.']],transfer:['leccion/citadel-council','Aplicar recomendaciones en la Ciudadela']}
];
export const evidenceLabels={reading:'Reading',listening:'Listening',writing:'Writing',speaking:'Speaking',interaction:'Interacción guiada',mediation:'Mediación'};
export function stageEvidence(stage,units,records={}){
 const byId=new Map(units.flatMap(u=>u.tasks.map(t=>[t.id,{task:t,unit:u}])));
 return stage.evidence.map(([skill,id,scale,description])=>{
  const entry=byId.get(id);if(!entry)throw Error('Missing evidence '+id);
  const r=records?.[id],attempted=Number.isSafeInteger(r?.attempts)&&r.attempts>0&&typeof r.last==='boolean',manual=entry.task.grading==='human_or_self_rubric';
  return {skill,id,scale,description,unitId:entry.unit.id,taskSkill:entry.task.skill,manual,status:!attempted?'new':r.last?(manual?'self':'correct'):'retry'};
 });
}
export function recommendStage(stage,units,records={}){
 const byId=new Map(units.map(u=>[u.id,u]));
 // Practice recommendations only: existing activities stay open.
 for(const id of stage.modules){
  const u=byId.get(id);if(!u)throw Error('Missing module '+id);
  if(u.tasks.some(t=>!(Number.isSafeInteger(records?.[t.id]?.attempts)&&records[t.id].attempts>0)))return {id,reason:'practice'};
 }
 const evidence=stageEvidence(stage,units,records);
 const weak=evidence.find(e=>e.status==='retry'||e.status==='new');
 return weak?{id:weak.unitId,reason:'review'}:{id:'checkpoint-'+stage.level,reason:'checkpoint'};
}
