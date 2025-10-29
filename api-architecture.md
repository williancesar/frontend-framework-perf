# Pokédex API Architecture

## System Overview

This document provides visual representations of the Pokédex API architecture, data flow, and component interactions.

---

## High-Level Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        WEB[Web Browser]
        MOBILE[Mobile App]
        CLI[CLI Tools]
    end

    subgraph "API Layer - Framework Implementations"
        NEXT[Next.js Server]
        NEST[NestJS Server]
        SVELTE[SvelteKit Server]
    end

    subgraph "Caching Layer"
        REDIS[(Redis Cache)]
    end

    subgraph "Data Layer"
        PG[(PostgreSQL)]
        MV[Materialized Views]
    end

    WEB --> NEXT
    WEB --> NEST
    WEB --> SVELTE
    MOBILE --> NEXT
    MOBILE --> NEST
    MOBILE --> SVELTE
    CLI --> NEXT
    CLI --> NEST
    CLI --> SVELTE

    NEXT --> REDIS
    NEST --> REDIS
    SVELTE --> REDIS

    NEXT --> PG
    NEST --> PG
    SVELTE --> PG

    PG --> MV
```

---

## Request Flow Architecture

```mermaid
sequenceDiagram
    participant Client
    participant Middleware
    participant Controller
    participant Cache
    participant Service
    participant Database

    Client->>Middleware: HTTP Request
    Middleware->>Middleware: Validate Auth (if protected)
    Middleware->>Middleware: Rate Limiting
    Middleware->>Controller: Forward Request

    Controller->>Controller: Parse & Validate
    Controller->>Cache: Check Cache Key

    alt Cache Hit
        Cache-->>Controller: Return Cached Data
        Controller-->>Client: JSON Response (200)
    else Cache Miss
        Cache-->>Controller: Cache Miss
        Controller->>Service: Execute Business Logic
        Service->>Database: SQL Query
        Database-->>Service: Query Results
        Service-->>Controller: Processed Data
        Controller->>Cache: Store in Cache
        Controller-->>Client: JSON Response (200)
    end
```

---

## Data Layer Architecture

```mermaid
graph LR
    subgraph "Application Queries"
        LIST[List Pokémon]
        DETAIL[Get Details]
        SEARCH[Search]
        FAV[User Favorites]
    end

    subgraph "Database Objects"
        TABLES[(Core Tables)]
        MV[Materialized View:<br/>pokemon_complete]
        FUNC[Functions:<br/>search, filter, favorites]
        IDX[Indexes:<br/>Performance optimization]
    end

    LIST --> MV
    DETAIL --> MV
    SEARCH --> FUNC
    FAV --> FUNC

    MV --> TABLES
    FUNC --> TABLES
    FUNC --> IDX
    MV --> IDX
```

---

## Authentication Flow

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant Redis
    participant Database

    Note over Client,Database: Registration
    Client->>API: POST /api/auth/register
    API->>Database: Check email uniqueness
    API->>API: Hash password (bcrypt)
    API->>Database: INSERT user
    API->>API: Generate JWT tokens
    API->>Redis: Store refresh token
    API-->>Client: { user, tokens }

    Note over Client,Database: Login
    Client->>API: POST /api/auth/login
    API->>Database: SELECT user by email
    API->>API: Verify password
    API->>API: Generate JWT tokens
    API->>Redis: Store refresh token
    API-->>Client: { user, tokens }

    Note over Client,Database: Protected Request
    Client->>API: GET /api/favorites<br/>(Bearer token)
    API->>API: Verify JWT
    API->>Database: Query favorites
    API-->>Client: { favorites }

    Note over Client,Database: Token Refresh
    Client->>API: POST /api/auth/refresh
    API->>Redis: Validate refresh token
    API->>API: Generate new access token
    API->>Redis: Store new refresh token
    API-->>Client: { tokens }

    Note over Client,Database: Logout
    Client->>API: POST /api/auth/logout
    API->>Redis: Delete refresh token
    API-->>Client: { success }
```

---

## Caching Architecture

