const STORAGE_KEY = "nova_btz_threads_v1";

const el = {
  sidebar: document.getElementById("sidebar"),
  backdrop: document.getElementById("sidebarBackdrop"),
  btnMenu: document.getElementById("btnMenu"),
  btnCloseSidebar: document.getElementById("btnCloseSidebar"),
  btnSidebarNewChat: document.getElementById("btnSidebarNewChat"),
  btnTopNewChat: document.getElementById("btnTopNewChat"),
  threadList: document.getElementById("threadList"),
  chatStream: document.getElementById("chatStream"),
  heroSection: document.getElementById("heroSection"),
  composerForm: document.getElementById("composerForm"),
  promptInput: document.getElementById("promptInput"),
  btnSend: document.getElementById("btnSend"),
  statusText: document.getElementById("statusText"),
  toast: document.getElementById("toast")
};

let state = loadState();
let isBusy = false;

function showToast(msg) {
  el.toast.textContent = msg;
  el.toast.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.toast.classList.add("hidden"), 1800);
}

function createThread() {
  return {
    id: "t_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6),
    title: "Percakapan baru",
    messages: []
  };
}

function loadState() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (parsed && Array.isArray(parsed.threads) && parsed.threads.length > 0) {
      const activeId = parsed.activeId || parsed.threads[0].id;
      return { threads: parsed.threads, activeId };
    }
  } catch (_) {}
  const initial = createThread();
  return { threads: [initial], activeId: initial.id };
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_) {}
}

function getActiveThread() {
  let thread = state.threads.find((t) => t.id === state.activeId);
  if (!thread) {
    thread = state.threads[0] || createThread();
    state.activeId = thread.id;
  }
  return thread;
}

function openSidebar() {
  el.sidebar.classList.add("open");
  el.backdrop.classList.remove("hidden");
}

function closeSidebar() {
  el.sidebar.classList.remove("open");
  el.backdrop.classList.add("hidden");
}

function renderThreads() {
  el.threadList.innerHTML = "";
  for (const t of state.threads) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "thread-item" + (t.id === state.activeId ? " active" : "");
    btn.textContent = t.title || "Percakapan baru";
    btn.addEventListener("click", () => {
      state.activeId = t.id;
      saveState();
      renderThreads();
      renderMessages();
      closeSidebar();
    });
    el.threadList.appendChild(btn);
  }
}

function appendMessageElement(role, text, withCopy = true) {
  if (el.heroSection) el.heroSection.style.display = "none";

  const row = document.createElement("div");
  row.className = `msg-row ${role}`;

  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = text;
  row.appendChild(bubble);

  if (withCopy && role !== "error") {
    const actions = document.createElement("div");
    actions.className = "msg-actions";
    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "copy-btn";
    copyBtn.textContent = "Salin";
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(text);
        showToast("Teks disalin");
      } catch (_) {
        showToast("Gagal menyalin");
      }
    });
    actions.appendChild(copyBtn);
    row.appendChild(actions);
  }

  el.chatStream.appendChild(row);
  el.chatStream.scrollTop = el.chatStream.scrollHeight;
  return row;
}

function renderMessages() {
  const thread = getActiveThread();
  el.chatStream.innerHTML = "";

  if (!thread.messages || thread.messages.length === 0) {
    if (el.heroSection) {
      el.heroSection.style.display = "block";
      el.chatStream.appendChild(el.heroSection);
    }
    return;
  }

  if (el.heroSection) el.heroSection.style.display = "none";
  for (const m of thread.messages) {
    appendMessageElement(m.role, m.text, m.role !== "error");
  }
}

function addTypingRow() {
  if (el.heroSection) el.heroSection.style.display = "none";
  const row = document.createElement("div");
  row.className = "msg-row assistant";
  row.innerHTML = `<div class="bubble"><div class="dots"><span></span><span></span><span></span></div></div>`;
  el.chatStream.appendChild(row);
  el.chatStream.scrollTop = el.chatStream.scrollHeight;
  return row;
}

