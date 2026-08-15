# Frontend Design & Requirements Specification

## 1. Executive Summary & Vision
**Thinam** (தினமும் - Daily) is a zero-friction, AI-powered personal daily capture and intelligence application ("Pulse - your daily intelligence"). It provides a clean, elegant light-mode workspace where users can capture raw daily entries through **Text, Files/Documents, Images, and Audio** (video is explicitly excluded).

Thinam **automatically categorizes** entries across core life dimensions (**Personal Thoughts, Emotion & Mood, Health & Wellness, and Finance**) using AI. Users do not need to manually click category buttons next to the text area—the AI engine parses speech, text, OCR image data, and document content to classify inputs instantly in the background.

---

## 2. UI Layout Architecture (Zero-Friction Quick Capture)

```
+---------------------------------------------------------------------------------------+
| THINAM                 | Today                                         [🌤️ 72°F Sunny] |
| your daily intelligence| Sunday, April 26, 2026                                        |
|                        |                                                              |
| • Today (Active)       | +----------------------------------------------------------+ |
| • All entries          | | QUICK CAPTURE                        ✨ Auto-Categorizing | |
| • Insights             | | What did you see, learn, or think about today...         | |
|                        | |                                                          | |
| CATEGORIES             | | [🎙️ Voice] [🖼️ Image] [📁 Document]                [Add] | |
| • Personal thoughts    | +----------------------------------------------------------+ |
| • Emotion & Mood       |                                                              |
| • Health & Wellness    | +-----------+ +---------------+ +---------------+ +----------+ |
| • Finance              | | This week | | Top category  | | Spent this wk| | FutureRec| |
|                        | |   18      | | Health & Well| |    $142       | |   4      | |
|                        | | entries   | | 9 this week | | vs $200 avg   | | recs     | |
|                        | +-----------+ +---------------+ +---------------+ +----------+ |
|                        |                                                              |
| [7 day streak]         | Today's entries                                              |
| keep going!            | • HEALTH & WELLNESS - Morning walk voice memo                |
|                        | • FINANCE - Grocery receipt snapshot ($45.20)               |
|                        | • PERSONAL THOUGHT - Daily reflection                        |
+---------------------------------------------------------------------------------------+
```

---

## 3. Key UX Benefits of Zero-Friction Capture

1. **No Manual Category Buttons Required**:
   - The user doesn't need to stop and think *"Which category does this fit under?"*.
   - The input box is clean: just text, media attachment icons (`🎙️ Voice`, `🖼️ Image`, `📁 Document`), and `Add`.
2. **Instant AI Auto-Tagging**:
   - The intelligence engine classifies the entry upon submission (e.g. *"morning walk"* ➔ 🔴 Health; *"grocery receipt $45"* ➔ 🟠 Finance; *"learning React"* ➔ 🟢 Personal).
3. **Sidebar Filtering**:
   - Users can filter and explore past entries by category in the left sidebar (`Personal thoughts`, `Emotion & Mood`, `Health & Wellness`, `Finance`).
