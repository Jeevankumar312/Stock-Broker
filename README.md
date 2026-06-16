# Stock Broker Client Dashboard

Complete stock broker dashboard with Express.js, React.js, Node.js, and Socket.IO.

## Features

- Email-only login
- Backend-managed in-memory user subscriptions
- Supported stocks: `GOOG`, `TSLA`, `AMZN`, `META`, `NVDA`
- Initial prices:
  - `GOOG=1000`
  - `TSLA=800`
  - `AMZN=1500`
  - `META=900`
  - `NVDA=1200`
- Real-time Socket.IO price updates every second
- Random price movement between `-10` and `+10`
- Prices never go below `0`
- User-specific stock update rooms
- Responsive React dashboard with trend indicators

## Folder Structure

```text
stock-dashboard/
  backend/
    server.js
    package.json
    data/userStore.js
    models/User.js
    routes/
      userRoutes.js
  frontend/
    index.html
    src/
      components/
        Login.jsx
        Dashboard.jsx
      services/
        api.js
        socket.js
      App.jsx
      main.jsx
      styles.css
    package.json
    vite.config.js
```

## Backend Setup

No database is required. The backend stores users and subscriptions in memory while the server is running. Data resets when the backend restarts.

Run the backend:

```bash
cd stock-dashboard/backend
npm install
npm start
```

## Frontend Setup

Run the frontend in a second terminal:

```bash
cd stock-dashboard/frontend
npm install
npm run dev
```

Open:

```text
http://localhost:5173
```

## Multi-User Test

1. Open the app in two browser tabs or two browser profiles.
2. Log in as `user1@gmail.com` in one tab.
3. Subscribe user 1 to `GOOG` and `TSLA`.
4. Log in as `user2@gmail.com` in the second tab.
5. Subscribe user 2 to `NVDA` and `META`.
6. Each dashboard receives only its subscribed stocks in real time.

## API Endpoints

```text
POST /api/login
POST /api/subscriptions
GET /api/subscriptions/:email
```

Example user shape:

```json
{
  "email": "user1@gmail.com",
  "subscriptions": ["GOOG", "TSLA"]
}
```
