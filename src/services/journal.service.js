import { StorageService } from './storage.service.js';
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const KEY = 'skin_journal_v1';
export const JournalService = {
 all(){ return StorageService.get(KEY) || {}; },
 get(date){ return this.all()[date] || {am:[],pm:[],notes:'',tags:[]}; },
 save(date,changes){ const all=this.all(); all[date]={...this.get(date),...changes}; if(!StorageService.set(KEY,all)) throw new Error('Storage full or unavailable'); return all[date]; },
 stats(today=new Date()){const all=this.all(); let am=0,pm=0; for(let i=0;i<28;i++){const d=new Date(today);d.setDate(d.getDate()-i);const e=all[dayKey(d)];if(e?.am?.length)am++;if(e?.pm?.length)pm++;}return {am,pm,percent:Math.round((am+pm)/56*100)};}
};
