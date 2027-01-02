/* Derûn Izleri — persistent offline teacher memory */
(() => {
  "use strict";
  const DB_NAME = "derun-english-teacher-memory";
  const STORE = "answers";
  const MAX_ITEMS = 300;
  const normalize = value => String(value || "").trim().toLocaleLowerCase("tr-TR").replace(/\\s+/g, " ");
  let dbPromise;
  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE)) {
          const store = db.createObjectStore(STORE, { keyPath: "key" });
          store.createIndex("updatedAt", "updatedAt");
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    return dbPromise;
  }
  async function get(key) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readonly");
      const req = tx.objectStore(STORE).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }
  async function put(item) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).put(item);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
  }
  async function count() {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const req = db.transaction(STORE, "readonly").objectStore(STORE).count();
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  const keyFor = (question, direction) => direction + "::" + normalize(question);
  function status(text, kind) {
    let el = document.getElementById("teacherMemoryStatus");
    if (!el) {
      el = document.createElement("p");
      el.id = "teacherMemoryStatus";
      el.className = "small muted";
      el.setAttribute("aria-live", "polite");
      const answer = document.getElementById("teacherAnswer");
      if (answer) answer.insertAdjacentElement("afterend", el);
    }
    el.textContent = text;
    el.dataset.state = kind || "info";
  }
  function render(answer, label) {
    const host = document.getElementById("teacherAnswer");
    if (!host) return;
    const box = document.createElement("div");
    host.classList.remove("hidden");
    box.className = "card";
    const heading = document.createElement("h3");
    heading.textContent = label;
    const content = document.createElement("div");
    content.style.whiteSpace = "pre-wrap";
    content.textContent = answer;
    box.append(heading, content);
    host.replaceChildren(box);
  }
  const conversation = [];
  async function init() {
    try {
      const total = await count();
      status("Çevrim dışı öğretmen hafızası hazır · " + total + " kayıtlı açıklama.", "ready");
    } catch (_) {
      status("Bu tarayıcı kalıcı hafızayı desteklemiyor; çevrim dışı kayıt kullanılamayabilir.", "warning");
    }
  }
  document.addEventListener("click", async event => {
    const button = event.target.closest("#askLocalTeacher");
    if (!button) return;
    const questionEl = document.getElementById("teacherQuestion");
    const directionEl = document.getElementById("teacherDirection");
    const question = String(questionEl?.value || "").trim();
    const direction = directionEl?.value || "auto";
    if (!question) return;
    const key = keyFor(question, direction);
    if (!navigator.onLine) {
      try {
        const cached = await get(key);
        if (cached) {
          event.preventDefault();
          event.stopImmediatePropagation();
          render(cached.answer, "Öğretmeninin kayıtlı açıklaması");
          status("İnternet yok · Bu soru daha önce yanıtlanmış ve cihazına kaydedilmiş.", "offline");
        } else {
          status("İnternet yok · Kayıtlı tam yanıt bulunamadı. Yerel sözlük ve ders içerikleri kullanılacak.", "offline");
        }
      } catch (_) { status("Çevrim dışı hafızaya erişilemedi; yerel dersler kullanılacak.", "warning"); }
      return;
    }
    status("Yapay zekâ öğretmenin yanıt hazırlıyor…", "loading");
    try {
      const response = await fetch("/api/teacher", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, direction, history: conversation.slice(-8) })
      });
      const data = await response.json();
      if (!response.ok || !data.answer) throw new Error(data.error || "Öğretmen servisi şu anda kullanılamıyor.");
      event.preventDefault();
      event.stopImmediatePropagation();
      render(data.answer, "Kişisel öğretmeninin yanıtı");
      conversation.push({ role: "user", content: question }, { role: "assistant", content: data.answer });
      const item = { key, question, direction, answer: data.answer, model: data.model || "", updatedAt: Date.now(), source: "ai" };
      await put(item);
      const total = await count();
      status("Yapay zekâ yanıtı cihazına kaydedildi · Çevrim dışı hafızada " + total + " açıklama var.", "saved");
    } catch (error) {
      status("Çevrim içi öğretmen şu anda kullanılamıyor. Yerel öğretmen devreye giriyor. " + error.message, "fallback");
    }
  }, true);
  window.addEventListener("online", () => status("İnternet bağlantısı var · Yapay zekâ öğretmeni kullanılabilir.", "online"));
  window.addEventListener("offline", () => status("Çevrim dışısın · Kayıtlı öğretmen hafızası ve yerel dersler kullanılacak.", "offline"));
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
