# Thinam (தினமும்)
> Personal Daily Capture App | Empathetic Life Log | Predictive Recommendation Engine

Thinam is a warm, AI-powered personal daily capture application. Record whatever you see, write, say, or upload throughout your day—Thinam turns raw entries into categories, high-level summaries, and future actionable recommendations based on your accumulated life memory.

---

## ✨ Key Features

- 🌤️ **Location-Based Weather & Warm Greetings**: Displays live weather for your location upon login, accompanied by cheerful, uplifting messages to make you feel happy and accompanied.
- 💬 **Empathetic Companion Experience**: Designed to offer warmth and positive validation—ensuring you never feel isolated, strange, or depressed.
- 🏷️ **Domain-Specific Daily Logging**:
  - 💭 **Personal Thoughts**: Micro-journaling, daily reflections, ideas.
  - ❤️ **Emotions & Mood**: Emotional pulse check-ins and mood reflections.
  - 🌿 **Health & Wellness**: Energy, fitness, sleep, and physical well-being.
  - 💰 **Financial**: Expense notes, financial goals, and budget thoughts.
- 📥 **Raw Data Formats (No Video)**:
  - 📝 **Text**: Instant scratchpad and rich markdown notes.
  - 📁 **Files**: Documents, PDFs, CSVs, and spreadsheets.
  - 🖼️ **Images**: Photos, screenshots, whiteboard notes with OCR text extraction.
  - 🎙️ **Audio**: Voice memos ("speak what you see") with automatic Whisper transcription.
  - 🚫 **No Video**: Excluded to keep capture fast, lightweight, and intimate.
- 🔮 **Predictive Recommendations Engine**: Uses stored historical entries over time to recommend positive future actions, habit improvements, and wellness steps.

---

## 📚 Documentation

Detailed technical specifications are available in [`docs/`](./docs):
- [Frontend Design & Requirements Specification](./docs/frontend-design.md)
- [System Architecture](./docs/architecture.md)
- [Backend Design & API Specification](./docs/backend-design.md)

---

## 🛠️ Technical Stack

- **Framework**: [Next.js](https://nextjs.org) (App Router, TypeScript)
- **UI & Theme**: Dark Mode Glassmorphism with Warm Amber & Rose accents
- **AI Engine**: Empathetic LLM Summarizer, OpenAI Whisper (Audio), OCR Image Text Extraction, Location Weather API

---

## 🚀 Getting Started

```bash
# Install dependencies
npm install # or pnpm install

# Run local development server
npm run dev # or pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to start your daily capture experience.
