/* Derûn Izleri — local teacher answer memory for GitHub Pages */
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
  function read(key) {
    return openDB().then(db => new Promise((resolve, reject) => {
      const req = db.transaction(STORE, "readonly").objectStore(STORE).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    }));
  }
  function write(item) {
    return openDB().then(db => new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).put(item);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    }));
  }
  function trim() {
    return openDB().then(db => new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      const store = tx.objectStore(STORE);
      const req = store.getAll();
      req.onsuccess = () => {
        const rows = req.result.sort((a, b) => b.updatedAt - a.updatedAt);
        rows.slice(MAX_ITEMS).forEach(item => store.delete(item.key));
      };
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    }));
  }
  function status(message, state) {
    let el = document.getElementById("teacherMemoryStatus");
    if (!el) {
      el = document.createElement("p");
      el.id = "teacherMemoryStatus";
      el.className = "small muted";
      el.setAttribute("aria-live", "polite");
      document.getElementById("teacherAnswer")?.insertAdjacentElement("afterend", el);
    }
    if (el) {
      el.textContent = message;
      el.dataset.state = state || "info";
    }
  }
  function cacheKey(question, direction) {
    return (direction || "auto") + "::" + normalize(question);
  }
  async function init() {
    try {
      const db = await openDB();
      const req = db.transaction(STORE, "readonly").objectStore(STORE).count();
      req.onsuccess = () => status("Yerel öğretmen hafızası hazır · " + req.result + " açıklama kayıtlı.", "ready");
    } catch (_) {
      status("Bu tarayıcı yerel hafızayı desteklemiyor; açıklamalar oturum boyunca kullanılabilir.", "warning");
    }
  }
  // The app's own local teacher handles the click first. This listener then saves
  // the rendered lesson, or restores an exact cached lesson when offline.
  document.addEventListener("click", async event => {
    const button = event.target.closest("#askLocalTeacher");
    if (!button) return;
    const question = document.getElementById("teacherQuestion")?.value?.trim() || "";
    const direction = document.getElementById("teacherDirection")?.value || "auto";
    if (!question) return;
    const host = document.getElementById("teacherAnswer");
    const key = cacheKey(question, direction);
    if (!navigator.onLine) {
      try {
        const saved = await read(key);
        if (saved && host) {
          host.classList.remove("hidden");
          host.innerHTML = saved.html;
          status("İnternet yok · Bu soru için cihazında kayıtlı öğretmen açıklaması açıldı.", "offline");
          return;
        }
        status("İnternet yok · Kayıtlı açıklama bulunamadı; yerel öğretmen yanıtı gösteriliyor.", "offline");
      } catch (_) {
        status("Yerel hafızaya erişilemedi; yerel öğretmen yanıtı gösteriliyor.", "warning");
      }
      return;
    }
    // Target click handler runs before this bubbling listener.
    queueMicrotask(async () => {
      if (!host || !host.innerHTML.trim()) return;
      try {
        await write({ key, question, direction, html: host.innerHTML, updatedAt: Date.now(), source: "local" });
        await trim();
        status("Yerel öğretmen açıklaması bu cihaza kaydedildi.", "saved");
      } catch (_) {
        status("Öğretmen yanıtı gösterildi; cihaz hafızasına kaydedilemedi.", "warning");
      }
    });
  });
  window.addEventListener("online", () => status("Bağlantı var · GitHub üzerindeki yerel öğretmen çalışıyor.", "online"));
  window.addEventListener("offline", () => status("Çevrim dışısın · Yerel öğretmen ve kayıtlı açıklamalar kullanılacak.", "offline"));
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();