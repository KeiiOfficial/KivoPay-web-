const STORAGE_KEYS = {
  apiKey: "nova_api_key",
  model: "nova_model",
  systemPrompt: "nova_system_prompt",
  history: "nova_history_v1"
};

const el = {
  chatStream: document.getElementById("chatStream"),
  heroSection: document.getElementById("heroSection"),
  composerForm: document.getElementById("composerForm"),
  promptInput: document.getElementById("promptInput"),
  btnSend: document.getElementById("btnSend"),
  btnNewChat: document.getElementById("btnNewChat"),
  btnSettings: document.getElementById("btnSettings"),
  settingsModal: document.getElementById("settingsModal"),
  btnCloseModal: document.getElementById("btnCloseModal"),
  btnSaveSettings: document.getElementById("btnSaveSettings"),
  btnResetDefaults: document.getElementById("btnResetDefaults"),
  btnToggleKey: document.getElementById("btnToggleKey"),
  apiKeyInput: document.getElementById("apiKeyInput"),
  modelSelect: document.getElementById("modelSelect"),
  systemInput: document.getElementById("systemInput"),
  modelBadge: document.getElementById("modelBadge"),
  statusText: document.getElementById("statusText"),
  toast: document.getElementById("toast")
};

let history = [];
let isBusy = false;

function showToast(msg) {
  el.toast.textContent = msg;
  el.toast.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.toast.classList.add("hidden"), 2200);
}

function getConfig() {
  const def = window.NOVA_CONFIG || {};
  return {
    apiKey: (localStorage.getItem(STORAGE_KEYS.apiKey) ?? def.apiKey ?? "").trim(),
    model: localStorage.getItem(STORAGE_KEYS.model) || def.model || "gemini-2.5-flash",
    systemPrompt:
      localStorage.getItem(STORAGE_KEYS.systemPrompt) ||
      def.systemPrompt ||
      "Kamu adalah asisten AI yang membantu."
  };
}

function saveHistory() {
  try {
    localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history.slice(-24)));
  } catch (_) {}
}

function renderMessage(role, text, withCopy = true) {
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

function addTypingIndicator() {
  if (el.heroSection) el.heroSection.style.display = "none";
  const row = document.createElement("div");
  row.className = "msg-row assistant";
  row.innerHTML = `<div class="bubble"><div class="dots"><span></span><span></span><span></span></div></div>`;
  el.chatStream.appendChild(row);
  el.chatStream.scrollTop = el.chatStream.scrollHeight;
  return row;
}

function syncUI() {
  const cfg = getConfig();
  el.modelBadge.textContent = cfg.model;
  if (!cfg.apiKey) {
    el.statusText.textContent = "API Key belum diisi";
    el.statusText.style.color = "#fbbf24";
  } else if (cfg.apiKey.startsWith("AQ.")) {
    el.statusText.textContent = "Format key AQ.* (perlu cek endpoint)";
    el.statusText.style.color = "#fbbf24";
  } else {
    el.statusText.textContent = "Siap digunakan";
    el.statusText.style.color = "#34d399";
  }
}

async function sendPrompt(rawText) {
  const text = (rawText || "").trim();
  if (!text || isBusy) return;

  const cfg = getConfig();
  if (!cfg.apiKey) {
    openSettings();
    showToast("Isi API Key terlebih dahulu");
    return;
  }

  isBusy = true;
  el.btnSend.disabled = true;
  el.promptInput.value = "";
  el.promptInput.style.height = "auto";

  renderMessage("user", text);
  history.push({ role: "user", parts: [{ text }] });
  saveHistory();

  const typingRow = addTypingIndicator();

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cfg.model)}:generateContent?key=${encodeURIComponent(cfg.apiKey)}`;
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: cfg.systemPrompt }] },
        contents: history
      })
    });

    const data = await res.json().catch(() => ({}));
    typingRow.remove();

    if (!res.ok) {
      const apiMsg = data?.error?.message || `HTTP ${res.status}`;
      const extra = cfg.apiKey.startsWith("AQ.")
        ? " (Key berformat AQ.* biasanya bukan AI Studio API key AIza... — cek di Pengaturan)."
        : "";
      renderMessage("error", `Error Gemini: ${apiMsg}${extra}`, false);
      history.pop();
      saveHistory();
      return;
    }

    const reply =
      data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || "")
        .join("")
        .trim() || "Tidak ada respons teks.";

    renderMessage("assistant", reply);
    history.push({ role: "model", parts: [{ text: reply }] });
    saveHistory();
  } catch (err) {
    typingRow.remove();
    renderMessage("error", "Koneksi gagal. Periksa jaringan internet atau CORS.", false);
    history.pop();
    saveHistory();
  } finally {
    isBusy = false;
    el.btnSend.disabled = false;
    el.promptInput.focus();
  }
}

function openSettings() {
  const cfg = getConfig();
  el.apiKeyInput.value = cfg.apiKey;
  el.modelSelect.value = cfg.model;
  el.systemInput.value = cfg.systemPrompt;
  el.settingsModal.classList.remove("hidden");
}

function closeSettings() {
  el.settingsModal.classList.add("hidden");
}

function newChat() {
  history = [];
  saveHistory();
  el.chatStream.innerHTML = "";
  if (el.heroSection) {
    el.heroSection.style.display = "block";
    el.chatStream.appendChild(el.heroSection);
  }
  showToast("Obrolan baru dimulai");
}

// Events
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
  el.promptInput.style.height = Math.min(el.promptInput.scrollHeight, 160) + "px";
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

el.btnNewChat.addEventListener("click", newChat);
el.btnSettings.addEventListener("click", openSettings);
el.btnCloseModal.addEventListener("click", closeSettings);

el.settingsModal.addEventListener("click", (e) => {
  if (e.target === el.settingsModal) closeSettings();
});

el.btnToggleKey.addEventListener("click", () => {
  const isPass = el.apiKeyInput.type === "password";
  el.apiKeyInput.type = isPass ? "text" : "password";
  el.btnToggleKey.textContent = isPass ? "Sembunyi" : "Lihat";
});

el.btnSaveSettings.addEventListener("click", () => {
  localStorage.setItem(STORAGE_KEYS.apiKey, el.apiKeyInput.value.trim());
  localStorage.setItem(STORAGE_KEYS.model, el.modelSelect.value);
  localStorage.setItem(STORAGE_KEYS.systemPrompt, el.systemInput.value.trim());
  syncUI();
  closeSettings();
  showToast("Pengaturan disimpan");
});

el.btnResetDefaults.addEventListener("click", () => {
  Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
  history = [];
  syncUI();
  openSettings();
  showToast("Pengaturan direset");
});

// Restore previous chat
try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.history) || "[]");
  if (Array.isArray(saved) && saved.length > 0) {
    history = saved;
    for (const item of history) {
      const text = item?.parts?.map((p) => p.text || "").join("") || "";
      if (text) renderMessage(item.role === "user" ? "user" : "assistant", text);
    }
  }
} catch (_) {}

syncUI();
