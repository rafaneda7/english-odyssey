const score = n => Number.isInteger(n) && n >= 0 && n <= 100;
export function readTenseResult(previous) {
  if (!previous || !score(previous.best) || !score(previous.last) || previous.last > previous.best || !Number.isSafeInteger(previous.runs) || previous.runs < 1) return null;
  return {best:previous.best,last:previous.last,runs:previous.runs};
}
export function nextTenseResult(previous,right,total) {
  if (!Number.isSafeInteger(total) || total < 1 || !Number.isSafeInteger(right) || right < 0 || right > total) throw new RangeError('Invalid practice score');
  const old=readTenseResult(previous), pct=Math.round(right*100/total);
  return {best:Math.max(old?.best??0,pct),last:pct,runs:Math.min(Number.MAX_SAFE_INTEGER,(old?.runs??0)+1)};
}