```mermaid
graph TB
    subgraph "Request Path"
        REQ[Incoming Request]
        PARSE[Parse Parameters]
        GEN_KEY[Generate Cache Key]
    end

    subgraph "Cache Layer"
        CHECK{Check Redis}
        HIT[Cache Hit]
        MISS[Cache Miss]
    end

    subgraph "Data Fetching"
        DB[Query Database]
        PROC[Process Results]
        STORE[Store in Cache]
    end

    subgraph "Response"
        RESP[Return Response]
    end

    REQ --> PARSE
    PARSE --> GEN_KEY
    GEN_KEY --> CHECK

    CHECK -->|Hit| HIT
    CHECK -->|Miss| MISS

    HIT --> RESP
    MISS --> DB
    DB --> PROC
    PROC --> STORE
    STORE --> RESP

    style HIT fill:#90EE90
    style MISS fill:#FFB6C1
```

---

## Cache Invalidation Strategy

```mermaid
graph LR
    subgraph "Triggers"
        UPDATE[Data Update]
        CREATE[Data Create]
        DELETE[Data Delete]
        TTL[TTL Expiration]
    end

    subgraph "Invalidation Methods"
        SPECIFIC[Specific Key Delete]
        PATTERN[Pattern-based Delete]
        AUTO[Automatic Expiry]
    end

    subgraph "Cache Types"
        DETAIL_CACHE[Detail Cache]
        LIST_CACHE[List Cache]
        SEARCH_CACHE[Search Cache]
    end

    UPDATE --> SPECIFIC
    UPDATE --> PATTERN
    CREATE --> PATTERN
    DELETE --> SPECIFIC
    DELETE --> PATTERN
    TTL --> AUTO

    SPECIFIC --> DETAIL_CACHE
    PATTERN --> LIST_CACHE
    PATTERN --> SEARCH_CACHE
    AUTO --> DETAIL_CACHE
    AUTO --> LIST_CACHE
    AUTO --> SEARCH_CACHE
```

---

## Database Schema Overview

```mermaid
erDiagram
    POKEMON ||--o{ POKEMON_TYPES : has
    POKEMON ||--o{ POKEMON_ABILITIES : has
    POKEMON ||--|| STATS : has
    POKEMON ||--o{ USER_FAVORITES : "favorited by"
    TYPES ||--o{ POKEMON_TYPES : "assigned to"
    ABILITIES ||--o{ POKEMON_ABILITIES : "assigned to"
    USERS ||--o{ USER_FAVORITES : favorites
    USERS ||--o{ USER_COLLECTIONS : owns
    USER_COLLECTIONS ||--o{ COLLECTION_ITEMS : contains
    POKEMON ||--o{ COLLECTION_ITEMS : "in collections"

    POKEMON {
        int id PK
        int national_dex_number
        string name
        decimal height
        decimal weight
        int base_experience
        string sprite_url
        string description
        boolean is_legendary
        boolean is_mythical
    }

    TYPES {
        int id PK
        string name
        string color_hex
    }

    ABILITIES {
        int id PK
        string name
        string description
    }

    STATS {
        int pokemon_id PK
        int hp
        int attack
        int defense
        int special_attack
        int special_defense
        int speed
        int total
    }

    USERS {
        uuid id PK
        string email
        string username
        string password_hash
        string display_name
    }

    USER_FAVORITES {
        uuid user_id PK
        int pokemon_id PK
        string notes
        timestamp created_at
    }
```

---

## API Endpoint Hierarchy

```mermaid
graph TD
    ROOT[/api]

    ROOT --> POKEMON[/pokemon]
    ROOT --> TYPES[/types]
    ROOT --> AUTH[/auth]
    ROOT --> FAVORITES[/favorites]

    POKEMON --> P_LIST[GET / - List]
    POKEMON --> P_ID[GET /:id - Detail]
    POKEMON --> P_SEARCH[GET /search - Search]

    TYPES --> T_LIST[GET / - List All]

    AUTH --> A_REGISTER[POST /register]
    AUTH --> A_LOGIN[POST /login]
    AUTH --> A_LOGOUT[POST /logout]
    AUTH --> A_REFRESH[POST /refresh]
    AUTH --> A_ME[GET /me]

    FAVORITES --> F_LIST[GET / - List]
    FAVORITES --> F_ADD[POST /:pokemonId - Add]
    FAVORITES --> F_REMOVE[DELETE /:pokemonId - Remove]

    style P_LIST fill:#E8F5E9
    style P_ID fill:#E8F5E9
    style P_SEARCH fill:#E8F5E9
    style T_LIST fill:#E8F5E9
    style A_REGISTER fill:#FFF9C4
    style A_LOGIN fill:#FFF9C4
    style A_LOGOUT fill:#FFEBEE
    style A_REFRESH fill:#FFF9C4
    style A_ME fill:#FFEBEE
    style F_LIST fill:#FFEBEE
    style F_ADD fill:#FFEBEE
    style F_REMOVE fill:#FFEBEE

    classDef public fill:#E8F5E9
    classDef auth fill:#FFF9C4
    classDef protected fill:#FFEBEE
```

