# PriceTracker Frontend

React + Vite + Tailwind UI for the PriceTracker FastAPI backend.

## Run locally

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env` if you want to point directly at the backend:

```env
VITE_API_URL=http://localhost:8000
```

During development you can also leave `VITE_API_URL` empty and use the Vite proxy configured in `vite.config.js`.

## Backend connection

1. Start FastAPI on port `8000`.
2. Sign in via `GET /auth/google` (the Login button redirects there).
3. Session cookies are sent with Axios using `withCredentials: true`.

**Note:** After Google OAuth, configure your backend redirect flow so users land back on this frontend (for example `http://localhost:5173/dashboard`) if needed.

## API mapping

| Frontend service | Backend endpoint |
|------------------|------------------|
| `fetchCurrentUser()` | `GET /me` |
| `redirectToGoogleLogin()` | `GET /auth/google` |
| `logoutUser()` | `POST /auth/logout` |
| `listProducts()` | `GET /products` |
| `addProduct()` / preview | `POST /products` |
| `updateTargetPrice()` | `PUT /products/{id}/target` |
| `getPriceHistory()` | `GET /products/{id}/history` |

The add-product preview uses a temporary high target price, then updates it when you click **Start Tracking**.
