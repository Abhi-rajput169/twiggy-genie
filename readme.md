# Twiggy Genie — AI-Powered Food Ordering Assistant

**Order food through a conversational AI assistant or an MCP-compatible client.**

Twiggy Genie is a full-stack AI food-ordering application built around a shared commerce backend, a Model Context Protocol (MCP) server, and a web-based conversational assistant.

Users can discover restaurants, explore menus, apply dietary and allergen preferences, manage their cart, preview orders, and confirm purchases through a conversational interface.

The project was built for the **India AI Open — Round 2, AI Engineer (Build)** challenge.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [System Architecture](#system-architecture)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Dataset](#dataset)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [MCP Server](#mcp-server)
- [Order Safety and Guardrails](#order-safety-and-guardrails)
- [Evaluation](#evaluation)
- [Testing](#testing)
- [Known Limitations](#known-limitations)
- [Future Improvements](#future-improvements)
- [AI Usage](#ai-usage)

---

## Project Overview

Traditional food-ordering applications require users to navigate multiple screens, manually search menus, and repeatedly check whether dishes match their dietary preferences.

Twiggy Genie provides a conversational alternative.

A user can express a request such as:

> "Find me a vegetarian dinner in Bengaluru under ₹500. I am allergic to peanuts."

The system uses the user's profile and available restaurant data to find suitable options, while the backend enforces important constraints before cart or order actions are performed.

### Project Goals

1. Build a functional food-commerce backend.
2. Expose commerce operations through a typed, authenticated MCP server.
3. Build an AI-powered conversational web interface.
4. Enforce dietary, allergen, budget, and order-confirmation rules in application code.
5. Evaluate the system using a collection of sample food-ordering intents.

---

## Key Features

### 1. Restaurant Discovery

- Search restaurants using city and user preferences.
- Retrieve restaurant information.
- Explore available menus.
- Filter dishes based on supported dietary preferences.

### 2. Personalized Food Discovery

User profiles support:

- Dietary preference: vegetarian, Jain, eggetarian, and non-vegetarian.
- Allergen preferences.
- City.
- Default budget.

The backend uses these preferences when processing relevant commerce operations.

### 3. Cart and Order Management

- Add dishes to a cart.
- View the current cart.
- Preview an order before placing it.
- Confirm an order using a confirmation identifier.
- Track an existing order.
- Cancel an eligible order.

### 4. Conversational Genie Interface

The frontend provides a chat-based interface for interacting with the food-ordering system.

The goal is to let users express their food preferences naturally instead of navigating every operation manually.

### 5. Model Context Protocol Integration

Twiggy Genie exposes its commerce functionality through an MCP server.

This allows compatible AI clients to discover and invoke supported tools through a structured interface.

### 6. Authentication

- Evaluation-token generation.
- Bearer-token authentication for protected operations.
- User-specific profiles and commerce operations.

---

## System Architecture

Twiggy Genie is organized into three main components.

### 1. Commerce Backend

The backend is responsible for:

- Authentication and user profiles.
- Restaurant and menu data.
- Dietary and allergen filtering.
- Cart management.
- Order creation and management.
- Business-rule enforcement.

### 2. MCP Server

The MCP server exposes commerce operations as structured tools.

It authenticates requests using bearer tokens and connects tool execution to the backend's commerce functionality.

### 3. Genie Frontend

The frontend provides the conversational user experience.

It communicates with the backend and presents the results in a user-friendly interface.

### Architecture Diagram

```mermaid
flowchart TD
    U[User] --> FE[Genie Web Application]
    FE --> AG[AI Agent]
    AG --> MCP[MCP Client]
    MCP --> MS[MCP Server]
    MS --> API[Commerce API]
    API --> AUTH[Authentication and Profiles]
    API --> REST[Restaurant and Menu Services]
    API --> CART[Cart and Order Services]
    AUTH --> DB[(PostgreSQL)]
    REST --> DB
    CART --> DB
    DATA[Restaurant and Dish Dataset] --> DB
```

---

## Technology Stack

| Layer | Technology |
|---|---|
| Backend | Python, FastAPI |
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Database migrations | Alembic |
| MCP | Model Context Protocol |
| AI integration | Gemini model integration |
| API server | Uvicorn |
| Package management | uv, npm |
| Containerization | Docker |
| Version control | Git, GitHub |

---

## Project Structure

```text
twiggy-genie/
│
├── backend/
│   ├── app/
│   │   ├── agent/
│   │   ├── api/
│   │   ├── core/
│   │   ├── database/
│   │   ├── mcp_server/
│   │   ├── models/
│   │   ├── schemas/
│   │   └── services/
│   │
│   ├── alembic/
│   ├── pyproject.toml
│   └── ...
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── ...
│
├── data/
│   ├── restaurants.csv
│   ├── restaurants.json
│   ├── dishes.csv
│   ├── dishes.json
│   └── intents.json
│
├── evaluations/
├── reports/
├── scripts/
│   └── evaluate_intents.py
│
├── package.json
├── package-lock.json
└── README.md
```

---

## Dataset

The project uses a sample restaurant and dish dataset.

| Dataset component | Records |
|---|---:|
| Restaurants | 120 |
| Dishes | 3,000 |
| Sample evaluation intents | 40 |

The dataset includes restaurant and dish information used by the commerce backend.

The evaluation intents are used to test different conversational food-ordering scenarios.

---

## Getting Started

### Prerequisites

Install the following before running the application:

- Python 3.13 or a version compatible with the backend project configuration.
- uv.
- Node.js and npm.
- Docker.
- PostgreSQL.

### 1. Clone the repository

```bash
git clone https://github.com/Abhi-rajput169/twiggy-genie.git

cd twiggy-genie
```

### 2. Backend setup

```bash
cd backend

uv sync
```

Create the backend environment file using the configuration described in the Environment Configuration section.

Ensure PostgreSQL is running and the database connection is configured.

Run database migrations:

```bash
uv run alembic upgrade head
```

### 3. Frontend setup

Open a separate terminal:

```bash
cd frontend

npm install
```

### 4. Start the backend

From the `backend` directory:

```bash
uv run uvicorn app.main:app --reload --port 8000
```

Backend URL:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### 5. Start the frontend

From the `frontend` directory:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

---

## Environment Configuration

Create a `.env` file inside the backend directory.

Configure the following values according to the backend settings and your local environment:

```env
DATABASE_URL=your_postgresql_connection_string
SECRET_KEY=your_application_secret
```

**Important:** These are illustrative configuration entries. Check the actual backend settings and `.env.example` before using them. Add any required AI-provider configuration from the project's settings.

Never commit API keys, database passwords, JWT secrets, or other credentials to GitHub.

---

## API Documentation

The backend exposes REST endpoints for authentication, restaurant discovery, menu retrieval, cart operations, and order management.

Interactive API documentation is available through FastAPI Swagger UI:

```text
http://127.0.0.1:8000/docs
```

### Evaluation Token

The evaluation endpoint creates a user profile and returns a bearer token.

**Endpoint**

```http
POST /api/eval/token
```

**Example request**

```json
{
  "diet": "veg",
  "allergens": ["peanuts"],
  "city": "Bengaluru",
  "budget": 500
}
```

**Example response shape**

```json
{
  "token": "<generated-bearer-token>"
}
```

Use the returned token in the authorization header for protected operations:

```http
Authorization: Bearer <token>
```

---

## MCP Server

Twiggy Genie exposes commerce operations through its MCP server at:

```text
/mcp
```

The server uses bearer-token authentication.

### Available MCP Tools

| Tool | Purpose |
|---|---|
| `health_check` | Check server availability |
| `search_restaurants` | Search available restaurants |
| `get_menu` | Retrieve restaurant menus |
| `add_to_cart` | Add dishes to the cart |
| `view_cart` | View cart contents |
| `preview_order` | Preview an order before confirmation |
| `place_order` | Place an order using a valid confirmation identifier |
| `track_order` | Track an existing order |
| `cancel_order` | Cancel an eligible order |

Each tool uses structured inputs and outputs rather than relying on unstructured text alone.

---

## Order Safety and Guardrails

Food ordering involves more than retrieving relevant dishes. The system must also respect user preferences and prevent unintended actions.

Twiggy Genie uses backend application logic to enforce important constraints.

### Dietary Restrictions

Dish selection must respect the user's supported dietary preference.

### Allergen Restrictions

Dishes that conflict with the user's saved allergen preferences should not be recommended or added through protected commerce operations.

### Budget Restrictions

The application should validate relevant budget constraints against the order rather than relying only on the language model's response.

### Order Confirmation

The order lifecycle uses a preview-and-confirmation flow.

The `preview_order` operation generates a confirmation identifier. The `place_order` operation requires a valid confirmation identifier before an order can be placed.

This separates the user's request to prepare an order from explicit authorization to place it.

---

## Evaluation

Twiggy Genie includes a set of 40 sample evaluation intents covering different food-ordering scenarios.

The evaluation suite examines areas such as:

- Dietary preference handling.
- Allergen restrictions.
- Budget constraints.
- Clarification of ambiguous requests.
- Multi-turn conversations.
- Order confirmation behavior.

### Latest Recorded Evaluation

| Metric | Result |
|---|---:|
| Intents evaluated | 40 |
| PASS | 20 |
| REVIEW | 19 |
| FAIL | 1 |
| ERROR | 0 |
| Task success rate | 50% |
| Average latency | 11.357 seconds |

These figures represent the latest recorded evaluation run, not a claim of complete correctness.

The evaluation output is available in the `reports/` directory.

---

## Testing

The project includes an evaluation script:

```bash
python scripts/evaluate_intents.py
```

Run it from the project root after configuring the backend and its required services.

Review the generated evaluation outputs in:

```text
reports/
```

---

## Known Limitations

- Evaluation results still contain REVIEW cases and a recorded failure.
- Some scenarios require further validation of complete order totals and confirmation behavior.
- Performance and reliability depend on the configured AI provider and available model quota.
- The project uses a sample restaurant dataset rather than a live restaurant inventory or payment integration.

---

## Future Improvements

- Improve evaluation success rate and reduce REVIEW cases.
- Expand automated testing for allergen and budget edge cases.
- Improve multi-turn conversation reliability.
- Add more robust monitoring and observability.
- Improve deployment and production-readiness checks.
- Integrate live restaurant availability and payment systems.

---

## AI Usage

AI tools were used as development assistance during implementation, debugging, and documentation.

The application logic, backend services, MCP integration, frontend, and evaluation workflow were developed as part of the project.

---

## Author

**Abhishek Rajput**

B.Tech — Computer Science and Engineering

GitHub: https://github.com/Abhi-rajput169

---

## License

Add the project's selected license here once confirmed.
