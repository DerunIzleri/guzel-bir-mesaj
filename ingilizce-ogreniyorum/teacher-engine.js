import {LESSONS} from "./teacher-knowledge.js";
const norm=s=>String(s||"").toLocaleLowerCase("tr-TR").replace(/[’']/g,"").replace(/ı/g,"i").replace(/ş/g,"s").replace(/ğ/g,"g").replace(/ü/g,"u").replace(/ö/g,"o").replace(/ç/g,"c").replace(/\\s+/g," ").trim();
export function findLesson(question){
 const q=norm(question);
 let best=null,score=0;
 for(const item of LESSONS){let n=0;for(const p of item.patterns){const k=norm(p);if(q.includes(k))n+=k.length>12?3:2;}if(n>score){score=n;best=item;}}
 return score?best:null;
}
export function teach(question,level="A1"){
 const item=findLesson(question);if(!item)return null;
 let out=item.topic+"\\n\\nKural: "+item.rule+"\\n\\nÖrnekler:";
 for(const [en,tr] of item.examples)out+="\\n• "+en+"\\n  "+tr;
 out+="\\n\\nÖnemli fark: "+item.contrast;
 out+="\\n\\nSeviyen: "+level+". Mini alıştırma: Bu kalıpla kendi İngilizce cümleni yaz.";
 return out;
}
export const SYSTEM_PROMPT="You are a careful English teacher. Always answer the student's actual question first. Explain in clear Turkish at level "+ "LEVEL"+". Give correct English examples and Turkish translations. Never invent a translation. If the question is ambiguous, ask one short clarification question. For grammar, explain form, meaning, use, and a common mistake. Give one short exercise. When correcting an answer, quote the student's attempt, show the corrected sentence, and explain the exact error.";
