# Thinam System Architecture & Enterprise / Social Specification

> [!NOTE]
> **Thinam** (தினமும் - Daily) is an empathetic, AI-powered daily multi-modal capture and intelligence platform. It scales across three operational tiers: Personal Zero-Friction Logging, Enterprise Workspace Intelligence, and Professional Build-in-Public Networks.

---

## 1. Executive System Vision & Operational Tiers

Thinam provides a unified ingestion framework for multi-modal data (*Audio Voice Notes, Text Logs, Photos/Screenshots, and PDF/DOCX Documents*) without requiring manual user tagging. The engine automatically routes inputs into four core life domains (**Personal**, **Emotion**, **Health**, **Financial**) and workspace domains (**Engineering**, **Product**).

### 1.1 Operational Tiers Overview

```mermaid
flowchart LR
    subgraph ThinamPlatform ["Thinam Operational Platform Architecture"]
        direction TB
        
        subgraph Tier1 ["Personal Edition"]
            P1 ["Zero-Friction Daily Log (Voice/Text)"]
            P2 ["Automated 4-Domain Classification"]
            P3 ["Location Weather Greetings"]
            P4 ["Predictive Personal Habit Insights"]
        end

        subgraph Tier2 ["Enterprise Edition"]
            E1 ["Multi-Tenant Team Workspaces"]
            E2 ["Automated Voice/Text Standups"]
            E3 ["Document & Receipt OCR"]
            E4 ["Executive Weekly TL;DR Digests"]
            E5 ["SAML 2.0 / Okta SSO & RLS"]
        end

        subgraph Tier3 ["Professional & Social"]
            S1 ["Build in Public Stream"]
            S2 ["Monthly Accomplishment Digest"]
            S3 ["Peer Learning Networks"]
        end
    end
```

---

## 2. End-to-End System Architecture

The architecture follows a modular, layer-separated pattern built around a Next.js client, an API Gateway with SAML/OAuth2 authentication, multi-modal ingestion processors, an AI classification/synthesis engine, and PostgreSQL with `pgvector` storage.

### 2.1 High-Level Component Topology

```mermaid
flowchart TB
    subgraph ClientLayer ["1. Client Application Layer (Next.js 15)"]
        UI_Capture ["Zero-Friction Capture Box\n(Voice, Text, Photo, Doc)"]
        UI_Weather ["Location & Weather Widget"]
        UI_Workspace ["Workspace Switcher\n(Personal / Enterprise / Public)"]
    end

    subgraph GatewayLayer ["2. API Gateway & Security"]
        Gateway ["API Gateway\n(/api/v1/*)"]
        Auth ["NextAuth / OAuth2 / SAML SSO"]
        RLS_Guard ["Tenant Context & RLS Guard"]
        RateLimiter ["Rate Limiter & Input Validator"]
    end

    subgraph IngestionLayer ["3. Multi-Modal Ingestion Engines"]
        AudioProc ["Voice Engine\n(MediaRecorder API)"]
        OCRProc ["Vision & Document OCR\n(GPT-4 Vision / Tesseract)"]
        TextProc ["Text & Weather Ingestor"]
    end

    subgraph IntelligenceLayer ["4. Thinam AI Intelligence Engine"]
        LLM_Classifier ["Auto-Categorizer\n(4 Core Domains)"]
        LLM_Persona ["Empathetic Companion Persona"]
        LLM_Digest ["Executive TL;DR Summarizer"]
        Predictive_Engine ["Predictive Habit Rec Engine"]
    end

    subgraph DataLayer ["5. Storage & Vector DB Engine"]
        PostgreSQL [("PostgreSQL\n(Relational Metadata)")]
        PgVector [("pgvector\n(1536-dim Embeddings)")]
        ObjectStore [("S3 / MinIO\n(Audio & Media Storage)")]
    end

    subgraph ExternalAPIs ["6. External API Integrations"]
        WhisperAPI ["OpenAI Whisper API"]
        OpenAI_API ["OpenAI GPT-4o API"]
        WeatherAPI ["OpenWeatherMap API"]
    end

    UI_Capture --> Gateway
    UI_Weather --> Gateway
    UI_Workspace --> Gateway

    Gateway --> Auth
    Auth --> RLS_Guard
    RLS_Guard --> RateLimiter

    RateLimiter --> AudioProc
    RateLimiter --> OCRProc
    RateLimiter --> TextProc

    AudioProc --> WhisperAPI
    OCRProc --> OpenAI_API
    TextProc --> LLM_Classifier

    WhisperAPI --> LLM_Classifier
    OpenAI_API --> LLM_Classifier

    LLM_Classifier --> LLM_Persona
    LLM_Classifier --> LLM_Digest
    LLM_Classifier --> Predictive_Engine

    LLM_Classifier --> PostgreSQL
    LLM_Classifier --> PgVector
    AudioProc --> ObjectStore
    OCRProc --> ObjectStore

    TextProc --> WeatherAPI
```

