# Thinam Backend Design & API Specification

## 1. Executive Vision
The **Thinam Backend** is a high-performance REST & Event-Driven AI Service built with Next.js API Routes / Node.js. It handles multi-modal data ingestion (Audio, Text, OCR Images, Documents - Video excluded), automated AI categorization, location weather integration, team executive digests, and predictive recommendations.

---

## 2. API Endpoint Specification

### 2.1 Multi-Modal Ingestion API
```http
POST /api/v1/entries
Content-Type: multipart/form-data
Authorization: Bearer <JWT_TOKEN>
```
**Form Parameters**:
- `type`: `"text"` | `"audio"` | `"image"` | `"document"`
- `content`: Text string (if type === "text")
- `file`: Binary file upload (audio webm, image png/jpg, document pdf/docx)
- `visibility`: `"private"` | `"team"` | `"public_network"`

**Response (201 Created)**:
```json
{
  "status": "success",
  "data": {
    "id": "e89b4f2c-7b2a-4a2e-b6a8-2c9e8d4f1001",
    "raw_type": "audio",
    "transcription": "Feeling super energized after a 20 minute morning walk outside!",
    "primary_domain": "health",
    "sentiment": "positive",
    "summary": "Morning 20-min outdoor walk boosted vitality and mood.",
    "tags": ["Morning Walk", "Vitality", "Health"],
    "visibility": "private",
    "created_at": "2026-04-26T09:14:00Z"
  }
}
```

---

### 2.2 Location Weather Greeting API
```http
GET /api/v1/weather?lat=37.7749&lon=-122.4194
Authorization: Bearer <JWT_TOKEN>
```
**Response (200 OK)**:
```json
{
  "location": "San Francisco, CA",
  "temperature_f": 72,
  "condition": "Sunny",
  "greeting": "🌤️ 72°F Sunny in San Francisco — A warm, calm day to capture your logs and reflections.",
  "companion_note": "A bright morning is a wonderful time for a quick walk outside!"
}
```

---

### 2.3 Executive Team Digest & Portfolio API
```http
GET /api/v1/analytics/digest?workspace=team&period=weekly
Authorization: Bearer <JWT_TOKEN>
```
**Response (200 OK)**:
```json
{
  "workspace": "Enterprise Engineering Team",
  "total_entries": 18,
  "top_domain": "Engineering",
  "domain_breakdown": {
    "engineering": 9,
    "product": 4,
    "finance": 3,
    "health": 2
  },
  "executive_summary": "Team logged 18 updates this week. Next.js 15 migration completed across core services. 0 major blockers reported.",
  "active_blockers": []
}
```

---

### 2.4 Memory-Driven Predictive Recommendation API
```http
GET /api/v1/recommendations
Authorization: Bearer <JWT_TOKEN>
```
**Response (200 OK)**:
```json
{
  "recommendations": [
    {
      "id": "rec_01",
      "category": "health",
      "insight": "Historical logs show your energy peaks on days when you record a morning walk before 9:30 AM.",
      "action_recommended": "Schedule a 15-minute outdoor walk tomorrow morning.",
      "confidence_score": 0.92
    },
    {
      "id": "rec_02",
      "category": "financial",
      "insight": "Weekly grocery spending is currently $142 vs your $200 average threshold.",
      "action_recommended": "You're on track for your weekly financial budget!",
      "confidence_score": 0.88
    }
  ]
}
```

---

### 2.5 3-Pillar Shift Recommendations API
```http
POST /api/v1/recommendations/shift
Content-Type: application/json
Authorization: Bearer <JWT_TOKEN>
```
**Request Body**:
```json
{
  "log_entry_id": "e89b4f2c-7b2a-4a2e-b6a8-2c9e8d4f1001",
  "raw_content": "I feel completely overwhelmed — rent is due, my sleep has been broken all week and I can't focus on anything."
}
```