**Legend:**
- 🟢 Green: Public endpoints
- 🟡 Yellow: Authentication endpoints
- 🔴 Red: Protected endpoints

---

## Error Handling Flow

```mermaid
graph TD
    REQ[Request] --> VALIDATE{Validate Input}

    VALIDATE -->|Invalid| VAL_ERR[400 Validation Error]
    VALIDATE -->|Valid| AUTH{Check Auth}

    AUTH -->|Missing/Invalid| AUTH_ERR[401 Unauthorized]
    AUTH -->|Valid| RATE{Rate Limit}

    RATE -->|Exceeded| RATE_ERR[429 Too Many Requests]
    RATE -->|OK| PROCESS{Process Request}

    PROCESS -->|Not Found| NOT_FOUND[404 Not Found]
    PROCESS -->|Conflict| CONFLICT[409 Conflict]
    PROCESS -->|Server Error| SERVER_ERR[500 Internal Error]
    PROCESS -->|Success| SUCCESS[200/201 Success]

    VAL_ERR --> FORMAT[Format Error Response]
    AUTH_ERR --> FORMAT
    RATE_ERR --> FORMAT
    NOT_FOUND --> FORMAT
    CONFLICT --> FORMAT
    SERVER_ERR --> FORMAT
    SUCCESS --> FORMAT

    FORMAT --> RESPONSE[Return JSON Response]

    style VAL_ERR fill:#FFCDD2
    style AUTH_ERR fill:#FFCDD2
    style RATE_ERR fill:#FFCDD2
    style NOT_FOUND fill:#FFCDD2
    style CONFLICT fill:#FFCDD2
    style SERVER_ERR fill:#FFCDD2
    style SUCCESS fill:#C8E6C9
```

---

## Rate Limiting Architecture

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant Redis
    participant Handler

    Client->>API: HTTP Request
    API->>API: Extract identifier (IP/User ID)
    API->>Redis: INCR rate_limit:{type}:{id}

    alt First Request
        Redis-->>API: Counter = 1
        API->>Redis: EXPIRE key {window}
    else Subsequent Request
        Redis-->>API: Counter = N
    end

    API->>API: Check if N > limit

    alt Within Limit
        API->>Handler: Process Request
        Handler-->>API: Response
        API->>API: Set Rate Limit Headers
        API-->>Client: 200 OK + Headers
    else Exceeded Limit
        API->>API: Calculate Reset Time
        API->>API: Set Rate Limit Headers
        API-->>Client: 429 Too Many Requests
    end
```

---

## Deployment Architecture Options

### Option 1: Single Framework Deployment

```mermaid
graph TB
    subgraph "Load Balancer"
        LB[NGINX/ALB]
    end

    subgraph "Application Tier"
        APP1[App Instance 1]
        APP2[App Instance 2]
        APP3[App Instance 3]
    end

    subgraph "Cache Tier"
        REDIS_M[Redis Master]
        REDIS_R1[Redis Replica 1]
        REDIS_R2[Redis Replica 2]
    end

    subgraph "Database Tier"
        PG_M[PostgreSQL Master]
        PG_R1[PostgreSQL Replica]
    end

    LB --> APP1
    LB --> APP2
    LB --> APP3

    APP1 --> REDIS_M
    APP2 --> REDIS_M
    APP3 --> REDIS_M

    REDIS_M --> REDIS_R1
    REDIS_M --> REDIS_R2

    APP1 --> PG_M
    APP2 --> PG_M
    APP3 --> PG_M

    PG_M --> PG_R1
