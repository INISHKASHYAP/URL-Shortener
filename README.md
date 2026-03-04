# URL Shortener (Bitly-like) — Node/Express + MongoDB Atlas + Upstash Redis

Production-grade URL shortener designed for **low latency redirects**, **high throughput**, and **free-tier deployability** (MongoDB Atlas + Upstash Redis + Render).

## Architecture

```mermaid
flowchart LR
  U[User / Client] -->|POST /api/shorten| API[Express API]
  U -->|GET /:shortId| API

  API -->|cache hit| R[(Redis / Upstash)]
  API -->|cache miss| M[(MongoDB Atlas)]
  API -->|setex TTL| R
  API -->|inc clickCount + push click metadata| M
```

## Features

- **URL Shortening**: `POST /api/shorten` generates a short id using **NanoID**, validates URL input, avoids duplicates, stores mapping in MongoDB, and returns a full short URL.
- **Redirection**: `GET /:shortId` performs a **Redis cache-first** lookup and redirects using **HTTP 302**.
- **Redis Caching**: Stores `shortId -> originalUrl` with **TTL** to reduce DB reads and improve redirect latency.
- **MongoDB Schema**: `shortId` (unique + indexed), `originalUrl` (unique), `clickCount`, `createdAt`, plus optional click analytics.
- **Rate Limiting**: Protects `/api/*` against abuse using `express-rate-limit`.
- **Click Tracking**: Increments click count on every redirect; stores up to last **1000** click events (ip/userAgent/timestamp).
- **Clean Architecture**: Modular controllers/routes/services/models/config.
- **Docker**: Local dev with Node + Mongo + Redis via `docker-compose`.

## Folder structure

```
url-shortener
├── src
│   ├── controllers
│   ├── routes
│   ├── models
│   ├── services
│   ├── middleware
│   ├── utils
│   ├── config
│   ├── app.js
│   └── server.js
├── Dockerfile
├── docker-compose.yml
├── package.json
└── README.md
```

## API

### 1) Shorten URL

**Endpoint**: `POST /api/shorten`

**Request**

```json
{ "originalUrl": "https://example.com/very/long/url" }
```

**Response**

```json
{ "shortUrl": "https://your-app.onrender.com/abc1234" }
```

**Example**

```bash
curl -X POST "http://localhost:3000/api/shorten" \
  -H "Content-Type: application/json" \
  -d '{"originalUrl":"https://example.com/very/long/url"}'
```

### 2) Redirect

**Endpoint**: `GET /:shortId`

**Example**

```bash
curl -I "http://localhost:3000/abc1234"
```

## Environment variables

Create `.env` (see `.env.example`):

- **PORT**: Server port (default 3000)
- **MONGODB_URI**: MongoDB Atlas connection string
- **UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN**: Upstash Redis REST credentials (recommended for Render)
- **REDIS_URL**: Optional. Use `redis://...` for local Redis (Docker) or `https://...` for Upstash REST URL
- **BASE_URL**: Public base URL (e.g. `https://url-shortener.onrender.com`)
- **CACHE_TTL_SECONDS**: Redis TTL for cache entries
- **RATE_LIMIT_WINDOW_MINUTES / RATE_LIMIT_MAX_REQUESTS**: Rate limit tuning
- **CORS_ORIGIN**: `*` or comma-separated allowed origins

## Local setup (Node)

```bash
cd url-shortener
npm install
cp .env.example .env
# Fill MONGODB_URI, BASE_URL, and Redis vars
npm run dev
```

Health check:

```bash
curl http://localhost:3000/health
```

## Local setup (Docker)

Runs **API + Mongo + Redis** locally:

```bash
cd url-shortener
docker compose up --build
```

## Free deployment guide (Render + Atlas + Upstash)

### 1) MongoDB Atlas (free tier)

- Create a free **M0** cluster.
- Create a DB user + password.
- In **Network Access**, add `0.0.0.0/0` (for quick demos) or restrict to Render IP ranges if you prefer.
- Copy the connection string and set it as `MONGODB_URI` on Render.

### 2) Upstash Redis (free tier)

- Create a Redis database on Upstash (free).
- Copy:
  - `UPSTASH_REDIS_REST_URL`
  - `UPSTASH_REDIS_REST_TOKEN`
- Set those env vars on Render.

### 3) Deploy to Render (free tier)

- Create a **Web Service** connected to your GitHub repository.
- Root directory: `url-shortener`
- Build command: `npm ci`
- Start command: `npm start`
- Add environment variables:
  - `NODE_ENV=production`
  - `BASE_URL=https://<your-render-service>.onrender.com`
  - `MONGODB_URI=...`
  - `UPSTASH_REDIS_REST_URL=...`
  - `UPSTASH_REDIS_REST_TOKEN=...`
  - (optional) `CACHE_TTL_SECONDS=86400`
  - (optional) rate limit vars
- Deploy and test:
  - `GET https://<service>.onrender.com/health`
  - `POST https://<service>.onrender.com/api/shorten`

Example final URL:

- `https://url-shortener.onrender.com/abc1234`

## Performance and system design notes

- **Why Redis caching improves performance**: Redirects are the hottest path. A Redis hit avoids a database round-trip, reducing latency and load on MongoDB. TTL keeps memory bounded and reduces stale entries.
- **Why MongoDB indexing matters**: A unique index on `shortId` makes lookups \(and uniqueness\) **O(log n)** and prevents full collection scans. A unique `originalUrl` avoids duplicate records.
- **How NanoID avoids collisions**: NanoID uses a cryptographically strong random generator. Collisions are extremely unlikely; the **unique index on `shortId`** guarantees correctness even in worst-case scenarios, and the service retries on duplicate key errors.
- **How rate limiting protects the system**: It mitigates brute force, scraping, and accidental client loops, stabilizing p95 latency and protecting free-tier quotas.

## Future improvements

- Custom aliases (e.g. `/my-brand`)
- Expiring links (`expiresAt` + background cleanup / TTL indexes)
- Dedicated analytics collection (to avoid unbounded document growth)
- Admin dashboard with metrics and per-link analytics
- Abuse detection (blocked domains, malware checks)
- Multi-region caching / edge redirects (CDN)

