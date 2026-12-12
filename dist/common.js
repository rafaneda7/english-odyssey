const icons = {
 book:'M3 5q4-2 9 1v14q-5-3-9-1z M21 5q-4-2-9 1v14q5-3 9-1z',
 compass:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z M16.5 7.5l-3 6-6 3 3-6z',
 sword:'M4 20l5-5 M5 13l6 6 M8 14L18 4l3-1-1 4-10 10',
 bag:'M6 8h12l2 11q0 2-2 2H6q-2 0-2-2z M9 8V6a3 3 0 1 1 6 0v2 M9 13h6',
 star:'m12 2 2.7 6.5 7 .7-5.3 4.7 1.5 6.9-5.9-3.5-5.9 3.5 1.5-6.9L2.3 9.2l7-.7z',
 map:'m2 6 6-3 8 3 6-3v15l-6 3-8-3-6 3z M8 3v15 M16 6v15',
 feather:'M4 21l11-11 M7 17q-1-8 5-12 6-4 9-2 1 7-5 12-4 3-9 2z',
 sound:'M3 10h4l5-5v14l-5-5H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
 chart:'M4 20V4 M4 20h17 M8 16v-4 M13 16V7 M18 16v-7',
 target:'M21 12a9 9 0 1 1-9-9 M17 12a5 5 0 1 1-5-5 M12 12l8-8 M16 4h4v4',
 play:'m7 4 12 8-12 8z', check:'m4 12 5 5L20 6', clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z M12 7v6l4 2',
 chevron:'m9 5 7 7-7 7', down:'m6 9 6 6 6-6', back:'m15 5-7 7 7 7', flag:'M5 21V4q4-3 8 0t7-1v10q-4 3-8 0t-7 1',
 user:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0z M3 21a9 9 0 0 1 18 0',
 menu:'M3 6h18 M3 12h18 M3 18h18', close:'m5 5 14 14 M19 5 5 19', search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0z M15 15l6 6',
 moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12z', key:'M14 11a5 5 0 1 1 5-5 5 5 0 0 1-5 5z M11 10l-8 8v3h3v-3h3v-3',
 headphones:'M3 15v-3a9 9 0 0 1 18 0v3 M3 13h4v7H5q-2 0-2-2z M21 13h-4v7h2q2 0 2-2z',
 scroll:'M5 4h12a3 3 0 0 1 3 3v2h-5 M6 4a3 3 0 0 1 3 3v9h9v2a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-1 M9 12h6',
 spark:'m12 2 2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z',
 return:'M20 5v7a3 3 0 0 1-3 3H4 M8 11l-4 4 4 4', save:'M4 3h13l4 4v14H3V3z M7 3v6h9V3 M7 21v-8h10v8',
 mic:'M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0z M5 11v1a7 7 0 0 0 14 0v-1 M12 19v3 M8 22h8'
};
export const icon=(name,size=20)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+(icons[name]||icons.spark)+'"/></svg>';
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// The current catalogue uses English titles in these collections. Only mark an
// exact title or its prefix, keeping Spanish instructions in the page language.
export function guidedText(item, text) {
  const title = item.title;
  const collection = item.route?.split('/')[0];
  const english = ['gramatica','tiempo','tense-labs','everyday','banco'].includes(collection);
  if (!english || !title || title.startsWith('Comprobación ') ||
      (text !== title && !text?.startsWith(title + ' — '))) return esc(text);
  return '<span lang="en">' + esc(title) + '</span>' + esc(text.slice(title.length));
}

export const main=()=>document.querySelector('main');
export function go(route){if(location.hash==='#'+route) window.dispatchEvent(new Event('hashchange')); else location.hash=route;}
export function toast(text){const t=document.querySelector('#toast');t.textContent=text;t.classList.add('shown');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('shown'),3400);}
export function openModal(content){const d=document.querySelector('#modal');d.innerHTML='<button aria-label="Cerrar" class="close" data-dismiss>'+icon('close')+'</button>'+content;const heading=d.querySelector('h2,h3');if(heading){heading.id='dialog-title';d.setAttribute('aria-labelledby',heading.id);}else d.removeAttribute('aria-labelledby');if(!d.open)d.showModal();else d.querySelector('[data-dismiss]').focus?.();d.querySelector('[data-dismiss]').onclick=()=>d.close();d.onclick=e=>{if(e.target===d){const box=d.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)d.close();}};return d;}
export const crumb=(label,parent='Inicio',to='inicio')=>'<div class="crumb"><a href="#'+to+'">'+esc(parent)+'</a>'+icon('chevron',13)+'<span>'+esc(label)+'</span></div>';
export const bar=(value,total)=>'<span class="meter" role="meter" aria-label="Progreso" aria-valuemin="0" aria-valuemax="'+total+'" aria-valuenow="'+value+'"><i style="width:'+Math.min(100,Math.round(100*value/(total||1)))+'%"></i></span>';
export function normalize(s){return String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’‘']/g,'').replace(/[^a-z0-9]+/g,' ').trim();}
