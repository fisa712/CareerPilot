# CareerPilot

CareerPilot is an in-progress AI career assistant designed to help people manage their job search from one place. The long-term goal is to turn a user's career profile into an up-to-date portfolio and LinkedIn presence, then help them find and apply for relevant jobs, either immediately or on a schedule.

> **Project status:** CareerPilot is actively being developed. The profile-to-portfolio, LinkedIn, job discovery, application, and scheduling workflows are planned features and are not yet available end to end.

## Product direction

CareerPilot is being built around a career profile that can serve as the source of truth for a user's professional materials and job-search activity. The planned experience is to:

1. Build and maintain a user's career profile from their experience and documents.
2. Use that profile to create and update a tailored portfolio and LinkedIn content.
3. Find relevant opportunities and help prepare job applications.
4. Let users start those tasks now or schedule them for later.

## What exists today

The current implementation focuses on foundational pieces:

- A React frontend prototype and a FastAPI backend.
- Basic Keycloak-based authentication using OpenID Connect.
- Resume upload and text extraction for PDF and DOCX files.
- PostgreSQL persistence for users, sessions, profiles, and resumes, with Alembic migrations.
- An early LangGraph-based profile workflow that is still being developed.

These are building blocks rather than a complete user-facing career automation product. In particular, portfolio publishing, LinkedIn updates, job applications, and scheduled workflows are roadmap items.

## Technology

- **Frontend:** React, Vite
- **Backend:** Python, FastAPI
- **AI workflows:** LangChain, LangGraph
- **Data:** PostgreSQL, SQLAlchemy, Alembic
- **Authentication:** Keycloak, OpenID Connect
- **Document processing:** PDF and DOCX extraction
- **Planned infrastructure:** Redis and Celery for background and scheduled work

## Development roadmap

- Complete profile collection, structured extraction, and profile management.
- Move the current graph workflow toward a maintainable class-based design.
- Improve asynchronous request handling and application startup/shutdown.
- Build portfolio and LinkedIn content workflows based on a user's profile.
- Add relevant job discovery and application preparation, with immediate and scheduled runs.
- Harden authentication, authorization, input validation, and abuse protections before production use.
- Introduce background task processing, context management, and supporting documentation.

## Repository layout

| Directory or file | Purpose |
| --- | --- |
| `backend/` | FastAPI application, authentication, resume processing, and database models |
| `frontend/` | React web application prototype |
| `infrastructure/` | Local development services, including PostgreSQL and Keycloak |
| `keycloak-theme/` | Custom Keycloak theme |
| `backend/migrations/` | Database schema migrations |

CareerPilot is a work in progress; capabilities and local development instructions may change as the product takes shape.
