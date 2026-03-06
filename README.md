# South African Housing Listings Platform

A comprehensive platform where landlords can register, list flats/backrooms and informal dwellings (shacks), attach photos, manage subscriptions, and get automatic ML-powered quality analysis. Tenants can discover properties via maps and filters.

## Features

- Multi-property types: flats, backrooms, shacks, rooms, houses
- ML quality analysis for uploaded shack photos
- Subscription plans with South African payment gateways
- Secure photo uploads (S3-compatible)
- Geolocation and map-based discovery
- Admin moderation and review
- Mobile-first, responsive UI

## Technology Stack

- Frontend: Next.js 14 (TypeScript), Tailwind CSS, React Query, React Hook Form
- Backend: NestJS (TypeScript), PostgreSQL + PostGIS, Prisma, Redis, JWT auth
- ML Service: Python FastAPI, TensorFlow/PyTorch, OpenCV
- Payments: Payfast, Paystack, Payjust, Stripe
- Infra: Docker Compose, GitHub Actions, AWS S3

## Project Structure

```
housing-listings/
├─ apps/
│  ├─ frontend/         # Next.js frontend
│  └─ backend/          # NestJS API
├─ services/
│  ├─ ml-analyzer/      # Python ML microservice
│  └─ worker/           # Background worker (queues, jobs)
├─ packages/
│  ├─ shared/           # Shared TS types, validators
│  └─ database/         # Prisma schema and scripts
├─ scripts/             # DB init, utilities
├─ docker-compose.yml   # Local dev stack
└─ README.md
```

## Quick Start

Prerequisites: Node.js 18+, Docker, Docker Compose

1) Install dependencies
```
npm install
```

2) Configure environment
```
cp apps/backend/.env.example apps/backend/.env
cp apps/frontend/.env.example apps/frontend/.env
# Update values as needed
```

3) Start services
```
docker-compose up -d         # Postgres, Redis, ML
npm run dev                  # Frontend + backend (worker optional)
```

4) Database
```
npm run db:migrate
npm run db:seed              # optional
```

Available scripts: `dev`, `build`, `test`, `lint`, `db:migrate`, `db:seed`.

## API Documentation

Swagger is available at `http://localhost:4000/api/v1/docs` in development.

## Contributing

1. Create a feature branch
2. Make changes with tests where applicable
3. Run lint and tests
4. Open a pull request

## License

MIT License

