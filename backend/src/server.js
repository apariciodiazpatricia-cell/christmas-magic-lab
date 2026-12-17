import http from 'node:http'
import { handleRequest } from './app.js'
import { config } from './config/env.js'

const server = http.createServer(handleRequest)

server.listen(config.port, () => {
  console.log(
    `[backend] Christmas Magic Lab API listening on http://localhost:${config.port}`,
  )
  console.log(
    `[backend] Health check: http://localhost:${config.port}/api/health`,
  )
})

// Graceful shutdown so restarts never leave the port half-open.
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(() => process.exit(0))
  })
}
