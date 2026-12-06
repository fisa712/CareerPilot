# CareerPilot Frontend (React + Vite + Tailwind CSS)

Modern React frontend for CareerPilot. Authentication is delegated to Keycloak through the backend OIDC flow.

---

## What is Included

- **Authentication (`src/pages/AuthPage.jsx`)**:
  - Login and signup entry points redirect the browser to the backend `/auth/login` endpoint.
  - Credentials are entered only on Keycloak. Use its registration link to create an account.
  - Set `VITE_API_BASE_URL` to the backend origin; see `.env.example`.
- **Reusable Components (`src/components/`)**:
  - `Navbar.jsx`: Top navigation switching between Sign In and Sign Up.
  - `Button.jsx`: Styled button with primary/secondary variants and loading state.
  - `Input.jsx`: Form input with icon support and validation messages.
  - `Badge.jsx`: Clean tag and status badge component.

---

## Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── Badge.jsx
│   │   ├── Button.jsx
│   │   ├── Input.jsx
│   │   └── Navbar.jsx
│   ├── pages/
│   │   ├── AuthPage.jsx
│   │   ├── LoginPage.jsx
│   │   └── SignupPage.jsx
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
└── vite.config.js
```

The backend returns the browser to the frontend after OIDC authentication and sets its session cookie. The current backend does not expose a session-status endpoint, so the frontend cannot query or display the authenticated user's identity yet.

---

## Running the Frontend

1. Navigate to `frontend`:
   ```bash
   cd frontend
   ```
2. Start the Vite dev server:
   ```bash
   npm run dev
   ```
3. Open `http://localhost:5173` in your browser.
