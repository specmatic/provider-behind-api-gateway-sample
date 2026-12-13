import express from 'express'

export function createApp() {
  const app = express()
  const products = new Map()
  let nextId = 1

  app.get('/health', (req, res) => res.json({ready: true}))
  app.use('/products', (req, res, next) => {
    const hasKey = req.headers.authorization !== undefined
    console.log(req.method, req.originalUrl, hasKey ? 'key-present' : 'no-key')
    if (hasKey) return res.status(400).json({error: 'The gateway must strip the API key'})
    if (!req.is('application/json')) return res.status(415).json({error: 'Expected JSON'})
    next()
  }, express.json(), (req, res, next) => {
    const body = req.body
    if (!body || Array.isArray(body) ||
        (body.name != null && typeof body.name !== 'string') ||
        (body.cost != null && !Number.isInteger(body.cost))) {
      return res.status(400).json({error: 'Invalid product'})
    }
    next()
  })

  function allocateId() {
    while (products.has(nextId)) nextId++
    return nextId++
  }

  function save(key, {name, cost}) {
    // The contract permits numeric path parameters but requires integer response IDs.
    const id = Number.isSafeInteger(key) ? key : (products.get(key)?.id ?? allocateId())
    const product = {id, name, cost}
    products.set(key, product)
    return product
  }

  app.post('/products', (req, res) => {
    res.json(save(allocateId(), req.body))
  })

  app.put('/products/:id', (req, res) => {
    const id = Number(req.params.id)
    if (!Number.isFinite(id)) return res.status(400).json({error: 'Invalid product ID'})
    res.json(save(id, req.body))
  })

  app.use((err, req, res, next) => {
    res.status(err.status ?? 500).json({error: err.status === 400 ? 'Invalid JSON' : 'Request failed'})
  })
  return app
}
