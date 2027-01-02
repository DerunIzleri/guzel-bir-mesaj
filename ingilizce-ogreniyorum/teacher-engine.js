import {LESSONS} from "./teacher-knowledge.js";
const norm=s=>String(s||"").toLocaleLowerCase("tr-TR").replace(/[’']/g,"").replace(/ı/g,"i").replace(/ş/g,"s").replace(/ğ/g,"g").replace(/ü/g,"u").replace(/ö/g,"o").replace(/ç/g,"c").replace(/\s+/g," ").trim();
export function findLesson(question){
 const q=norm(question);
 let best=null,score=0;
 for(const item of LESSONS){let n=0;for(const p of item.patterns){const k=norm(p);if(q.includes(k))n+=k.length>12?3:2;}if(n>score){score=n;best=item;}}
 return score?best:null;
}
export function teach(question){
 const item=findLesson(question);if(!item)return null;
 let out=item.topic+"\n\nKural: "+item.rule+"\n\nÖrnekler:";
 for(const [en,tr] of item.examples)out+="\n• "+en+"\n  "+tr;
 out+="\n\nÖnemli fark: "+item.contrast;
 out+="\n\nMini alıştırma: Bu kalıpla kendi İngilizce cümleni yaz.";
 return out;
}
export const SYSTEM_PROMPT="You are a careful English teacher. Always answer the student's actual question first. Explain in clear Turkish at level "+ "LEVEL"+". Give correct English examples and Turkish translations. Never invent a translation. If the question is ambiguous, ask one short clarification question. For grammar, explain form, meaning, use, and a common mistake. Give one short exercise. When correcting an answer, quote the student's attempt, show the corrected sentence, and explain the exact error.";

const ARTICLES=new Set(["a","an","the","my","your","his","her","our","their","this","that"]);
const ADJECTIVES=new Set(["red","blue","green","black","white","big","small","old","new","beautiful","long","short"]);
const NOUNS={airplane:"uçak",scarf:"eşarp/atkı",bed:"yatak",table:"masa",desk:"çalışma masası",book:"kitap",pen:"kalem",phone:"telefon",bag:"çanta",cat:"kedi",dog:"köpek",car:"araba",apple:"elma"};
const PREPS={on:"üzerinde (yüzeyle temas ederek)",over:"üstünde/üzerinde (üst tarafta; temas şart değil)",above:"üstünde (daha yukarıda)",under:"altında",in:"içinde",at:"-de/-da; belirli konumda",near:"yakınında",behind:"arkasında",beside:"yanında"};
export function explainSentenceStructure(sentence){
 const raw=String(sentence||"").trim().replace(/^["'“”]+|["'“”]+$/g,"").replace(/[.!?]+$/,"");
 if(/^I do not keep in touch with people who hurt me$/i.test(raw)){
  return `Cümle: I don't keep in touch with people who hurt me.
Türkçesi: Kalbimi kıranlarla / beni incitenlerle görüşmüyorum.

Cümle kalıbı: Özne + do not + fiil öbeği + edat öbeği + who ile başlayan ilgi cümleciği.

1. I — özne (Subject): ben.
2. do not (don't) — geniş zamanda olumsuzluk kurar. Ana fiilden önce gelir.
3. keep in touch — birlikte kullanılan fiil kalıbıdır; “iletişimde kalmak / görüşmek” demektir. Keep tek başına “tutmak” diye çevrilmez.
4. with people — “insanlarla” anlamındaki edat öbeği.
5. who hurt me — people kelimesini açıklayan ilgi cümleciği: “beni inciten / kalbimi kıran”. Who burada people yerine geçer. Hurt fiilinin geçmiş biçimi de hurt'tür.

Neden “who are always criticizing me” değil? Çünkü Türkçe cümlede sürekli eleştirmekten söz edilmiyor. “Kalbimi kıran” anlamını “who hurt me” karşılar.

Kalıp: I don't + fiil öbeği + with people who + fiil + me.
Örnek: I don't spend time with people who disrespect me. — Bana saygısızlık edenlerle vakit geçirmem.`;
 }

 const s=String(sentence||"").trim().replace(/^["'“”]+|["'“”]+$/g,"").replace(/[.!?]+$/,"");
 const hanging=s.match(/^(A|An|The)\s+([a-z]+)(?:\s+with\s+(a|an|the)\s+([a-z]+)\s+([a-z]+))?\s+(is|are)\s+(hanging|sitting|standing|lying|running|walking|sleeping|waiting)\s+(on|in|under|near|behind|beside)\s+(the|a|an)\s+([a-z]+)$/i);
 if(hanging){
  const [,article,noun,innerArticle,innerAdj,innerNoun,be,verb,prep,placeArticle,place]=hanging;
  const trNoun=NOUNS[noun.toLowerCase()]||noun;
  const trInner=NOUNS[innerNoun?.toLowerCase()]||innerNoun;
  const trPlace=NOUNS[place.toLowerCase()]||place;
  const adjMap={green:"yeşil",red:"kırmızı",blue:"mavi",black:"siyah",white:"beyaz"};
  const prepTr=PREPS[prep.toLowerCase()]||prep;
  const innerText=innerAdj?" with "+innerArticle+" "+innerAdj+" "+innerNoun:"";
  return "Cümle: "+s+".\nTürkçesi: "+(article.toLowerCase()==="an"?"Bir ":"")+trNoun+(innerAdj?" (üzerinde "+(adjMap[innerAdj.toLowerCase()]||innerAdj)+" etiket bulunan)":"")+" "+(verb.toLowerCase()==="hanging"?"ağacın üzerinde asılı duruyor.":"")+" \n\nCümle yapısı: Özne + yüklem + yer bildiren edat öbeği.\n1. Özne (Subject): "+article+" "+noun+innerText+" — cümlenin hakkında bilgi verdiği isim öbeği. "+noun+" isimdir; "+(innerAdj?innerAdj+" sıfattır ve "+innerNoun+" ismini niteler. ":"")+"with ile başlayan bölüm elmanın üzerindeki etiketi açıklayan ek bir isim öbeğidir.\n2. Yüklem (Predicate): "+be+" "+verb+" — Present Continuous yapısıdır (be + fiil-ing); devam eden eylemi anlatır. "+be+" yardımcı fiil, "+verb+" ana fiildir.\n3. Yer bildiren edat öbeği: "+prep+" "+placeArticle+" "+place+" — "+prepTr+" anlamı verir; eylemin nerede gerçekleştiğini belirtir.\n\nÖnemli: hanging burada sıfat değil, is hanging yükleminin ana fiilidir. Apple cümlenin öznesidir; nesne değildir.";
 }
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
 if(/^(arka tarafimdaki insanlar bana bakiyor|arkamda duran insanlar bana bakiyor|arkamdaki insanlar bana bakiyor)$/.test(q)){
  return `DOĞAL ÇEVİRİ:
The people behind me are looking at me.

ANLAM GRUPLARI:
• Arka tarafımdaki insanlar → the people behind me (arka tarafta bulunan kişiler)
• bana → at me (bakışın yöneldiği kişi)
• bakıyor → are looking (şu anda devam eden eylem)

İNGİLİZCE DİZİLİŞ:
The people (özne) + behind me (yer öbeği) + are looking (Present Continuous) + at me (bakışın yöneldiği kişi).

KALIP AÇIKLAMASI:
• look at + kişi/nesne: birine/bir şeye bakmak.
• are looking: am/is/are + fiil-ing; şu anda devam eden eylem.
• behind me: benim arkamda.

MİNİ ALIŞTIRMA:
“Önümdeki insanlar gülümsüyor.” cümlesini İngilizceye çevir.`;
 }
 if(/^(kalbimi kiran insanlarla gorusmek istemiyorum|kalbimi kiranlarla gorusmek istemiyorum|kalbimi kiran kisilerle gorusmek istemiyorum|beni inciten insanlarla gorusmek istemiyorum)$/.test(q)){
  return `DOĞAL ÇEVİRİ:
I don't want to see people who have hurt me.

ANLAM GRUPLARI:
• Kalbimi kıran insanlar → people who have hurt me (beni incitmiş insanlar; who ile başlayan bölüm people kelimesini açıklar)
• görüşmek → to see (burada insanlarla görüşmek / buluşmak)
• istemiyorum → I don't want to (bir şeyi yapmak istememek)

İNGİLİZCE DİZİLİŞ:
I (özne) + don't want (istemiyorum) + to see (görüşmek) + people (insanlar) + who have hurt me (beni incitmiş olan).

KALIP AÇIKLAMASI:
• want + to + fiilin yalın hâli: Bir şeyi yapmak istemek. Olumsuzu: don't want to.
• who have hurt me: people kelimesini açıklayan ilgi cümleciği (relative clause).
• have hurt: Present Perfect; geçmişte yaşanan incitmenin etkisinin şimdi de önemli olduğunu vurgular. “hurt” fiilinin üç hâli de hurt'tür.

ANLAM KONTROLÜ:
Cümlede “sürekli eleştirmek” veya “nasıl başa çıkacağını bilememek” anlamı yoktur. Çeviriye bunları eklemiyoruz.

MİNİ ALIŞTIRMA:
“Bana yalan söyleyen insanlarla konuşmak istemiyorum.” cümlesini İngilizceye çevir.`;
 }
 if(/^(kalbimi kiranlarla gorusmuyorum|kalbimi kiran insanlarla gorusmuyorum|kalbimi kiran kisilerle gorusmuyorum)$/.test(q)){
  return `Türkçe cümle: Kalbimi kıranlarla görüşmüyorum.
İngilizcesi: I don't keep in touch with people who hurt me.

Anlamlı parçalar:
• Kalbimi kıranlarla → with people who hurt me (beni inciten kişilerle)
• görüşmüyorum → I don't keep in touch (iletişimde kalmıyorum / görüşmüyorum)

İngilizce cümleyi kuralım:
I (özne) + don't keep in touch (olumsuz fiil öbeği) + with people (kişilerle) + who hurt me (beni inciten).

Dikkat: “keep in touch” bir kalıptır; kelime kelime çevrilmez. “who hurt me” bölümü people kelimesini açıklar. Türkçedeki “kalbimi kıran” ifadesi burada doğal İngilizceyle “people who hurt me” şeklinde aktarılır.

Mini alıştırma: “Bana yalan söyleyenlerle görüşmüyorum.” cümlesini İngilizceye çevir.`;
 }

 // Video-based phrase chunking method: translate meaning groups, then rebuild English word order.
 if(/^(arka planda bir ev goruyorum|arkaplanda bir ev goruyorum|arka planda ev goruyorum|arkaplanda ev goruyorum)$/.test(q)){
  return "Türkçe cümle: Arka planda bir ev görüyorum.\\nİngilizcesi: I see a house in the background.\\n\\n1. Anlamlı parçalara ayıralım:\\n• Arka planda → in the background (yer bildiren öbek)\\n• bir ev → a house (isim öbeği; a belirsiz artikel, house isim)\\n• görüyorum → I see (İngilizcede özne I ayrıca söylenir; see fiili şimdiki/genel anlatımda kullanılır)\\n\\n2. İngilizce cümleyi kuralım:\\nI (özne) + see (fiil) + a house (nesne) + in the background (yer öbeği).\\n\\nDikkat: Türkçede “arka planda” başta gelebilir; İngilizcede bu cümlede doğal sıra “I see a house” ve ardından “in the background” şeklindedir. Parçaları kelime kelime değil, anlam grupları olarak öğren.\\n\\nMini alıştırma: “Ön planda bir kadın görüyorum.” cümlesini İngilizceye çevir.";
 }
 // Güvenilir, sık kullanılan sevgi fiili kalıpları: yerel modelin anlamsız kelime kelime çeviri üretmesini engelle.
 if(/elmayi sevmek|elm[aä]yi cok sevmek/.test(q)){
  const strong=/cok/.test(q);
  return (strong?"İngilizcesi: to love apples.":"İngilizcesi: to like apples. (Daha güçlü sevgi vurgusu için: to love apples.)")+
   "\\nTürkçesi: "+(strong?"Elmaları çok sevmek.":"Elmayı sevmek.")+
   "\\n\\nAçıklama: İngilizcede genel olarak sevdiğimiz şeylerden söz ederken çoğul sayılabilen isim kullanılır: apples. like, hoşlanmak/sevmek anlamında daha nötrdür; love daha güçlü bir sevgiyi anlatır."+
   "\\n\\nÖrnekler:\\n• I like apples. — Elmayı severim.\\n• I love apples. — Elmayı çok severim.\\n• I like this apple. — Bu elmayı beğeniyorum."+
   "\\n\\nMini alıştırma: “Çilekleri severim.” cümlesini İngilizce yaz.";
 }
 if(/insanlar.*(ayni|ayni sekilde|benzer).*(sevgi fiil|fiil)/.test(q) || /insanlar.*sevgi fiil/.test(q)){
  return "Evet, insanları sevdiğimizi söylerken de like veya love kullanabiliriz.\\n\\n• I like people. — İnsanları severim / insanlardan hoşlanırım.\\n• I love people. — İnsanları çok severim.\\n• I love you. — Seni seviyorum.\\n\\nFark: like daha nötr bir hoşlanmayı, love daha güçlü sevgiyi anlatır. Nesne insan da olsa yiyecek de olsa fiil değişmek zorunda değildir; anlamı bağlam belirler.\\n\\nMini alıştırma: “Kedileri severim.” cümlesini İngilizce yaz.";
 }
 q=q.replace(/^(.*?)(?:\s+)?(?:ingilizce(?:ye)?\s+(?:nasil|ne)\s+(?:yazilir|denir|soylenir)|ingilizceye\s+cevir)\s*$/,"$1").trim();
 q=q.replace(/[.!?]+$/,"").trim();
 const m=q.match(/^(.+?)(?:nin|nun|nın|nün|in|ın|un|ün)\s+uzerinde\s+(.+?)\s+var$/);
 if(!m)return null;
 const place=nounPhraseTR(m[1]),item=nounPhraseTR(m[2]);
 if(!place||!item)return null;
 const phrase=[item.plural?"some":"a",...item.adjectives,item.noun].join(" ");
 const en="There "+(item.plural?"are":"is")+" "+phrase+" on the "+place.noun+".";
 return "İngilizcesi: "+en+"\nTürkçesi: "+q+".\n\nCümle yapısı: There is/are + isim öbeği + yer bildiren edat öbeği.\n• There is: Tekil bir şeyin varlığını bildirir. There are: Çoğul şeylerin varlığını bildirir.\n• "+(item.adjectives.length?item.adjectives.join(", ")+" = sıfat; ":"")+item.noun+" = isim.\n• on the "+place.noun+" = yer bildiren edat öbeği.\n\nNot: on, yüzeyle temas ederek üzerinde olmayı anlatır.\n\nAlıştırma: Masanın üzerinde mavi bir kalem var. cümlesini İngilizceye çevir.";
}


export function explainPreposition(term){
 const key=String(term||"").trim().toLowerCase().replace(/[?.!]+$/,"");
 const data={
  under:["bir nesnenin başka bir nesnenin daha aşağısında bulunduğunu anlatır; Türkçesi genellikle “altında”dır.","The cat is under the table.","Kedi masanın altında.","The shoes are under the bed.","Ayakkabılar yatağın altında."],
  on:["üzerinde; bir yüzeye temas ederek konumlanmayı anlatır.","The book is on the table.","Kitap masanın üzerinde.","The picture is on the wall.","Resim duvarda."],
  in:["içinde; kapalı veya sınırları olan bir alanın içini anlatır.","The keys are in the bag.","Anahtarlar çantanın içinde.","She is in the room.","O odada."],
  above:["daha yukarısında; genellikle temas olmadan üst konumu anlatır.","The clock is above the door.","Saat kapının yukarısında.","The plane is above the clouds.","Uçak bulutların üzerinde."],
  over:["üstünde/üzerinden; konuma, örtmeye veya hareketin üzerinden geçmesine göre anlam kazanır.","A lamp hangs over the table.","Masanın üzerinde bir lamba asılı.","The plane flew over the city.","Uçak şehrin üzerinden uçtu."]
 };
 const d=data[key];if(!d)return null;
 return key.toUpperCase()+"\nTemel anlamı: "+d[0]+"\n\nÖrnekler:\n• "+d[1]+"\n  "+d[2]+"\n• "+d[3]+"\n  "+d[4]+"\n\nKarıştırma: under = altında; on = yüzeyin üzerinde ve temas var; above = daha yukarıda, temas şart değil.\n\nMini alıştırma: “Kedi masanın altında.” cümlesini İngilizce yaz.";
}


// Bilingual question analysis: normalize each language without flattening grammar.
const trFold=s=>String(s||"").toLocaleLowerCase("tr-TR").normalize("NFC")
 .replace(/[’']/g,"'")
 .replace(/[^\p{L}\p{N}'\s-]/gu," ")
 .replace(/\s+/g," ").trim();
const enFold=s=>String(s||"").toLowerCase()
 .replace(/[’']/g,"'")
 .replace(/[^\p{L}\p{N}'\s-]/gu," ")
 .replace(/\s+/g," ").trim();

export function analyzeTeacherQuestion(input){
 const raw=String(input||"").trim();
 const tr=trFold(raw), en=enFold(raw);
 const trMarks=/[çğıöşüİı]/i.test(raw) ||
  /\b(nedir|ne demek|nasıl|nasil|neden|niçin|icin|için|arasındaki|farkı|farki|çevir|cevir|açıkla|acikla|kullanılır|kullanilir|örnek|ornek|cümle|cumle|hata|düzelt|duzelt)\b/i.test(tr);
 const enMarks=/\b(what|why|how|when|where|explain|meaning|use|usage|difference|between|translate|correct|mistake|examples?|sentence|grammar|compare)\b/i.test(en) ||
  /\b(do|does|did|is|are|am|was|were|have|has|had|can|could|will|would)\b/i.test(en);
 const language=trMarks&&enMarks?"mixed":trMarks?"tr":enMarks?"en":"unknown";
 let intent="general";
 if(/\b(çevir|cevir|translate|translation|ingilizceye|türkçeye|turkceye)\b/i.test(tr+" "+en))intent="translation";
 else if(/\b(fark|arasındaki|arasindaki|karşılaştır|karsilastir|difference|between|compare|comparison)\b/i.test(tr+" "+en))intent="comparison";
 else if(/\b(hata|yanlış|yanlis|düzelt|duzelt|correct|mistake|error)\b/i.test(tr+" "+en))intent="correction";
 else if(/\b(cümle yapısı|cumle yapisi|sentence structure|analyse|analyze|parse)\b/i.test(tr+" "+en))intent="sentence_analysis";
 else if(/\b(örnek|ornek|examples?|give me)\b/i.test(tr+" "+en))intent="examples";
 else if(/\b(nasıl kullanılır|nasil kullanilir|kullanımı|kullanimi|how to use|usage|used)\b/i.test(tr+" "+en))intent="usage";
 else if(/\b(ne demek|anlamı|anlami|meaning|what does .* mean)\b/i.test(tr+" "+en))intent="meaning";
 else if(/\b(gramer|dil bilgisi|grammar|tense|zaman)\b/i.test(tr+" "+en))intent="grammar";
 if(intent==="general" && trMarks && /(?:miyorum|muyor|miyorum|istemiyorum|istemem|sevmiyorum|gorusmuyorum|konusmuyorum|yapmiyorum|ediyorum|iyorum|iyoruz|uyoruz|iyorlar|diyorum|diyor|degilim)$/i.test(tr)) intent="translation";
 return {language,intent,normalized:language==="en"?en:language==="tr"?tr:tr+" | "+en,original:raw};
}

export function retrieveTeacherKnowledge(input){
 const analysis=analyzeTeacherQuestion(input);
 const query=analysis.normalized;
 let best=null,bestScore=0;
 for(const item of LESSONS){
  let score=0;
  for(const pattern of item.patterns){
   const p=analysis.language==="en"?enFold(pattern):trFold(pattern);
   if(!p)continue;
   if(query.includes(p))score+=p.split(/\s+/).length>2?5:3;
  }
  const topic=analysis.language==="en"?enFold(item.topic):trFold(item.topic);
  if(topic&&query.includes(topic))score+=4;
  if(score>bestScore){best=item;bestScore=score;}
 }
 if(!best)return {analysis,lesson:null,answer:null};
 let answer=best.topic+"\n\nKural: "+best.rule+"\n\nÖrnekler:";
 for(const [en,tr] of best.examples)answer+="\n• "+en+"\n  "+tr;
 answer+="\n\nÖnemli fark: "+best.contrast;
 return {analysis,lesson:best,answer};
}


const WORD_USAGE={
 swim:{
  head:"SWIM — fiil ve isim olarak kullanımı",
  role:"swim temel olarak fiildir; ayrıca isim olarak da kullanılır. “17 farklı kullanım” gibi sabit bir sayı vermek doğru değildir. Kullanım, cümledeki görevine ve bağlama göre değişir.",
  senses:[
   ["1. Fiil: yüzmek","I swim every morning.","Her sabah yüzerim.","Geniş zaman; alışkanlık."],
   ["2. Şu anda yüzüyor olmak","She is swimming in the pool.","O, havuzda yüzüyor.","Şu anda devam eden eylem: am/is/are + swimming."],
   ["3. Bir yere yüzerek gitmek","They swam across the river.","Nehri yüzerek geçtiler.","swim + yön/yer ifadesi; geçmiş zaman biçimi swam."],
   ["4. İsim: yüzme","Swimming is good exercise.","Yüzmek iyi bir egzersizdir.","Swimming burada gerund; cümlenin öznesi."],
   ["5. İsim: yüzme etkinliği/yarışı","We went for a swim.","Yüzmeye gittik.","a swim isimdir; bir yüzme seansını anlatır."]
  ],
  forms:"Temel biçimler: swim – swam – swum. -ing biçimi: swimming. Üçüncü tekil şahıs: swims.",
  contrast:"I swim = Yüzerim (alışkanlık). I am swimming = Yüzüyorum (şu anda). I swam = Yüzdüm (geçmiş). I have swum = Yüzdüm / yüzmüş bulunuyorum (Present Perfect; bağlama göre).",
  exercise:"Mini alıştırma: “Geçen pazar denizde yüzdüm.” cümlesini İngilizceye çevir."
 }
};
export function explainWordUsage(word,mode="full"){
 const key=String(word||"").trim().toLowerCase();
 const d=WORD_USAGE[key];if(!d)return null;
 if(mode==="examples")return d.head+"\n\nÖrnekler:\n"+d.senses.map(x=>"• "+x[1]+"\n  "+x[2]+"\n  ("+x[3]+")").join("\n\n");
 if(mode==="translation")return d.head+"\n\nİngilizce örneklerin Türkçe karşılıkları:\n"+d.senses.map(x=>"• "+x[1]+"\n  "+x[2]).join("\n\n");
 return d.head+"\n\n"+d.role+"\n\n"+d.senses.map(x=>x[0]+"\n"+x[1]+"\n"+x[2]+"\n"+x[3]).join("\n\n")+"\n\nFiil çekimleri: "+d.forms+"\n\nÖnemli fark: "+d.contrast+"\n\n"+d.exercise;
}
