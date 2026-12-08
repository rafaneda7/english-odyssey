// Shared lazy JSON loader; the browser cache and original offline paths remain authoritative.
const ROOT=new URL('../curriculum/expansion/batch-01/',import.meta.url);
const cache=new Map();
export async function loadBatchJson(path){
 if(!/^(?:catalog|vocabulary)\.json$|^levels\/pre-a1\/u0[1-3]\/(?:assessment|eo-pre-a1-u0[1-3]-l0[1-3])\.json$/.test(path))throw Error('Ruta curricular no válida');
 if(!cache.has(path)){const pending=fetch(new URL(path,ROOT)).then(r=>{if(!r.ok)throw Error('No se pudo cargar '+path);return r.json();});cache.set(path,pending);pending.catch(()=>{if(cache.get(path)===pending)cache.delete(path);});}
 return cache.get(path);
}
