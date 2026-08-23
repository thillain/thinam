# Frontend Design & Requirements Specification

## 1. Executive Summary & Vision
**Thinam** (தினமும் - Daily) is a zero-friction, AI-powered personal daily capture and intelligence application ("Pulse - your daily intelligence"). It provides a clean, elegant light-mode workspace where users can capture raw daily entries through **Text and Audio**.

Thinam **automatically categorizes** entries across core life dimensions (**Personal Thoughts, Emotion & Mood, Health & Wellness, and Finance**) using AI. Users do not need to manually click category buttons next to the text area—the AI engine parses speech and text to classify inputs instantly in the background.

---

## 2. UI Layout Architecture (Zero-Friction Quick Capture)

```
+---------------------------------------------------------------------------------------+
| THINAM                 | Today                                                        |
| your daily intelligence| Sunday, April 26, 2026                                       |
|                        |                                                              |
| • Today (Active)       | +----------------------------------------------------------+ |
| • All entries          | | QUICK CAPTURE                        ✨ Auto-Categorizing | |
|                        | | What did you see, learn, or think about today...         | |
| CATEGORIES             | |                                                          | |
| • Personal thoughts    | | [🎙️ Voice]                                         [Add] | |
| • Emotion & Mood       | +----------------------------------------------------------+ |
| • Health & Wellness    |                                                              |
| • Finance              | +-----------+ +---------------+ +---------------+            |
|                        | | This week | | Top category  | | Spent this wk|            |
|                        | |   18      | | Health & Well| |    $142       |            |
|                        | | entries   | | 9 this week | | vs $200 avg   |            |
| [7 day streak]         | +-----------+ +---------------+ +---------------+            |
| keep going!            |                                                              |
|                        | Today's entries                                              |
|                        | • HEALTH & WELLNESS - Morning walk voice memo                |
|                        | • PERSONAL THOUGHT - Daily reflection                        |
+---------------------------------------------------------------------------------------+
```

---

## 3. Key UX Benefits of Zero-Friction Capture (MVP)

1. **No Manual Category Buttons Required**:
   - The user doesn't need to stop and think *"Which category does this fit under?"*.
   - The input box is clean: just text, media attachment icon (`🎙️ Voice`), and `Add`.
2. **Instant AI Auto-Tagging**:
   - The intelligence engine classifies the entry upon submission (e.g. *"morning walk"* ➔ 🔴 Health; *"bought groceries $45"* ➔ 🟠 Finance; *"learning React"* ➔ 🟢 Personal).
3. **Sidebar Filtering**:
   - Users can filter and explore past entries by category in the left sidebar (`Personal thoughts`, `Emotion & Mood`, `Health & Wellness`, `Finance`).
