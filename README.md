# 🎓 EduBot — Teman Belajar AI

> Chatbot edukasi berbasis AI untuk pelajar Indonesia, dibangun dengan Anthropic Claude API.

---

## 📌 Deskripsi Proyek

**EduBot** adalah chatbot AI yang dirancang sebagai teman belajar santai dan friendly untuk siswa SMP dan SMA Indonesia. EduBot mampu menjawab pertanyaan seputar mata pelajaran seperti Matematika, IPA, IPS, Sejarah, Fisika, Biologi, dan Bahasa Indonesia — menggunakan bahasa yang mudah dipahami disertai analogi kehidupan sehari-hari.

### Use Case
- **Education Bot** — membantu siswa memahami konsep pelajaran
- **Tutor Virtual** — menjelaskan langkah demi langkah untuk soal-soal
- **Study Companion** — memberikan rangkuman dan contoh soal latihan

---

## ✨ Fitur

| Fitur | Deskripsi |
|-------|-----------|
| 💬 Multi-turn Chat | Mengingat konteks percakapan sebelumnya |
| 📚 Multi-subject | Mendukung semua mata pelajaran SMP/SMA |
| 🎯 Smart Suggestions | Chip saran otomatis berdasarkan topik |
| 🗂️ Topic Shortcuts | Akses cepat ke topik populer via sidebar |
| 📱 Responsive | Berfungsi di desktop dan mobile |
| ⚡ Real-time | Jawaban cepat dari Claude AI |

---

## 🛠️ Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **AI Model**: Claude (claude-sonnet-4-20250514) via Anthropic API
- **Font**: Plus Jakarta Sans + Space Grotesk (Google Fonts)
- **Architecture**: Single-page app, no framework/dependency

---

## 📁 Struktur Proyek

```
edubot/
├── index.html    ← Struktur UI chatbot
├── style.css     ← Styling & animasi
├── app.js        ← Logic & Anthropic API integration
└── README.md     ← Dokumentasi proyek
```

---

## 🚀 Cara Menjalankan

### 1. Clone atau Download
```bash
git clone https://github.com/gitaantonia/EduBot---Teman-Belajar.git
cd edubot
```

### 2. Setup API Key

Buka file `app.js`, cari bagian berikut dan tambahkan API key kamu:

```javascript
headers: {
  "Content-Type": "application/json",
  "x-api-key": "YOUR_ANTHROPIC_API_KEY",  // ← tambahkan di sini
  "anthropic-version": "2023-06-01",
  "anthropic-dangerous-direct-browser-access": "true"
},
```

> ⚠️ **Penting**: Jangan commit API key ke GitHub. Gunakan environment variable atau backend proxy untuk production.

### 3. Buka di Browser
Buka file `index.html` langsung di browser, atau gunakan Live Server (VS Code extension):
```bash
# Dengan Python
python -m http.server 8000

# Lalu buka: http://localhost:8000
```

---

## 🤖 Konfigurasi AI

### System Prompt
EduBot dikonfigurasi dengan system prompt khusus yang mendefinisikan:
- **Karakter**: Ramah, santai, seperti kakak yang pintar
- **Gaya bahasa**: Bahasa Indonesia informal, sesekali emoji
- **Metode mengajar**: Analogi, contoh nyata, langkah demi langkah
- **Batasan**: Fokus pada pelajaran SMP/SMA

### Parameter Model
```javascript
{
  model: "claude-sonnet-4-20250514",
  max_tokens: 1000,
  system: SYSTEM_PROMPT,
  messages: conversationHistory  // multi-turn context
}
```

---

## 📸 Screenshots

> Lihat folder `/screenshots` untuk tampilan UI aplikasi.

---

## 👨‍💻 Pengembang

Dibuat sebagai **Final Project** dari kursus:
> **AI Productivity and AI API Integration for Developers** — Hacktiv8

---

## 📄 Lisensi

MIT License — bebas digunakan dan dikembangkan.
