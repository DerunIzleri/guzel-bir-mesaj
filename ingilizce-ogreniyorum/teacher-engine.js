import {LESSONS} from "./teacher-knowledge.js";
const norm=s=>String(s||"").toLocaleLowerCase("tr-TR").replace(/[’']/g,"").replace(/ı/g,"i").replace(/ş/g,"s").replace(/ğ/g,"g").replace(/ü/g,"u").replace(/ö/g,"o").replace(/ç/g,"c").replace(/\s+/g," ").trim();
export function findLesson(question){
 const q=norm(question);
 let best=null,score=0;
 for(const item of LESSONS){let n=0;for(const p of item.patterns){const k=norm(p);if(q.includes(k))n+=k.length>12?3:2;}if(n>score){score=n;best=item;}}
 return score?best:null;
}
export function teach(question,level="A1"){
 const item=findLesson(question);if(!item)return null;
 let out=item.topic+"\n\nKural: "+item.rule+"\n\nÖrnekler:";
 for(const [en,tr] of item.examples)out+="\n• "+en+"\n  "+tr;
 out+="\n\nÖnemli fark: "+item.contrast;
 out+="\n\nSeviyen: "+level+". Mini alıştırma: Bu kalıpla kendi İngilizce cümleni yaz.";
 return out;
}
export const SYSTEM_PROMPT="You are a careful English teacher. Always answer the student's actual question first. Explain in clear Turkish at level "+ "LEVEL"+". Give correct English examples and Turkish translations. Never invent a translation. If the question is ambiguous, ask one short clarification question. For grammar, explain form, meaning, use, and a common mistake. Give one short exercise. When correcting an answer, quote the student's attempt, show the corrected sentence, and explain the exact error.";

const ARTICLES=new Set(["a","an","the","my","your","his","her","our","their","this","that"]);
const ADJECTIVES=new Set(["red","blue","green","black","white","big","small","old","new","beautiful","long","short"]);
const NOUNS={airplane:"uçak",scarf:"eşarp/atkı",bed:"yatak",table:"masa",desk:"çalışma masası",book:"kitap",pen:"kalem",phone:"telefon",bag:"çanta",cat:"kedi",dog:"köpek",car:"araba",apple:"elma"};
const PREPS={on:"üzerinde (yüzeyle temas ederek)",over:"üstünde/üzerinde (üst tarafta; temas şart değil)",above:"üstünde (daha yukarıda)",under:"altında",in:"içinde",at:"-de/-da; belirli konumda",near:"yakınında",behind:"arkasında",beside:"yanında"};
export function explainSentenceStructure(sentence){
 const s=String(sentence||"").trim().replace(/^["'“”]+|["'“”]+$/g,"").replace(/[.!?]+$/,"");
 const m=s.match(/^(There is|There are)\s+(.+?)\s+(on|over|above|under|in|at|near|behind|beside)\s+(the|a|an|my|your|his|her|our|their)\s+(.+)$/i);
 if(!m)return null;
 const aux=m[1],np=m[2].trim(),prep=m[3].toLowerCase(),det=m[4].toLowerCase(),place=m[5].trim();
 const words=np.split(/\s+/),first=words[0].toLowerCase();
 let detText="",adjs=[],noun=words[words.length-1].toLowerCase();
 if(ARTICLES.has(first)){detText=words.shift();noun=words[words.length-1]?.toLowerCase()||noun;}
 else noun=words[words.length-1].toLowerCase();
 adjs=words.slice(0,-1);
 const nounTr=NOUNS[noun]||"isim";
 const adjectiveText=adjs.length?adjs.map(w=>w+" (sıfat; "+({red:"kırmızı",blue:"mavi",green:"yeşil",black:"siyah",white:"beyaz",big:"büyük",small:"küçük"}[w.toLowerCase()]||"ismi niteler")+")").join(", "):"";
 const placeTr=NOUNS[place.toLowerCase()]||place;
 return "Cümle: "+s+".\nAnlamı: "+(aux.toLowerCase()==="there is"?"Belirtilen yerde "+np+" var.":"Belirtilen yerde "+np+" var.")+"\n\nCümle yapısı: There is/are + isim öbeği + yer bildiren edat öbeği.\n\n1) There: Burada 'orada' diye çevrilmez; varlık bildiren yapının parçasıdır.\n2) "+aux+": 'var' anlamını verir. There is tekil, there are çoğul isimlerle kullanılır.\n3) "+np+": özne/varlığı bildirilen isim öbeği. "+(detText?detText+" = belirli/belirsiz artikel veya iyelik belirleyicisi. ":"")+(adjectiveText?adjectiveText+". ":"")+noun+" = "+nounTr+".\n4) "+m[3]+" "+det+" "+place+": yer bildiren edat öbeği. "+prep+" = "+PREPS[prep]+". "+det+" "+place+" = "+det+" "+placeTr+".\n\nÖnemli: over ile on aynı değildir. 'over the bed' yatağın üst tarafında/üzerinde olmayı anlatır; 'on the bed' yatağın yüzeyine temas ederek üzerinde olmayı anlatır.";
}

const TR_WORDS={
 "kazak":"sweater","kazagin":"sweater","kazag":"sweater","kazakta":"sweater","kazagin uzerinde":"on the sweater",
 "kurdele":"ribbon","kurdelanin":"ribbon","kirmizi":"red","mavi":"blue","yesil":"green","siyah":"black","beyaz":"white",
 "masa":"table","masanin":"table","yatak":"bed","yatagın":"bed","yatakta":"bed","sandalye":"chair","kapı":"door",
 "kalem":"pen","kitap":"book","telefon":"phone","canta":"bag","araba":"car","cicek":"flower","cicekler":"flowers",
 "bardak":"glass","anahtar":"key","anahtarlar":"keys","elma":"apple","top":"ball","kedi":"cat","kopek":"dog",
 "gomlek":"shirt","elbise":"dress","ceket":"jacket","duvar":"wall","zemin":"floor"
};
const TR_ADJ={"kirmizi":"red","mavi":"blue","yesil":"green","siyah":"black","beyaz":"white","buyuk":"big","kucuk":"small","yeni":"new","eski":"old"};
const trNorm=s=>String(s||"").toLocaleLowerCase("tr-TR").replace(/ı/g,"i").replace(/ğ/g,"g").replace(/ü/g,"u").replace(/ş/g,"s").replace(/ö/g,"o").replace(/ç/g,"c").replace(/[’']/g,"").replace(/[^a-z0-9\s]/g," ").replace(/\s+/g," ").trim();
function nounPhraseTR(raw){
 const w=trNorm(raw).split(" ").filter(Boolean); if(!w.length)return null;
 const last=w[w.length-1]; const plural=/(ler|lar)$/.test(last);
 const stem=last.replace(/(nin|nun|nın|nün|in|ın|un|ün|ler|lar|i|ı|u|ü|e|a)$/,"");
 const noun=TR_WORDS[last]||TR_WORDS[stem]||null;
 if(!noun)return null;
 const adjectives=w.slice(0,-1).map(x=>TR_ADJ[x]).filter(Boolean);
 return {noun,plural,adjectives};
}
export function translateTurkish(question){
 let q=trNorm(question);
 q=q.replace(/^(.*?)(?:\\s+)?(?:ingilizce(?:ye)?\\s+(?:nasil|ne)\\s+(?:yazilir|denir|soylenir)|ingilizceye\\s+cevir)\\s*$/,"$1").trim();
 q=q.replace(/[.!?]+$/,"").trim();
 const m=q.match(/^(.+?)\\s+(?:nin|nun|nin|nin|in|un|un|un)\\s+uzerinde\\s+(.+?)\\s+var$/);
 if(!m)return null;
 const place=nounPhraseTR(m[1]),item=nounPhraseTR(m[2]);
 if(!place||!item)return null;
 const phrase=[item.plural?"some":"a",...item.adjectives,item.noun].join(" ");
 const en="There "+(item.plural?"are":"is")+" "+phrase+" on the "+place.noun+".";
 return "İngilizcesi: "+en+"\\nTürkçesi: "+q+".\\n\\nCümle yapısı: There is/are + isim öbeği + yer bildiren edat öbeği.\\n• There is: Tekil bir şeyin varlığını bildirir. There are: Çoğul şeylerin varlığını bildirir.\\n• "+(item.adjectives.length?item.adjectives.join(", ")+" = sıfat; ":"")+item.noun+" = isim.\\n• on the "+place.noun+" = yer bildiren edat öbeği.\\n\\nNot: on, yüzeyle temas ederek üzerinde olmayı anlatır.\\n\\nAlıştırma: Masanın üzerinde mavi bir kalem var. cümlesini İngilizceye çevir.";
}
