# ProConnect Platform

## Run locally

1. Install backend dependencies and configure `backend/.env` from `backend/.env.example`.
   Set `MONGODB_URI` to a reachable MongoDB instance.
2. In one terminal, run the API:

   ```powershell
   cd backend
   npm install
   npm run dev
   ```

3. In another terminal, run the frontend:

   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

The frontend uses `http://localhost:9080` in development. Set
`NEXT_PUBLIC_API_URL` in `frontend/.env.local` to override it.

## Deploy

### Backend (Render)

- Create a Web Service with the repository root directory set to `backend`.
- Use `npm install` as the build command and `npm run prod` as the start command.
- Set `MONGODB_URI` to the production MongoDB connection string.
- Set `FRONTEND_URL` to the deployed Vercel origin. The service listens on Render's
  `PORT` environment variable.
- Add a persistent disk mounted at `/var/data` and set `UPLOAD_DIR` to
  `/var/data/uploads` to preserve uploaded profile photos, post media, and generated
  resumes across restarts and deploys. Without a persistent disk, Render's local
  filesystem is temporary.
- The API responds at `/` for a basic health check.

### Frontend (Vercel)

- Import the repository and set the project root directory to `frontend`.
- Set `NEXT_PUBLIC_API_URL` to the deployed backend origin, without a trailing slash,
  for example `https://your-service.onrender.com`.
- Redeploy after changing this variable; Next.js embeds it in the production build.

`NEXT_PUBLIC_API_URL` must be the API origin, not a URL ending in a route path.