function startNewChat() {
  const active = getActiveThread();
  // Kalau percakapan aktif masih kosong, cukup fokuskan input saja
  if (active.messages.length === 0) {
    renderMessages();
    closeSidebar();
    el.promptInput.focus();
    return;
  }
  const next = createThread();
  state.threads.unshift(next);
  state.activeId = next.id;
  saveState();
  renderThreads();
  renderMessages();
  closeSidebar();
  el.promptInput.focus();
}

async function callBetaBotz(text) {
  const cfg = window.BTZ_CONFIG || {};
  const endpoint = cfg.endpoint || "https://api.betabotz.eu.org/api/search/openai-chat";
  const apikey = cfg.apikey || "";

  // Coba POST JSON dulu, lalu fallback query/POST form jika server mensyaratkan parameter query
  const postRes = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ apikey, text })
  });

  if (postRes.ok) {
    const data = await postRes.json().catch(() => ({}));
    return extractReply(data);
  }

  const url = `${endpoint}?apikey=${encodeURIComponent(apikey)}&text=${encodeURIComponent(text)}`;
  const getRes = await fetch(url);
  const getData = await getRes.json().catch(() => ({}));
  if (!getRes.ok) {
    const msg = getData?.message || getData?.error || `HTTP ${getRes.status}`;
    throw new Error(msg);
  }
  return extractReply(getData);
}

function extractReply(data) {
  if (typeof data === "string") return data;
  return (
    data?.message ||
    data?.result ||
    data?.data?.message ||
    data?.response ||
    "Tidak ada balasan dari server."
  );
}

async function sendPrompt(rawText) {
  const text = (rawText || "").trim();
  if (!text || isBusy) return;

  const thread = getActiveThread();
  if (thread.messages.length === 0) {
    thread.title = text.slice(0, 38) + (text.length > 38 ? "..." : "");
  }

  thread.messages.push({ role: "user", text });
  if (thread.title === "Percakapan baru") {
    thread.title = text.slice(0, 38);
  }
  saveState();
  renderThreads();
  appendMessageElement("user", text, true);

  el.promptInput.value = "";
  el.promptInput.style.height = "auto";
  isBusy = true;
  el.btnSend.disabled = true;
  el.statusText.textContent = "Mengetik...";

  const typingRow = addTypingRow();

  try {
    const reply = await callBetaBotz(text);
    typingRow.remove();
    thread.messages.push({ role: "assistant", text: String(reply) });
    saveState();
    appendMessageElement("assistant", String(reply), true);
  } catch (err) {
    typingRow.remove();
    const msg = `Gagal memproses pesan: ${err?.message || "Cek koneksi / API."}`;
    appendMessageElement("error", msg, false);
  } finally {
    isBusy = false;
    el.btnSend.disabled = false;
    el.statusText.textContent = "BetaBotz • Online";
    el.promptInput.focus();
  }
}

// Event listeners
el.btnMenu.addEventListener("click", openSidebar);
el.btnCloseSidebar.addEventListener("click", closeSidebar);
el.backdrop.addEventListener("click", closeSidebar);
el.btnSidebarNewChat.addEventListener("click", startNewChat);
el.btnTopNewChat.addEventListener("click", startNewChat);

el.composerForm.addEventListener("submit", (e) => {
  e.preventDefault();
  sendPrompt(el.promptInput.value);
});

el.promptInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendPrompt(el.promptInput.value);
  }
});

el.promptInput.addEventListener("input", () => {
  el.promptInput.style.height = "auto";
  el.promptInput.style.height = Math.min(el.promptInput.scrollHeight, 150) + "px";
});

document.querySelectorAll(".prompt-card").forEach((card) => {
  card.addEventListener("click", () => {
    const prompt = card.dataset.prompt || "";
    if (prompt.endsWith(": ")) {
      if (el.heroSection) el.heroSection.style.display = "none";
      el.promptInput.value = prompt;
      el.promptInput.focus();
    } else {
      sendPrompt(prompt);
    }
  });
});

renderThreads();
renderMessages();
