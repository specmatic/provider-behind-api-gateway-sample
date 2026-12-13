import { test } from 'node:test'
import { once } from 'node:events'
import assert from 'node:assert/strict'
import { createApp } from '../src/app.mjs'

test('reject invalid product requests and unexpected Authorization headers', async t => {
  const server = createApp().listen(0, '127.0.0.1')
  t.after(() => server.close())
  await once(server, 'listening')
  const url = `http://127.0.0.1:${server.address().port}/products`
  for (const [body, headers, status] of [
    ['{}', {Authorization: 'unexpected'}, 400],
    ['{"cost":"invalid"}', {}, 400],
    ['{', {}, 400],
    ['{}', {'Content-Type': 'text/plain'}, 415]
  ]) {
    const response = await fetch(url, {
      method: 'POST', body, headers: {'Content-Type': 'application/json', ...headers}
    })
    assert.equal(response.status, status)
    assert.ok((await response.json()).error)
  }
})
