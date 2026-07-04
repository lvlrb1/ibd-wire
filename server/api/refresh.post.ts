import { runProtectedRefresh } from '../utils/refresh'

// POST /api/refresh — manual crawl trigger.
//   Authorization: Bearer <REFRESH_TOKEN>
export default defineEventHandler((event) => runProtectedRefresh(event))
