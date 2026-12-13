import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import { test } from 'node:test'
import { GenericContainer, TestContainers, Wait } from 'testcontainers'
import { createApp } from '../src/app.mjs'

test('Contract tests', async t => {
  const server = createApp().listen(0, '127.0.0.1')
  t.after(() => server.close())
  await once(server, 'listening')
  const requests = []
  server.prependListener('request', req => requests.push({path: req.url, key: req.headers.authorization}))

  const reports = resolve('build/reports/specmatic')
  await mkdir(reports, {recursive: true})
  await TestContainers.exposeHostPorts(server.address().port)
  const container = await contractTestContainer()
    .withEnvironment({APP_URL: `http://host.testcontainers.internal:${server.address().port}`})
    .withBindMounts([{source: reports, target: '/usr/src/app/build/reports/specmatic'}])
    .withWaitStrategy(Wait.forOneShotStartup())
    .start()
  t.after(() => container.stop())

  const products = requests.filter(req => req.path.startsWith('/products'))
  assert.ok(products.every(req => req.key === undefined))
  assert.deepEqual(products.map(req => req.path).sort(), [
    '/products', '/products/1', '/products/123', '/products/288.0', '/products/755.0'
  ])
})

function contractTestContainer() {
  return new GenericContainer('specmatic/specmatic:latest')
    .withCommand(['test'])
    .withCopyFilesToContainer([
      {source: resolve('specmatic.yaml'), target: '/usr/src/app/specmatic.yaml'}
    ])
    .withStartupTimeout(180_000)
    .withLogConsumer(stream => {
      stream.on('data', chunk => process.stdout.write(chunk))
      stream.on('err', chunk => process.stderr.write(chunk))
    })
}