**Response (200 OK)**:
```json
{
  "shift_session_id": "ss_9d2b4f7c-1e3a-44b2-bfa1-9c3d7e6f2002",
  "extracted_context": {
    "mood": "overwhelmed",
    "domain": "financial",
    "intensity": 8
  },
  "synthesis_narrative": "You're carrying a heavy load right now — financial pressure and sleep deprivation are co-occurring stressors. These resources were chosen to physically slow your nervous system first, then reframe your control before taking one concrete financial step.",
  "pillars": {
    "auditory": {
      "pillar": "🎵 Auditory Shift",
      "cognitive_effect": "Delta Wave / Stress Reduction",
      "title": "528Hz Deep Healing Frequency",
      "description": "Binaural delta wave ambient track clinically associated with reduced cortisol. Best with headphones.",
      "resource_url": "https://open.spotify.com/track/example_delta_wave"
    },
    "cognitive": {
      "pillar": "💡 Cognitive Shift",
      "framing": "Stoic Resilience / Epictetus",
      "title": "The Dichotomy of Control",
      "description": "'Make the best use of what is in your power, and take the rest as it happens.' — Epictetus. Financial storms are external. Your response is internal and always yours."
    },
    "actionable": {
      "pillar": "🛠 Actionable Shift",
      "type": "5-Minute Financial Audit",
      "title": "Cancel One Unused Subscription Today",
      "description": "Open your bank app right now. Find one subscription you haven't used this month. Cancel it. Micro-wins against financial fog restore your sense of agency.",
      "estimated_time": "5 minutes"
    }
  }
}
```

---

## 3. AI Service Engine Prompts

### 3.1 Domain Categorization Prompt Template
```handlebars
You are Thinam's Intelligent Personal & Enterprise Life Log Classifier.
Analyze the following multi-modal input (text, transcribed speech, or OCR content).

Input Content: "{{RAW_CONTENT}}"
Input Format: "{{RAW_TYPE}}"

Classify this entry accurately into:
1. Primary Domain: Exactly one of ['personal', 'emotion', 'health', 'financial', 'engineering', 'product']
2. Sentiment: Exactly one of ['positive', 'neutral', 'reflective', 'anxious']
3. High-level Summary: One concise sentence summarizing the core experience.
4. Relevant Tags: 2-4 keywords.

Return valid JSON:
{
  "primary_domain": "string",
  "sentiment": "string",
  "summary": "string",
  "tags": ["string"]
}
```

---

### 3.2 Executive Team Digest Prompt Template
```handlebars
You are Thinam Enterprise Digest Generator.
Synthesize the following {{TOTAL_COUNT}} team updates logged during {{PERIOD}}.

Logs Array: {{LOGS_JSON}}

Generate:
1. Executive TL;DR (max 2 sentences for team leads).
2. Domain Breakdown counts.
3. Highlighted Team Achievements.
4. Critical Blockers (if any detected).

Return valid JSON.
```

---

### 3.3 Mood & Domain Extraction Prompt Template (Structured Output)
```handlebars
You are Thinam's Empathetic State Analyzer.
A user has submitted the following personal log entry.

Input: "{{RAW_CONTENT}}"

Extract precisely:
1. Core Mood: Exactly one of ['overwhelmed', 'anxious', 'exhausted', 'frustrated', 'proud', 'calm', 'hopeful', 'sad']
2. Problem Domain: Exactly one of ['financial', 'sleep', 'time_management', 'relationship', 'health', 'work', 'emotion']
3. Intensity Score: Integer from 1 (mild) to 10 (crisis-level)

Return valid JSON only:
{
  "mood": "string",
  "domain": "string",
  "intensity": number
}
```

---

### 3.4 3-Pillar Shift Synthesis Prompt Template
```handlebars
You are Thinam's Empathetic Companion and Shift Architect.

User State:
- Mood: {{MOOD}}
- Domain: {{DOMAIN}}
- Intensity: {{INTENSITY}} / 10

Matched Resources (from vector similarity search):
- Auditory: {{AUDITORY_RESOURCE}}
- Cognitive: {{COGNITIVE_RESOURCE}}
- Actionable: {{ACTIONABLE_RESOURCE}}

Generate a personalized synthesis narrative (2-3 sentences max) explaining:
1. Why this specific combination was chosen for the user's exact state.
2. The physiological or psychological mechanism behind the recommendation.
3. Use empathetic, grounding language — not generic motivation.

Return valid JSON:
{
  "synthesis_narrative": "string"
}
```
