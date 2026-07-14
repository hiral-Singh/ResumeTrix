# ResumeTrik

ResumeTrik is an AI-assisted Resume Intelligence Platform. It analyzes uploaded resumes with deterministic NLP techniques, then uses AI coaching as a separate enhancement layer.

ResumeTrik is not a resume builder and it is not a recruiter replacement. It is designed to help users understand how their resume is likely being interpreted, where it aligns with a role, and what can be improved.

## Current Scope

Milestone 2 adds authentication on top of the initialized project scaffold.

Included:

- Monorepo folder structure
- Vite + React + TypeScript client
- Express + TypeScript server setup
- Tailwind CSS setup
- Shared configuration package
- Environment variable templates
- Initial boilerplate
- Git ignore
- Mongoose User model
- Register, login, logout, and current-user auth API
- JWT authentication stored in HTTP-only cookies
- React AuthContext
- Login and register pages
- Protected route support

Not included yet:

- Resume parsing
- NLP analysis
- Gemini integration
- Resume upload
- Analysis history
- Profile management
- Dashboard functionality beyond route protection

## Product Direction

The core analysis will produce an explainable internal `ResumeTrik Score`. This is not an official score from any commercial ATS.

The ResumeTrik Score will be a composite of:

- ATS Compatibility
- Keyword Coverage
- Semantic Match
- Resume Completeness

AI-generated content must remain visually and architecturally separate from deterministic analysis. The application should continue to work when AI suggestions are unavailable.

## Project Structure

```text
resumetrik/
  client/       Vite React frontend
  server/       Express backend
  shared/       Shared constants and configuration
```

## Getting Started

Install dependencies:

```bash
npm install
```

Run the frontend:

```bash
npm run dev:client
```

Run the backend:

```bash
npm run dev:server
```

Build all workspaces:

```bash
npm run build
```

Type-check all workspaces:

```bash
npm run typecheck
```

## Environment Variables

Copy the package-specific examples before running locally:

```bash
cp client/.env.example client/.env
cp server/.env.example server/.env
```

On Windows PowerShell:

```powershell
Copy-Item client/.env.example client/.env
Copy-Item server/.env.example server/.env
```

The backend expects MongoDB to be available through `MONGO_URI`. For local
development, the default example uses:

```text
mongodb://127.0.0.1:27017/resumetrik
```

Set a long random `JWT_SECRET` before using this outside local development.

## Authentication API

Authentication uses JWTs stored in HTTP-only cookies. The frontend does not
store JWTs in `localStorage`.

Available endpoints:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`

The frontend restores authentication state by calling `/api/auth/me` with
credentials included.
