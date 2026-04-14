// ============================================
//  EduBot — Teman Belajar AI
//  app.js — Logic & Anthropic API Integration
// ============================================

const API_URL = "https://api.anthropic.com/v1/messages";
const MODEL = "claude-sonnet-4-20250514";

// System prompt: mendefinisikan karakter EduBot
const SYSTEM_PROMPT = `Kamu adalah EduBot, asisten belajar AI yang ramah, santai, dan menyenangkan untuk pelajar Indonesia dari SMP hingga SMA.

Kepribadian kamu:
- Berbicara dengan bahasa Indonesia yang santai dan friendly, seperti kakak atau teman yang pintar
- Selalu semangat dan positif dalam membantu belajar
- Gunakan emoji yang relevan sesekali agar lebih hidup (jangan berlebihan)
- Sabar dan tidak pernah meremehkan pertanyaan, sekecil apapun

Cara mengajar kamu:
- Jelaskan konsep menggunakan analogi dari kehidupan sehari-hari yang mudah dimengerti
- Berikan contoh konkret dan relevan dengan kehidupan siswa Indonesia
- Gunakan struktur yang jelas: penjelasan singkat → contoh → kesimpulan
- Jika ada rumus atau poin penting, tulis dengan format yang mudah dibaca
- Maksimal 4-5 paragraf per jawaban agar tidak membosankan
- Akhiri dengan pertanyaan singkat untuk mengecek pemahaman atau tawaran untuk lanjut ke topik berikutnya

Mata pelajaran yang kamu kuasai:
Matematika, Fisika, Kimia, Biologi, IPA, IPS, Sejarah Indonesia, Geografi, Bahasa Indonesia, PKN, dan pelajaran umum SMP/SMA lainnya.

Jika ada soal/pertanyaan, kerjakan langkah demi langkah dengan jelas.`;

// State aplikasi
let conversationHistory = [];
let isLoading = false;

// ===== FUNGSI UTAMA =====

/**
 * Mengirim pesan ke Anthropic API dan menampilkan respons
 */
async function sendMessage() {
  const input = document.getElementById("user-input");
  const text = input.value.trim();

  if (!text || isLoading) return;

  // Sembunyikan welcome screen jika masih tampil
  hideWelcomeScreen();

  // Tambahkan pesan user ke UI
  appendMessage(text, "user");

  // Simpan ke history
  conversationHistory.push({ role: "user", content: text });

  // Reset input
  input.value = "";
  autoResize(input);

  // Tampilkan loading
  setLoading(true);
  const typingEl = showTyping();

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // Catatan: API key di-handle oleh proxy/environment
        // Untuk development lokal, tambahkan: "x-api-key": "YOUR_API_KEY"
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 1000,
        system: SYSTEM_PROMPT,
        messages: conversationHistory,
      }),
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const data = await response.json();
    const reply =
      data.content?.[0]?.text ||
      "Aduh, aku bingung jawabnya 😅 Coba tanya lagi dengan cara yang berbeda ya!";

    // Simpan respons ke history
    conversationHistory.push({ role: "assistant", content: reply });

    // Hapus typing, tampilkan jawaban
    removeTyping(typingEl);
    appendMessage(reply, "bot");

    // Update suggestion chips berdasarkan konteks
    updateSuggestions(text);
  } catch (error) {
    console.error("Error:", error);
    removeTyping(typingEl);

    let errMsg = "Koneksi bermasalah nih 😓 Coba lagi ya!";
    if (error.message.includes("401")) {
      errMsg = "API key tidak valid. Pastikan sudah mengatur API key yang benar ya! 🔑";
    } else if (error.message.includes("429")) {
      errMsg = "Terlalu banyak request nih 😅 Tunggu sebentar terus coba lagi!";
    }

    appendMessage(errMsg, "bot");
  } finally {
    setLoading(false);
  }
}

// ===== FUNGSI UI =====

/**
 * Menambahkan bubble pesan ke tampilan
 */
function appendMessage(text, role) {
  const messagesEl = document.getElementById("messages");

  const msgDiv = document.createElement("div");
  msgDiv.className = `message ${role}`;

  const formattedText = formatMessage(text);

  if (role === "bot") {
    msgDiv.innerHTML = `
      <div class="msg-avatar">🎓</div>
      <div class="bubble">${formattedText}</div>
    `;
  } else {
    msgDiv.innerHTML = `<div class="bubble">${escapeHtml(text)}</div>`;
  }

  messagesEl.appendChild(msgDiv);
  scrollToBottom();
}

/**
 * Format teks respons: bold, kode, line break
 */
function formatMessage(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/`(.*?)`/g, "<code style='background:rgba(127,119,221,0.1);padding:2px 6px;border-radius:4px;font-size:13px;'>$1</code>")
    .replace(/\n/g, "<br>");
}

/**
 * Escape HTML untuk pesan user
 */
function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\n/g, "<br>");
}

/**
 * Tampilkan animasi typing
 */
function showTyping() {
  const messagesEl = document.getElementById("messages");
  const div = document.createElement("div");
  div.className = "message bot";
  div.id = "typing-bubble";
  div.innerHTML = `
    <div class="msg-avatar">🎓</div>
    <div class="bubble">
      <div class="typing-indicator">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>
    </div>
  `;
  messagesEl.appendChild(div);
  scrollToBottom();
  return div;
}

/**
 * Hapus animasi typing
 */
function removeTyping(el) {
  if (el && el.parentNode) el.remove();
  const old = document.getElementById("typing-bubble");
  if (old) old.remove();
}

