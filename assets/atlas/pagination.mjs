const tr=value=>globalThis.DorrI18n?.t(value)??value,format=(text,data)=>globalThis.DorrI18n?.format(text,data)??text.replace(/\{(\w+)\}/g,(_,key)=>data[key]);
// Only the current slice is mounted. The canonical data arrays remain untouched.
export function createAtlasPagination({bookMode,onChange}){
 const states=new Map();
 function paint(state){
  const pages=Math.max(1,Math.ceil(state.items.length/state.size));state.page=Math.max(0,Math.min(state.page,pages-1));
  const slice=state.items.slice(state.page*state.size,(state.page+1)*state.size);state.container.innerHTML=slice.map(state.render).join('');globalThis.DorrI18n?.translateTree(state.container);
  if(bookMode)state.container.querySelectorAll('details').forEach(node=>node.open=true);
  if(!state.nav){const nav=document.createElement('nav');nav.className='atlas-pagination';nav.setAttribute('aria-label',state.label+'分页');const prev=document.createElement('button'),next=document.createElement('button'),count=document.createElement('output');prev.type=next.type='button';prev.textContent='← '+tr('上一页');next.textContent=tr('下一页')+' →';prev.addEventListener('click',()=>setPage(state.id,state.page-1));next.addEventListener('click',()=>setPage(state.id,state.page+1));nav.append(prev,count,next);state.container.after(nav);state.nav=nav;state.prev=prev;state.next=next;state.count=count;}
  state.nav.hidden=state.items.length===0;state.prev.disabled=state.page===0;state.next.disabled=state.page===pages-1;state.count.textContent=format('{page} / {total} 页 · {count} 项',{page:state.page+1,total:pages,count:state.items.length});
  state.afterRender?.(slice);onChange?.({section:state.id,page:state.page,total:pages,items:state.items.length,title:state.label});
 }
 function show(id,items,options){
  let state=states.get(id);const signature=items.map(item=>options.key?.(item)??item.id).join('|');
  if(!state){state={id,page:0};states.set(id,state);}if(state.signature!==signature)state.page=0;
  Object.assign(state,options,{items,signature});paint(state);return state;
 }
 function setPage(id,index){const state=states.get(id);if(!state)return false;state.page=index;paint(state);return true;}
 function reveal(id,key){const state=states.get(id);if(!state)return false;const index=state.items.findIndex(item=>(state.key?.(item)??item.id)===key);if(index<0)return false;state.page=Math.floor(index/state.size);paint(state);return true;}
 function clear(id,container){container.replaceChildren();const state=states.get(id);if(state?.nav)state.nav.hidden=true;}
 return {show,setPage,reveal,clear,states};
}
