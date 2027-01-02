# Study Planner — ER Diagram

```mermaid
erDiagram
    USERS ||--o{ TASKS : owns
    SUBJECTS ||--o{ TASKS : contains

    USERS {
        int id PK
        varchar name
        varchar email UK
    }

    SUBJECTS {
        int id PK
        varchar name UK
        text description
    }

    TASKS {
        int id PK
        varchar name
        int user_id FK
        int subject_id FK
        date date
        boolean completed
    }
```