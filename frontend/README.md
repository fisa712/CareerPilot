# CareerPilot Frontend (React + Vite + Tailwind CSS)

Modern React frontend for CareerPilot. Authentication is delegated to Keycloak through the backend OIDC flow.

---

## What is Included

- **Authentication (`src/pages/AuthPage.jsx`)**:
  - Login redirects the browser to the backend `/auth/login` endpoint.
  - Signup redirects through `/auth/register`, which opens Keycloak's registration form.
  - After registration, Keycloak returns to the backend, which sends the user to Keycloak's login form.
  - Credentials are entered only on Keycloak.
  - `/home` and `/gdrive` require a valid backend session; `/plans`, `/login`, and `/signup` are public.
  - `/` redirects to `/home` for a signed-in user and `/login` otherwise.
  - Signup first clears any existing Keycloak browser SSO session. Add the backend callback URL
    `http://localhost:9000/auth/register/start` to the Keycloak client's **Valid Post Logout Redirect URIs**
    (use the corresponding backend URL outside local development).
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

The backend returns the browser to `/home` after OIDC authentication and sets an HttpOnly session cookie. The frontend checks that cookie through `/auth/me`; the backend must allow credentialed requests from the frontend origin configured in `FE_URL`.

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

The app uses browser paths (`/login`, `/signup`, `/home`, `/gdrive`, and `/plans`).
When deploying a static production build, configure the web server to serve `index.html`
for these paths so direct links and page refreshes continue to work.
