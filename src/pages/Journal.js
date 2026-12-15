import { RoutineAnalysis } from "../components/RoutineAnalysis.js";
import { JournalService as J, dayKey } from '../services/journal.service.js';
import { ProductService } from '../services/product.service.js';
import { Header } from '../components/Header.js';
import { BottomNav } from '../components/BottomNav.js';
import { ROUTES } from '../utils/constants.js';
const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tags=['Hydrated','Soothed','Redness','Breakout','Dryness','Irritation'];
const photo=p=>p.photo && /^data:image\/(jpeg|png|webp);base64,/i.test(p.photo)?`<img class="j-photo" src="${esc(p.photo)}" alt="">`:'<span class="j-photo j-placeholder"><i data-lucide="package"></i></span>';
export function Journal(){return {html:`<main class="j-screen"><div class="j-container">${Header()}<h1>Skin Journal</h1><p class="j-muted">A little progress, every day.</p><div id="j-content"></div></div>${BottomNav(ROUTES.JOURNAL)}</main>`,mount(root){
 const host=root.querySelector('#j-content');let selected=dayKey(),month=new Date(),tab='calendar',mode='',draft=[],products=[],search='',error='',notes='',chosenTags=[];let alive=true;
 const icons=()=>window.lucide?.createIcons();
 const label=d=>new Date(d+'T12:00:00').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
 const button=(action,text,cls='')=>`<button type="button" class="j-btn ${cls}" data-j="${action}">${text}</button>`;
 function render(){if(!alive)return;const entry=J.get(selected),all=J.all();let html='';
 if(mode==='am'||mode==='pm'){
 html=`<h2>${mode==='am'?'Morning':'Evening'} routine</h2><p class="j-muted">${label(selected)}</p><h3>Application order</h3>${draft.map((p,i)=>`<div class="j-product">${photo(p)}<div class="j-grow"><strong>${i+1}. ${esc(p.name)}</strong><small>${esc(p.brand)}</small></div>${button('up:'+i,'↑')}${button('down:'+i,'↓')}${button('remove:'+i,'×')}</div>`).join('')||'<p class="j-muted">Select your products below.</p>'}<h3>My products</h3><input id="j-search" placeholder="Search in my products..." value="${esc(search)}"><div id="j-products"></div>
${RoutineAnalysis(
    draft.map(item => {
        const current = products.find(p => p.id === item.id);
        return current || item;
    }),
    mode,
    selected
)}
<div class="j-actions">${button('cancel','Cancel')}${button('save','Save routine','j-primary')}</div>`;
 }else if(mode==='notes'){html=`<h2>Daily notes</h2><p class="j-muted">${label(selected)}</p><textarea id="j-notes" maxlength="1000" placeholder="How did your skin feel today?">${esc(notes)}</textarea><h3>Quick tags</h3><div class="j-tags">${tags.map(t=>button('tag:'+t,t,chosenTags.includes(t)?'j-selected':'')).join('')}</div><div class="j-actions">${button('cancel','Cancel')}${button('save-notes','Save notes','j-primary')}</div>`;
 }else{html=`<div class="j-tabs">${button('calendar','Calendar',tab==='calendar'?'j-primary':'')}${button('insights','Insights',tab==='insights'?'j-primary':'')}</div>`;
 if(tab==='insights'){const s=J.stats();html+=`<section class="j-card"><h2>Your routine consistency</h2><p class="j-muted">Last 28 days, including today</p><div class="j-stat">${s.percent}%</div><p>Morning routine: ${s.am} / 28 days</p><p>Evening routine: ${s.pm} / 28 days</p><p class="j-muted">Skin trends will be available after Skin Check-in.</p></section>`;}
 else{const y=month.getFullYear(),m=month.getMonth(),offset=(new Date(y,m,1).getDay()+6)%7,count=new Date(y,m+1,0).getDate();html+=`<section class="j-card"><div class="j-month">${button('prev','‹')}<strong>${month.toLocaleDateString('en-US',{month:'long',year:'numeric'})}</strong>${button('next','›')}</div><div class="j-calendar">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>`<small>${d}</small>`).join('')}${'<span></span>'.repeat(offset)}${Array.from({length:count},(_,i)=>{const k=dayKey(new Date(y,m,i+1)),e=all[k];return `<button class="j-day ${k===selected?'j-selected':''}" data-j="date:${k}" ${k>dayKey()?'disabled':''} aria-label="${label(k)}">${i+1}<span class="j-dots">${e?.am?.length?'●':''}${e?.pm?.length?'●':''}</span></button>`;}).join('')}</div></section><h2>${label(selected)}</h2>${['am','pm'].map(t=>`<section class="j-card"><div class="j-month"><h3><i data-lucide="${t==='am'?'sun':'moon'}"></i> ${t==='am'?'Morning':'Evening'} routine</h3><small>${entry[t].length?'✓ Completed':'Not logged yet'}</small></div><div class="j-thumbs">${entry[t].map(p=>photo(p)).join('')}</div>${button('edit:'+t,entry[t].length?'Edit routine':'Add routine','j-outline')}${entry[t].length?button('delete:'+t,'Delete','j-danger'):''}</section>`).join('')}<section class="j-card"><h3><i data-lucide="notebook-pen"></i> Daily notes</h3><p class="j-note">${esc(entry.notes)||'No notes yet.'}</p><div class="j-tags">${entry.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div>${button('edit:notes','Edit notes','j-outline')}</section>`;}}
 host.innerHTML=html+(error?`<p role="alert" class="j-danger">${esc(error)}</p>`:'');renderProducts();icons();}
 function renderProducts(){const el=host.querySelector('#j-products');if(!el)return;el.innerHTML=products.filter(p=>!['expired','finished'].includes(p.status)&&`${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(search.toLowerCase())).map(p=>`<div class="j-product">${photo(p)}<div class="j-grow"><strong>${esc(p.name)}</strong><small>${esc(p.brand)} · ${esc(p.category)}</small></div><button class="j-btn" data-j="add:${esc(p.id)}" ${draft.some(x=>x.id===p.id)?'disabled':''}>${draft.some(x=>x.id===p.id)?'✓':'+'}</button></div>`).join('')||'<p class="j-muted">No matching products.</p>';icons();}
 function input(e){if(e.target.id==='j-search'){search=e.target.value;renderProducts();}if(e.target.id==='j-notes')notes=e.target.value;}
 function click(e){const b=e.target.closest('[data-j]');if(!b||b.disabled)return;const [a,v]=b.dataset.j.split(':');error='';try{if(a==='calendar'||a==='insights')tab=a;else if(a==='prev'||a==='next')month=new Date(month.getFullYear(),month.getMonth()+(a==='prev'?-1:1),1);else if(a==='date')selected=v;else if(a==='edit'){mode=v;const entry=J.get(selected);draft=[...(entry[v]||[])];notes=entry.notes;chosenTags=[...entry.tags];search='';}else if(a==='cancel')mode='';else if(a==='add'){const p=products.find(p=>String(p.id)===v);if(p&&!draft.some(x=>x.id===p.id))draft.push({id:p.id,name:p.name,brand:p.brand,category:p.category,
ingredients:p.ingredients||"",
ingredientGroups:p.ingredientGroups||[],
keyIngredients:p.keyIngredients||[],
photo:p.photo||null});}else if(a==='remove')draft.splice(+v,1);else if(a==='up'||a==='down'){const i=+v,k=i+(a==='up'?-1:1);if(k>=0&&k<draft.length)[draft[i],draft[k]]=[draft[k],draft[i]];}else if(a==='save'){if(!draft.length)throw new Error('Select at least one product.');J.save(selected,{[mode]:draft});mode='';}else if(a==='delete'){if(confirm('Delete this routine?'))J.save(selected,{[v]:[]});}else if(a==='tag')chosenTags=chosenTags.includes(v)?chosenTags.filter(t=>t!==v):[...chosenTags,v];else if(a==='save-notes'){J.save(selected,{notes:notes.trim(),tags:chosenTags});mode='';}}catch(err){error=err.message;}render();}
 host.addEventListener('click',click);host.addEventListener('input',input);render();ProductService.getAll().then(p=>{products=p;render();}).catch(()=>{error='Unable to load products.';render();});return()=>{alive=false;host.removeEventListener('click',click);host.removeEventListener('input',input);};}};}
