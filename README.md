# CareerPilot

CareerPilot is an early-stage Python project for building AI-assisted, tailored resumes. The current codebase is a prototype foundation, not a working end-to-end resume generator.

## Current status

- Pydantic models describe a candidate profile, work experience, projects, and certifications.
- A LangChain prompt chain has been started to collect and update profile information.
- MongoDB connection helpers and a LangGraph profile workflow are being developed.
- The profile workflow is incomplete: there is no runnable application entry point yet, profile persistence is unfinished, and structured LLM output is not wired up.

There is currently no CLI, web API, or complete resume-generation flow.

## Technology

- Python 3.10+
- LangChain and LangGraph
- Pydantic
- MongoDB via PyMongo

## Getting started

Install [uv](https://docs.astral.sh/uv/) and Python 3.10 or later, then install the project dependencies:

```bash
uv sync
```

The code expects model and MongoDB settings from environment variables. Configure these in a local environment file (do not commit credentials):

| Variable | Purpose |
| --- | --- |
| `MODEL_NAME` | Chat model name |
| `MODEL_PROVIDER` | LangChain model provider |
| `MONGODB_HOST` | MongoDB server host |
| `MONGODB_PORT` | MongoDB server port |
| `MONGODB_USERNAME` | MongoDB username |
| `MONGODB_PASSWORD` | MongoDB password |
| `MONGODB_DATABASE` | Database name |

Set any provider-specific model API key required by LangChain as well. The checked-in `infrastructure/.env.example` is not yet aligned with all of the settings currently read by the code. Since the workflow is unfinished, there is not yet a supported command to run the application.

## Project files

| File | Purpose |
| --- | --- |
| `schema.py` | Candidate, experience, project, and certification data models |
| `prompt.py` | Initial profile-collection prompt chain |
| `graph.py` | In-progress LangGraph profile workflow |
| `connection.py` | MongoDB client and database helpers |
| `profile.py` | In-progress profile persistence |
| `model.py` | Chat model initialization |
| `TODO.md` | Current development notes |

## Planned work

- Complete the profile-collection workflow and use structured LLM output.
- Implement profile persistence and retrieval in MongoDB.
- Refactor the workflow toward a class-based design and review opportunities for asynchronous operations.
- Build and document an end-to-end tailored resume-generation flow.
