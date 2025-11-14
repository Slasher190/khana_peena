# Frontend Setup Guide

## Environment Variables

Create a `.env.local` file in the `frontend` directory with the following:

```env
# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:4000/api

# WebSocket URL (optional, defaults to http://localhost:4000)
NEXT_PUBLIC_WS_URL=http://localhost:4000
```

## Quick Setup

Run this command in the frontend directory:

```bash
echo "NEXT_PUBLIC_API_URL=http://localhost:4000/api" > .env.local
```

## Verify Connection

1. **Backend should be running on port 4000**
   ```bash
   cd backend
   npm run start:dev
   ```

2. **Frontend should be running on port 3000**
   ```bash
   cd frontend
   npm run dev
   ```

3. **Check if backend is accessible:**
   ```bash
   curl http://localhost:4000/api
   ```

## Troubleshooting

### Network Error
- Ensure backend is running: `cd backend && npm run start:dev`
- Check backend port: Should be 4000 (check backend/.env)
- Check frontend .env.local: Should have `NEXT_PUBLIC_API_URL=http://localhost:4000/api`
- Restart frontend dev server after creating .env.local

### CORS Error
- Backend CORS is configured for `http://localhost:3000` (default Next.js port)
- If using different port, update `FRONTEND_URL` in backend/.env

### Connection Refused
- Verify backend is running: Check `http://localhost:4000/api` in browser
- Check firewall settings
- Verify database connection in backend

