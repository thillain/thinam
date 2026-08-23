# Thinam MVP System Architecture

> [!NOTE]
> **Thinam** (தினமும் - Daily) is a zero-friction, AI-powered personal daily capture platform. The MVP focuses strictly on a single-player personal edition, supporting Voice and Text ingestion with automated AI domain classification.

---

## 1. Executive System Vision (MVP)

Thinam provides a unified ingestion framework for personal logging (*Voice Notes and Text Logs*) without requiring manual user tagging. The engine automatically routes inputs into four core life domains (**Personal**, **Emotion**, **Health**, **Financial**). 

---

## 2. End-to-End Component Topology

The architecture follows a modular pattern built around a Next.js client, an API Gateway, an audio ingestion processor, an AI classification engine (GPT-4o), and standard PostgreSQL.

```mermaid
flowchart TB
    subgraph ClientLayer["1. Client Application Layer (Next.js)"]
        UI_Capture["Zero-Friction Capture Box<br/>(Voice, Text)"]
    end

    subgraph GatewayLayer["2. API Gateway & Security"]
        Gateway["API Gateway<br/>(/api/v1/*)"]
        Auth["NextAuth (Google/GitHub)"]
    end

    subgraph IngestionLayer["3. Ingestion Engines"]
        AudioProc["Voice Engine<br/>(MediaRecorder API)"]
        TextProc["Text Ingestor"]
    end

    subgraph IntelligenceLayer["4. Thinam AI Engine"]
        LLM_Classifier["Auto-Categorizer<br/>(4 Core Domains)"]
    end

    subgraph DataLayer["5. Storage Engine"]
        PostgreSQL[("PostgreSQL<br/>(Relational DB)")]
        ObjectStore[("S3 / MinIO<br/>(Audio Storage)")]
    end

    subgraph ExternalAPIs["6. External APIs"]
        WhisperAPI["OpenAI Whisper API"]
        OpenAI_API["OpenAI GPT-4o API"]
    end

    UI_Capture --> Gateway
    Gateway --> Auth

    Auth --> AudioProc
    Auth --> TextProc

    AudioProc --> WhisperAPI
    TextProc --> LLM_Classifier
    WhisperAPI --> LLM_Classifier

    LLM_Classifier --> OpenAI_API
    OpenAI_API --> PostgreSQL
    AudioProc --> ObjectStore
```

---

## 3. Database Entity Relationship & Schema

For the V1 MVP, the data model is simplified to support single-user accounts (no multi-tenant organizations) and basic logging (no vector embeddings).

### 3.1 Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    USERS ||--o{ LOG_ENTRIES : "creates"

    USERS {
        uuid id PK
        string email
        string name
        timestamp created_at
    }

    LOG_ENTRIES {
        uuid id PK
        uuid user_id FK
        string raw_type
        text raw_content
        text media_url
        string primary_domain
        string sentiment
        text ai_summary
        text_array tags
        timestamp created_at
    }

    CURATED_RECOMMENDATION_RESOURCES {
        uuid id PK
        string pillar
        string domain_tag
        string mood_tag
        string cognitive_effect
        text title
        text description
        text resource_url
        vector embedding
        timestamp created_at
    }

    SHIFT_SESSIONS {
        uuid id PK
        uuid user_id FK
        uuid log_entry_id FK
        string extracted_mood
        string extracted_domain
        int intensity_score
        jsonb pillar_recommendations
        text synthesis_narrative
        timestamp created_at
    }
```

### 3.2 SQL DDL Specification

```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users Table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Log Entries Table
CREATE TABLE log_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    raw_type VARCHAR(50) NOT NULL, -- 'text', 'audio'
    raw_content TEXT,               -- Transcribed speech or raw text
    media_url TEXT,                 -- URL to S3 audio asset
    primary_domain VARCHAR(50),     -- 'personal', 'emotion', 'health', 'financial'
    sentiment VARCHAR(50),          -- 'positive', 'neutral', 'reflective', 'anxious'
    ai_summary TEXT,                -- High-level 1-sentence summary
    tags TEXT[],                    -- Array of string tags
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Curated Recommendation Resources Table (3-Pillar Vector Library)
CREATE TABLE curated_recommendation_resources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pillar VARCHAR(50) NOT NULL,         -- 'auditory', 'cognitive', 'actionable'
    domain_tag VARCHAR(50) NOT NULL,     -- 'financial', 'sleep', 'time_management', 'emotion'
    mood_tag VARCHAR(100),               -- 'overwhelmed', 'anxious', 'exhausted', 'proud'
    cognitive_effect VARCHAR(100),       -- 'focus', 'delta_wave', 'cathartic', 'grounding'
    title TEXT NOT NULL,                 -- Song title, quote headline, or action title
    description TEXT,                    -- Full quote text, song description, or micro-action detail
    resource_url TEXT,                   -- Spotify URI, YouTube link, or external resource
    embedding vector(1536),             -- Semantic embedding for similarity search
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create composite index for fast pillar + domain vector queries
CREATE INDEX idx_crr_pillar_domain ON curated_recommendation_resources (pillar, domain_tag);
CREATE INDEX idx_crr_embedding ON curated_recommendation_resources USING ivfflat (embedding vector_cosine_ops);

-- Shift Sessions Table (tracks per-entry 3-Pillar recommendation runs)
CREATE TABLE shift_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    log_entry_id UUID REFERENCES log_entries(id) ON DELETE CASCADE,
    extracted_mood VARCHAR(100) NOT NULL,    -- e.g. 'anxious', 'overwhelmed'
    extracted_domain VARCHAR(100) NOT NULL,  -- e.g. 'financial', 'sleep'
    intensity_score INT CHECK (intensity_score BETWEEN 1 AND 10),
    pillar_recommendations JSONB,           -- Stores all 3 pillar outputs as structured JSON
    synthesis_narrative TEXT,               -- LLM-generated "why these were chosen" narrative
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

---

## 4. Ingestion Pipeline

### Pipeline 1: Voice Note Processing Stream

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant WebClient as Next.js Client
    participant Storage as S3 Storage
    participant Whisper as OpenAI Whisper API
    participant LLM as GPT-4o Classifier
    participant DB as PostgreSQL

    User->>WebClient: Click Record & Speak Audio Note
    WebClient->>WebClient: Capture Audio Stream (MediaRecorder API)
    WebClient->>Storage: Upload WebM Audio File
    Storage-->>WebClient: Return media_url
    WebClient->>Whisper: Send Audio File (/v1/audio/transcriptions)
    Whisper-->>WebClient: Return Transcribed Text
    WebClient->>LLM: Send Transcribed Text + Media URL
    LLM->>LLM: Extract Domain, Sentiment, Summary & Tags
    LLM->>DB: Store Log Record
    DB-->>WebClient: Return Created Entry Record
    WebClient-->>User: Render Interactive Log Card
```

---

## 5. Deployment Topology

```mermaid
flowchart TB
    subgraph Edge["1. Edge CDN"]
        Vercel["Vercel CDN"]
    end

    subgraph Compute["2. Compute"]
        NextServer["Next.js Serverless Functions"]
    end

    subgraph DataStore["3. Managed Data Tier"]
        DB[("Supabase (PostgreSQL)")]
        S3[("AWS S3 (Audio Assets)")]
    end

    subgraph ExtServices["4. External Services"]
        OpenAI["OpenAI API"]
    end

    Vercel --> NextServer
    NextServer --> DB
    NextServer --> S3
    NextServer --> OpenAI
```
