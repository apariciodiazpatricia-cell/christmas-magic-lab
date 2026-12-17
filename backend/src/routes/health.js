import { config } from '../config/env.js'

/**
 * GET /api/health
 * Liveness probe used by monitors and available to the frontend
 * when a real API is wired in.
 */
export function handleHealth(req, res) {
  const payload = {
    status: 'ok',
    service: 'christmas-magic-lab',
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  }

  res.writeHead(200, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': config.corsOrigin,
  })
  res.end(JSON.stringify(payload))
}
