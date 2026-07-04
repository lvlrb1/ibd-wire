import { runProtectedRefresh } from '../utils/refresh'

// GET /api/refresh — used by platform cron (Vercel Cron sends GET and injects
// `Authorization: Bearer <CRON_SECRET>`). Same auth + behavior as the POST route.
export default defineEventHandler((event) => runProtectedRefresh(event))
