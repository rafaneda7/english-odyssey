// Preserve both established flashcard schedules and the bank's retrieval schedule.
const DAY=86400000;
export function nextLegacyReview(old,remembered,now=Date.now()){
 const box=remembered?Math.min(6,(old??{box:0}).box+1):0;
 return {box,due:now+(remembered?[0,1,3,7,14,30,60][box]*DAY:600000)};
}
export function nextRichReview(old,remembered,now=Date.now()){
 const box=Number.isInteger(old?.box)&&old.box>=0&&old.box<=6?old.box:0;
 const newBox=remembered?Math.min(box+1,6):0;
 return {box:newBox,due:now+[1,3,7,14,30,60,60][newBox]*DAY};
}
export function validAttempt(r){return r&&Number.isSafeInteger(r.attempts)&&r.attempts>0&&typeof r.last==='boolean';}
export function taskReviewStatus(r,now=Date.now()){
 const attempted=validAttempt(r),at=Number.isFinite(r?.at)?Math.min(r.at,now):0;
 const interval=attempted&&r.last===true?Math.min(14,3+Math.max(0,Number.isSafeInteger(r.correct)?r.correct-1:0)*2):1;
 const due=at+interval*DAY;
 return {status:!attempted?'new':r.last===false?'retry':due<=now?'review':'recent',due,at};
}
export function isCardDue(card,now=Date.now()){return !!card&&Number.isFinite(card.due)&&card.due<=now;}
