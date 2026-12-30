import { test } from 'node:test'
import assert from 'node:assert/strict'
import { deliverLead } from '../lib/lead-delivery.ts'

const lead = { id: 'test-reference', kind: 'contact', text: 'Literal <example> & enquiry' }
const use = {
  TELEGRAM_BOT_TOKEN: '0:fake-test-token',
  TELEGRAM_CHAT_ID: '000',
  OPT_LEAD_BREVO_API_KEY: 'fake-test-key',
  OPT_LEAD_FROM_EMAIL: 'sender@example.com',
  OPT_LEAD_TO_EMAIL: 'owner@example.com',
}

async function scenario(config, fetchReply, verify) {
  const calls = []
  const logs = []
  const restore = new Map(Object.keys(use).map((key) => [key, process.env[key]]))
  const oldFetch = globalThis.fetch
  const oldInfo = console.info
  const oldWarn = console.warn
  for (const key of restore.keys()) {
    if (config[key] === undefined) delete process.env[key]
    else process.env[key] = config[key]
  }
  globalThis.fetch = async (url, init) => {
    calls.push({ url, init, body: JSON.parse(init.body) })
    return fetchReply(url, calls.length)
  }
  console.info = (event) => logs.push(event)
  console.warn = (event) => logs.push(event)
  try {
    await verify(calls, logs)
  } finally {
    globalThis.fetch = oldFetch
    console.info = oldInfo
    console.warn = oldWarn
    for (const [key, value] of restore) {
      if (value === undefined) delete process.env[key]
      else process.env[key] = value
    }
  }
}

test('Telegram must acknowledge a message ID; accepts plain text and skips email', async () => {
  await scenario(use, () => Response.json({ ok: true, result: { message_id: 12 } }), async (calls, logs) => {
    assert.equal(await deliverLead(lead), true)
    assert.equal(calls.length, 1)
    assert.equal(new URL(calls[0].url).hostname, 'api.telegram.org')
    assert.match(calls[0].body.text, /Literal <example> & enquiry/)
    assert.equal('parse_mode' in calls[0].body, false)
    assert.equal(calls[0].init.redirect, 'error')
    assert.equal(logs[0].attempts[0].outcome, 'accepted')
  })
})

test('Telegram refusal uses one configured owner-only email with same reference', async () => {
  await scenario(use, (_url, i) => i === 1
    ? Response.json({ ok: false }, { status: 403 })
    : Response.json({ messageId: '<reply@example.com>' }, { status: 201 }), async (calls, logs) => {
    assert.equal(await deliverLead(lead), true)
    assert.equal(calls.length, 2)
    assert.equal(calls[1].url, 'https://api.brevo.com/v3/smtp/email')
    assert.deepEqual(calls[1].body.to, [{ email: 'owner@example.com' }])
    assert.match(calls[1].body.textContent, /test-reference/)
    assert.deepEqual(logs[0].attempts.map((attempt) => attempt.outcome), ['http_error', 'accepted'])
  })
})

test('no secrets, content or provider responses are logged; rejects unconfirmed 2xx', async () => {
  await scenario(use, (_url, i) => i === 1
    ? Response.json({ ok: true })
    : Response.json({ providerError: 'private-provider-details' }, { status: 201 }), async (_calls, logs) => {
    assert.equal(await deliverLead(lead), false)
    assert.deepEqual(logs[0].attempts.map((attempt) => attempt.outcome), ['unconfirmed', 'unconfirmed'])
    assert.doesNotMatch(JSON.stringify(logs), /fake-test|Literal|example.com|private-provider-details/)
  })
})

test('missing configuration makes no request, and partial email config does not send', async () => {
  await scenario({ OPT_LEAD_BREVO_API_KEY: use.OPT_LEAD_BREVO_API_KEY }, () => {
    throw new Error('unexpected network request')
  }, async (calls, logs) => {
    assert.equal(await deliverLead(lead), false)
    assert.equal(calls.length, 0)
    assert.deepEqual(logs[0].attempts.map((attempt) => attempt.outcome), ['not_configured', 'not_configured'])
  })
})

test('transport errors fail over once and never log an error containing credentials', async () => {
  await scenario(use, (_url, i) => {
    if (i === 1) throw new Error('private credential fake-test-token')
    return new Response('unavailable', { status: 503 })
  }, async (calls, logs) => {
    assert.equal(await deliverLead(lead), false)
    assert.equal(calls.length, 2)
    assert.deepEqual(logs[0].attempts.map((attempt) => attempt.outcome), ['transport_error', 'http_error'])
    assert.doesNotMatch(JSON.stringify(logs), /fake-test/)
  })
})

test('oversize Telegram enquiry goes directly to email without losing any lines', async () => {
  const text = '🛒'.repeat(4100)
  await scenario(use, () => Response.json({ messageId: '<reply@example.com>' }, { status: 201 }), async (calls, logs) => {
    assert.equal(await deliverLead({ ...lead, kind: 'order', text }), true)
    assert.equal(calls.length, 1)
    assert.equal(calls[0].body.textContent.split('\n').at(-1), text)
    assert.equal(logs[0].attempts[0].outcome, 'too_long')
  })
})
