import { config } from './config/env.js'
import { handleHealth } from './routes/health.js'

/**
 * Minimal request router.
 * Add new endpoints to the `routes` table (method + path → handler)
 * and keep handlers inside `routes/` so the API can grow module by module.
 */
const routes = {
  'GET /api/health': handleHealth,
}

function applyCors(res) {
  res.setHeader('Access-Control-Allow-Origin', config.corsOrigin)
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
}

export function handleRequest(req, res) {
  applyCors(res)

  if (req.method === 'OPTIONS') {
    res.writeHead(204)
    res.end()
    return
  }

  const url = new URL(req.url, `http://${req.headers.host ?? 'localhost'}`)
  const key = `${req.method} ${url.pathname}`
  const handler = routes[key]

  if (!handler) {
    res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({ error: 'Not found' }))
    return
  }

  handler(req, res)
}