```

### Option 2: Multi-Framework Comparison

```mermaid
graph TB
    subgraph "Client"
        BROWSER[Browser/Testing Tool]
    end

    subgraph "Framework Deployments"
        NEXT[Next.js :3001]
        NEST[NestJS :3002]
        SVELTE[SvelteKit :3003]
    end

    subgraph "Shared Infrastructure"
        REDIS[(Redis Cache)]
        PG[(PostgreSQL)]
    end

    BROWSER -->|Test| NEXT
    BROWSER -->|Test| NEST
    BROWSER -->|Test| SVELTE

    NEXT --> REDIS
    NEST --> REDIS
    SVELTE --> REDIS

    NEXT --> PG
    NEST --> PG
    SVELTE --> PG
```

---

## Performance Optimization Layers

```mermaid
graph TB
    REQ[Client Request]

    subgraph "Layer 1: HTTP Cache"
        CDN[CDN Cache]
        BROWSER[Browser Cache]
    end

    subgraph "Layer 2: Application Cache"
        REDIS[Redis Cache]
    end

    subgraph "Layer 3: Database Optimization"
        MV[Materialized Views]
        IDX[Indexes]
        POOL[Connection Pool]
    end

    subgraph "Layer 4: Query Optimization"
        OPT[Optimized Queries]
        BATCH[Batch Operations]
    end

    REQ --> CDN
    CDN -->|Miss| BROWSER
    BROWSER -->|Miss| REDIS
    REDIS -->|Miss| MV
    MV --> IDX
    MV --> POOL
    POOL --> OPT
    OPT --> BATCH

    style CDN fill:#E1F5FE
    style REDIS fill:#FFF9C4
    style MV fill:#F3E5F5
    style OPT fill:#E8F5E9
```

---

## Monitoring and Observability

```mermaid
graph TB
    subgraph "Application"
        APP[API Server]
    end

    subgraph "Metrics Collection"
        PROM[Prometheus]
        LOGS[Log Aggregator]
        TRACE[Trace Collector]
    end

    subgraph "Storage"
        METRICS_DB[(Metrics DB)]
        LOG_DB[(Log Storage)]
        TRACE_DB[(Trace Storage)]
    end

    subgraph "Visualization"
        GRAFANA[Grafana Dashboards]
        KIBANA[Log Viewer]
        JAEGER[Trace Viewer]
    end

    subgraph "Alerting"
        ALERTS[Alert Manager]
        NOTIFY[Notifications]
    end

    APP -->|Metrics| PROM
    APP -->|Logs| LOGS
    APP -->|Traces| TRACE

    PROM --> METRICS_DB
    LOGS --> LOG_DB
    TRACE --> TRACE_DB

    METRICS_DB --> GRAFANA
    LOG_DB --> KIBANA
    TRACE_DB --> JAEGER

    GRAFANA --> ALERTS
    ALERTS --> NOTIFY
```

---

## Security Layers

```mermaid
graph TB
    CLIENT[Client Request]

    subgraph "Layer 1: Network Security"
        WAF[Web Application Firewall]
        DDOS[DDoS Protection]
        TLS[TLS/HTTPS]
    end

    subgraph "Layer 2: Application Security"
        RATE[Rate Limiting]
        CORS[CORS Policy]
        CSRF[CSRF Protection]
    end

    subgraph "Layer 3: Authentication"
        JWT[JWT Validation]
        TOKEN[Token Verification]
    end

    subgraph "Layer 4: Authorization"
        RBAC[Permission Check]
        OWNER[Resource Ownership]
    end

    subgraph "Layer 5: Data Security"
        VALIDATE[Input Validation]
        SANITIZE[SQL Injection Prevention]
        ENCRYPT[Data Encryption]
    end

    CLIENT --> WAF
    WAF --> DDOS
    DDOS --> TLS
    TLS --> RATE
    RATE --> CORS
    CORS --> CSRF
    CSRF --> JWT
    JWT --> TOKEN
    TOKEN --> RBAC
    RBAC --> OWNER
    OWNER --> VALIDATE
    VALIDATE --> SANITIZE
    SANITIZE --> ENCRYPT
```

---

## Summary

This architecture provides:

1. **Scalability**: Horizontal scaling via stateless design
2. **Performance**: Multi-layer caching (Redis + materialized views)
3. **Security**: JWT auth + rate limiting + input validation
4. **Reliability**: Connection pooling + graceful degradation
5. **Observability**: Logging + metrics + tracing
6. **Consistency**: Same API contract across all frameworks

All three frameworks (Next.js, NestJS, SvelteKit) implement identical architecture patterns while using framework-specific idioms.