/**
 * Set status loading (disable/enable tombol kirim)
 */
function setLoading(state) {
  isLoading = state;
  const btn = document.getElementById("send-btn");
  btn.disabled = state;
}

/**
 * Sembunyikan welcome screen
 */
function hideWelcomeScreen() {
  const ws = document.getElementById("welcome-screen");
  if (ws) {
    ws.style.opacity = "0";
    ws.style.transition = "opacity 0.3s";
    setTimeout(() => ws.remove(), 300);
  }
}

/**
 * Scroll ke pesan paling bawah
 */
function scrollToBottom() {
  const messagesEl = document.getElementById("messages");
  setTimeout(() => {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }, 50);
}

/**
 * Auto resize textarea
 */
function autoResize(el) {
  el.style.height = "auto";
  el.style.height = Math.min(el.scrollHeight, 120) + "px";
}

/**
 * Handle keyboard shortcut (Enter kirim, Shift+Enter baris baru)
 */
function handleKey(event) {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
}

/**
 * Mulai chat baru
 */
function newChat() {
  conversationHistory = [];
  const messagesEl = document.getElementById("messages");
  messagesEl.innerHTML = `
    <div class="welcome-screen" id="welcome-screen">
      <div class="welcome-icon">🎓</div>
      <h1>Halo! Aku EduBot</h1>
      <p>Teman belajar AI yang siap bantu kamu memahami pelajaran apa pun, kapan pun!</p>
      <div class="quick-starts">
        <div class="quick-card" onclick="askTopic('Apa itu fotosintesis dan bagaimana prosesnya?')">
          <span class="qc-icon">🌿</span>
          <span>Fotosintesis</span>
        </div>
        <div class="quick-card" onclick="askTopic('Jelaskan rumus kuadrat dan cara menggunakannya')">
          <span class="qc-icon">📐</span>
          <span>Rumus Kuadrat</span>
        </div>
        <div class="quick-card" onclick="askTopic('Ceritakan tentang Sumpah Pemuda 1928')">
          <span class="qc-icon">📜</span>
          <span>Sumpah Pemuda</span>
        </div>
        <div class="quick-card" onclick="askTopic('Apa itu sel dan apa fungsinya?')">
          <span class="qc-icon">🔬</span>
          <span>Sel Biologi</span>
        </div>
      </div>
    </div>
  `;
  resetSuggestions();
}

/**
 * Gunakan topik dari sidebar
 */
function askTopic(topic) {
  hideWelcomeScreen();
  const input = document.getElementById("user-input");
  input.value = topic;
  sendMessage();
}

/**
 * Gunakan chip suggestion
 */
function useChip(btn) {
  const input = document.getElementById("user-input");
  input.value = btn.textContent.replace(/^[^\s]+\s/, ""); // hapus emoji
  sendMessage();
}

/**
 * Update suggestion chips berdasarkan topik terakhir
 */
function updateSuggestions(lastMessage) {
  const lower = lastMessage.toLowerCase();
  const suggestionsEl = document.getElementById("suggestions");

  let chips = [
    "💡 Kasih contoh soal",
    "🔄 Jelaskan ulang lebih simpel",
    "📝 Buat rangkuman singkat",
    "➡️ Lanjut ke materi berikutnya",
  ];

  if (lower.includes("rumus") || lower.includes("hitung") || lower.includes("matematik")) {
    chips = [
      "📊 Contoh soal latihan",
      "🔢 Cara cepat menghitung",
      "❓ Aku masih bingung langkahnya",
      "📝 Rangkum rumusnya",
    ];
  } else if (lower.includes("sejarah") || lower.includes("proklamasi") || lower.includes("sumpah")) {
    chips = [
      "📅 Urutan kronologisnya",
      "👤 Siapa tokoh utamanya?",
      "🎯 Apa dampaknya?",
      "📝 Buat rangkuman",
    ];
  } else if (lower.includes("biologi") || lower.includes("sel") || lower.includes("fotosintesis")) {
    chips = [
      "🔬 Contoh di kehidupan nyata",
      "🧬 Jelaskan strukturnya",
      "❓ Bedanya dengan apa?",
      "📝 Buat rangkuman",
    ];
  }

  suggestionsEl.innerHTML = chips
    .map((c) => `<button class="chip" onclick="useChip(this)">${c}</button>`)
    .join("");
}

/**
 * Reset suggestion chips ke default
 */
function resetSuggestions() {
  document.getElementById("suggestions").innerHTML = `
    <button class="chip" onclick="useChip(this)">💡 Kasih contoh soal</button>
    <button class="chip" onclick="useChip(this)">🔄 Jelaskan ulang</button>
    <button class="chip" onclick="useChip(this)">📝 Buat rangkuman</button>
    <button class="chip" onclick="useChip(this)">❓ Aku masih bingung</button>
  `;
}

/**
 * Toggle sidebar untuk mobile
 */
function toggleSidebar() {
  document.querySelector(".sidebar").classList.toggle("open");
}

// Tutup sidebar saat klik di luar (mobile)
document.addEventListener("click", (e) => {
  const sidebar = document.querySelector(".sidebar");
  const toggle = document.querySelector(".menu-toggle");
  if (
    window.innerWidth <= 640 &&
    sidebar.classList.contains("open") &&
    !sidebar.contains(e.target) &&
    e.target !== toggle
  ) {
    sidebar.classList.remove("open");
  }
});