---

## 3. Core Database Schemas & Entity Relationships

The data model uses PostgreSQL with the `pgvector` extension for vector similarity search. Multi-tenancy is enforced using `organization_id` foreign keys and PostgreSQL Row-Level Security (RLS).

### 3.1 Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    ORGANIZATIONS ||--o{ USERS : "has many"
    USERS ||--o{ LOG_ENTRIES : "creates"
    ORGANIZATIONS ||--o{ LOG_ENTRIES : "owns"
    USERS ||--o{ HABIT_INSIGHTS : "generates"
    ORGANIZATIONS ||--o{ AUDIT_LOGS : "logs"
    LOG_ENTRIES ||--o{ SHIFT_SESSIONS : "triggers"
    CURATED_RECOMMENDATION_RESOURCES ||--o{ SHIFT_SESSIONS : "referenced in"

    ORGANIZATIONS {
        uuid id PK
        string name
        string plan_tier
        timestamp created_at
    }

    USERS {
        uuid id PK
        uuid organization_id FK
        string email
        string name
        string role
        string location_city
        timestamp created_at
    }

    LOG_ENTRIES {
        uuid id PK
        uuid user_id FK
        uuid organization_id FK
        string raw_type
        text raw_content
        text media_url
        string primary_domain
        string sentiment
        string visibility
        text ai_summary
        text_array tags
        vector embedding
        timestamp created_at
    }

    HABIT_INSIGHTS {
        uuid id PK
        uuid user_id FK
        string category
        text insight_text
        text recommended_action
        float confidence_score
        timestamp created_at
    }

    AUDIT_LOGS {
        uuid id PK
        uuid organization_id FK
        uuid user_id FK
        string action
        string resource_type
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
-- Core Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";

-- Organizations Table
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    plan_tier VARCHAR(50) DEFAULT 'enterprise', -- 'personal', 'team', 'enterprise'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Users Table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255),
    role VARCHAR(50) DEFAULT 'member', -- 'admin', 'manager', 'member'
    location_city VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Multi-Modal Log Entries Table
CREATE TABLE log_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    raw_type VARCHAR(50) NOT NULL, -- 'text', 'audio', 'image', 'document' (NO VIDEO)
    raw_content TEXT,               -- Raw text, transcribed speech, or OCR extracted text
    media_url TEXT,                 -- URL to S3 audio/file/image asset
    primary_domain VARCHAR(50),     -- 'personal', 'emotion', 'health', 'financial', 'engineering'
    sentiment VARCHAR(50),          -- 'positive', 'neutral', 'reflective', 'anxious'
    visibility VARCHAR(50) DEFAULT 'private', -- 'private', 'team', 'public_network'
    ai_summary TEXT,                -- High-level 1-sentence summary
    tags TEXT[],                    -- Array of tags e.g. ['React', 'Walk', 'Receipt']
    embedding vector(1536),         -- Vector embedding for historical memory search
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Predictive Habit Insights Table
CREATE TABLE habit_insights (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    category VARCHAR(50) NOT NULL,
    insight_text TEXT NOT NULL,
    recommended_action TEXT NOT NULL,
    confidence_score FLOAT DEFAULT 0.0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Security Audit Logs Table
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(100) NOT NULL,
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

## 4. Multi-Modal Processing Pipelines

### Pipeline 1: Voice Note Processing Stream

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant WebClient as Next.js Client
    participant Storage as S3 / MinIO Storage
    participant Whisper as OpenAI Whisper API
    participant LLM as GPT-4o Classifier
    participant VectorDB as PostgreSQL (pgvector)

    User->>WebClient: Click Record & Speak Audio Note
    WebClient->>WebClient: Capture Audio Stream (MediaRecorder API)
    WebClient->>Storage: Upload WebM Audio File
    Storage-->>WebClient: Return media_url
    WebClient->>Whisper: Send Audio File (/v1/audio/transcriptions)
    Whisper-->>WebClient: Return Transcribed Text
    WebClient->>LLM: Send Transcribed Text + Media URL
    LLM->>LLM: Extract Domain, Sentiment, Summary & Tags
    LLM->>VectorDB: Generate 1536-dim Embedding & Store Log Record
    VectorDB-->>WebClient: Return Created Entry Record
    WebClient-->>User: Render Interactive Log Card & AI Companion Greeting
```

### Pipeline 2: Image & Document OCR Processing Pipeline

```mermaid
flowchart TD
    A["User Drops Media (PNG, JPG, PDF, DOCX)"] --> B{"Determine File Extension"}
    
    B -- "Image (PNG/JPG/WEBP)" --> C["GPT-4 Vision / Tesseract OCR Engine"]
    B -- "Document (PDF/DOCX/CSV)" --> D["PDF Parser / DocX Text Stream Extractor"]
    
    C --> E["Extracted Plaintext Stream"]
    D --> E
    
    E --> F["AI Multi-Domain Classifier"]
    
    F --> G{"Classify Domain"}
    G -- "Receipt / Spending" --> H["Domain: Financial"]
    G -- "Lab Result / Vital Log" --> I["Domain: Health"]
    G -- "Code / Architecture Schema" --> J["Domain: Engineering"]
    G -- "Journal / Emotional Reflection" --> K["Domain: Emotion / Personal"]
    
    H --> L["Generate Summary, Sentiment & Tags"]
    I --> L
    J --> L
    K --> L
    
    L --> M["Persist in PostgreSQL + pgvector + Upload Media to S3"]
```

### Pipeline 3: Executive Team Digest Synthesis Pipeline

```mermaid
sequenceDiagram
    autonumber
    actor TeamLead as Team Manager / Executive
    participant Gateway as API Gateway
    participant Analytics as Analytics Digest Engine
    participant VectorDB as PostgreSQL Store
    participant Summarizer as GPT-4o Executive Synthesizer
    participant Dashboard as Team Portal UI

    TeamLead->>Gateway: GET /api/v1/analytics/digest?workspace=team&period=weekly
    Gateway->>Analytics: Validate Role (admin/manager) & Organization RLS
    Analytics->>VectorDB: Query Team Log Entries (Past 7 Days)
    VectorDB-->>Analytics: Return Aggregated Entry Dataset
    Analytics->>Summarizer: Send Aggregated Entries JSON + Prompt Template
    Summarizer->>Summarizer: Synthesize TL;DR, Domain Breakdown & Detect Blockers
    Summarizer-->>Analytics: Return Digest JSON Object
    Analytics-->>Gateway: 200 OK Response
    Gateway-->>Dashboard: Render Interactive Executive Digest Widget
```

### Pipeline 4: Memory-Driven RAG & Predictive Habit Engine

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant App as Thinam Application
    participant Weather as OpenWeather API
    participant VectorDB as pgvector Memory Store
    participant RecEngine as Predictive Habit Engine
    participant UI as Dashboard View

    User->>App: Open Dashboard / Request Daily Insights
    App->>Weather: Fetch Current City Weather (lat, lon)
    Weather-->>App: Return 72°F Sunny + Greeting Context
    App->>VectorDB: Perform Cosine Similarity Vector Search (user_id + 30 day logs)
    VectorDB-->>App: Return Relevant Historical Memory Vectors
    App->>RecEngine: Synthesize Weather Context + Historical Memory
    RecEngine->>RecEngine: Detect Correlation (e.g., Morning walk -> +40% daily energy)
    RecEngine-->>UI: Display Personalized Habit Recommendation & Contextual Greeting
```

### Pipeline 5: 3-Pillar Shift Recommendation Engine

This pipeline transforms a raw log entry into a structured 3-pillar personalized recommendation set using LLM structured output extraction, pgvector semantic search against the curated resource library, and a final LLM synthesis pass.

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant App as Thinam Client
    participant LLM_Extract as LLM Structured Output (GPT-4o)
    participant VectorDB as pgvector Curated Library
    participant LLM_Synth as LLM Synthesis Engine
    participant UI as 3-Pillar Shift Drawer

    User->>App: Submit raw log entry (text / voice transcription)
    App->>LLM_Extract: POST /api/v1/recommendations/shift\nPayload: { raw_content }
    LLM_Extract->>LLM_Extract: Extract structured output\n{ mood, domain, intensity }
    LLM_Extract-->>App: Return { mood: "anxious", domain: "financial", intensity: 8 }

    par Parallel Vector Search (3 Pillars)
        App->>VectorDB: Query pillar=auditory, domain=financial, mood=anxious
        VectorDB-->>App: Return top-3 matched songs (cosine similarity)
        App->>VectorDB: Query pillar=cognitive, domain=financial, mood=anxious
        VectorDB-->>App: Return top-3 matched quotes/framings
        App->>VectorDB: Query pillar=actionable, domain=financial, mood=anxious
        VectorDB-->>App: Return top-3 micro-actions
    end

    App->>LLM_Synth: Send matched resources + extracted context
    LLM_Synth->>LLM_Synth: Generate personalized synthesis narrative\n("Why these were chosen for your state")
    LLM_Synth-->>App: Return { auditory, cognitive, actionable, narrative }
    App-->>UI: Render 3-Pillar Shift Drawer\n(🎵 Auditory · 💡 Cognitive · 🛠 Actionable)
```

---

## 5. Security & Multi-Tenant Isolation Architecture

Thinam implements strict tenant boundary enforcement using PostgreSQL Row-Level Security (RLS) coupled with SAML 2.0 and OAuth2 authorization checks.

### 5.1 Multi-Tenant Request Authorization Flow

```mermaid
flowchart TD
    subgraph ClientReq ["1. Incoming HTTP Request"]
        Req ["POST /api/v1/entries\nHeader: Authorization Bearer <JWT>"]
    end

    subgraph AuthLayer ["2. API Gateway Authorization"]
        VerifyToken ["Verify JWT Signature / Okta Session"]
        ExtractContext ["Extract user_id & organization_id"]
    end

    subgraph DBLayer ["3. PostgreSQL Engine (Row-Level Security)"]
        SetTenant ["SET LOCAL app.current_tenant = organization_id"]
        RLSPolicy {"Postgres RLS Policy Guard"}
        
        RLSPolicy -- "Match Tenant" --> Pass ["SELECT / INSERT Execution Allowed"]
        RLSPolicy -- "Mismatch Tenant" --> Reject ["Access Denied (403 Forbidden Error)"]
    end

    Req --> VerifyToken
    VerifyToken --> ExtractContext
    ExtractContext --> SetTenant
    SetTenant --> RLSPolicy
```

### 5.2 Enterprise Security Matrix

| Feature | Implementation | Compliance Standard |
| :--- | :--- | :--- |
| **Data Encryption at Rest** | AES-256 Volume & Storage Encryption | SOC2 Type II, ISO 27001 |
| **Data Encryption in Transit** | TLS 1.3 Strict HTTPS Protocol | OWASP Top 10 |
| **Multi-Tenant Isolation** | PostgreSQL Row-Level Security (RLS) | Enterprise Multi-Tenancy |
| **Authentication** | SAML 2.0 / OAuth2 (Okta, Azure AD, Google) | Enterprise SSO |
| **Audit Logging** | Immutable `audit_logs` SQL Records | HIPAA / Enterprise Audit |

---

## 6. Infrastructure & Deployment Topology

```mermaid
flowchart TB
    subgraph Edge ["1. Global Edge CDN"]
        Vercel ["Vercel CDN / Edge Network\n(Global Anycast Routing)"]
    end

    subgraph Compute ["2. Application Compute"]
        NextServer ["Next.js 15 Serverless Functions\n(Node.js Runtime)"]
    end

    subgraph DataStore ["3. Managed Data Tier"]
        DB [("Supabase / Managed PostgreSQL\n(PostgreSQL 16 + pgvector)")]
        S3 [("AWS S3 / MinIO Storage\n(Audio/Doc Asset Buckets)")]
        Redis [("Upstash Redis\n(Session & Rate-Limiting Cache)")]
    end

    subgraph ExtServices ["4. External AI & Context Services"]
        OpenAI ["OpenAI API (GPT-4o & Whisper)"]
        Weather ["OpenWeatherMap API"]
    end

    Vercel --> NextServer
    NextServer --> DB
    NextServer --> S3
    NextServer --> Redis
    NextServer --> OpenAI
    NextServer --> Weather
```
