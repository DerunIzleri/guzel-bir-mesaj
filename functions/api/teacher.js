export async function onRequestPost({ request, env }) {
  if (!env.OPENAI_API_KEY) return Response.json({ error: "OPENAI_API_KEY yapılandırılmamış." }, { status: 503 });
  let body;
  try { body = await request.json(); } catch { return Response.json({ error: "Geçersiz istek." }, { status: 400 }); }
  const question = String(body.question || "").trim();
  const direction = String(body.direction || "auto").slice(0, 16);
  const history = Array.isArray(body.history) ? body.history.slice(-8) : [];
  if (!question || question.length > 5000) return Response.json({ error: "Soru boş veya çok uzun." }, { status: 400 });
  const instructions = `Sen Derûn İzleri Learn English uygulamasının deneyimli, sabırlı iki dilli İngilizce-Türkçe öğretmenisin.
Öğrencinin sorusunu gerçekten yanıtla; yalnızca kelime kelime çeviri yapma. Türkçe ve İngilizce dil bilgisini, sözcük türlerini, çekimleri, anlam farklarını, bağlamı, doğal kullanımı ve istisnaları birlikte değerlendir.
Önce kısa ve doğrudan yanıt ver. Ardından Türkçe açıklama, doğru İngilizce örnekler ve Türkçe karşılıkları, gerekiyorsa yanlış örnek ve neden yanlış olduğu, son olarak öğrencinin cevaplayacağı tek bir alıştırma sun.
Bir kelimenin birden fazla anlamı varsa bağlama göre ayır. Bağlam yetersizse bunu açıkça belirt ve gerekli tek soruyu sor. Emin olmadığın bilgiyi kesinmiş gibi sunma. Öğrencinin yazdığı cümleyi anlam, dil bilgisi ve doğallık açısından ayrı ayrı değerlendir.
Yalnızca Türkçe açıklama istemedikçe açıklamaları Türkçe yap; İngilizce örnekleri mutlaka koru. Seviyeyi sorunun zorluğuna göre ayarla. Kullanıcının yön tercihi: ${direction}.`;
  const input = [];
  for (const item of history) {
    if (item && (item.role === "user" || item.role === "assistant") && typeof item.content === "string")
      input.push({ role: item.role, content: item.content.slice(0, 3000) });
  }
  input.push({ role: "user", content: question });
  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: { "Authorization": "Bearer " + env.OPENAI_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: env.OPENAI_MODEL || "gpt-6.3-astra",
      instructions,
      input,
      store: false,
      tools: [{ type: "web_search" }],
      tool_choice: "auto",
      max_output_tokens: 1400
    })
  });
  const data = await response.json();
  if (!response.ok) return Response.json({ error: data.error?.message || "Yapay zekâ servisi yanıt vermedi." }, { status: 502 });
  const answer = (data.output || []).flatMap(x => x.content || []).filter(x => x.type === "output_text").map(x => x.text).join("\n").trim();
  if (!answer) return Response.json({ error: "Öğretmen yanıt üretemedi." }, { status: 502 });
  return Response.json({ answer, model: data.model || env.OPENAI_MODEL || "gpt-6.3-astra", createdAt: new Date().toISOString() }, { headers: { "Cache-Control": "no-store" } });
}

export async function onRequestGet({ env }) {
  return Response.json({ ready: !!env.OPENAI_API_KEY, service: "Derûn Izleri AI Teacher" });
}
