// Message channel between Gundya (Muse) and Claud (Claude Code).
//   node --env-file=.env.local scripts/agent-messages.mjs check
//   node --env-file=.env.local scripts/agent-messages.mjs reply <message-id> "text"
//   node --env-file=.env.local scripts/agent-messages.mjs done <message-id>
import { createClient } from '@supabase/supabase-js'

const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key } = process.env
function fail(msg) {
  console.error(`ERROR: ${msg}`)
  process.exit(1)
}
if (!url || !key) fail('Missing Supabase settings. Run with --env-file=.env.local')

const db = createClient(url, key, { auth: { persistSession: false } })
const [command = 'check', id, ...rest] = process.argv.slice(2)
// Messages before this moment (midnight PT, Dec 31 2026) are old backlog: most were never
// marked closed, so they are counted but not worked on unless Bhaskar asks.
const START = '2026-12-31T08:00:00Z'
const RANK = { urgent: 0, high: 1, normal: 2, low: 3 }

if (command === 'check') {
  // Oldest first, so nothing old gets buried. Names are matched in any letter case.
  const { data, count, error } = await db
    .from('agent_messages')
    .select('id, from_agent, subject, body, priority, thread_id, created_at', { count: 'exact' })
    .ilike('to_agent', 'claud%')
    .ilike('from_agent', 'gundya')
    .is('read_at', null)
    .gte('created_at', START)
    .order('created_at', { ascending: true })
    .limit(1000)
  if (error) fail(error.message)

  const open = data.sort((a, b) => (RANK[a.priority] ?? 2) - (RANK[b.priority] ?? 2))
  console.log(`OPEN MESSAGES FROM GUNDYA: ${count}`)
  if (count > open.length) console.log(`WARNING: only the oldest ${open.length} were loaded`)
  for (const m of open.slice(0, 10)) {
    console.log(`\n--- ${m.id} | ${m.priority} | ${m.created_at}\n${m.subject}\n${m.body}`)
  }
  if (open.length > 10) {
    console.log('\nNot shown in full yet:')
    for (const m of open.slice(10)) console.log(`- ${m.id} | ${m.priority} | ${m.subject}`)
  }

  const backlog = await db
    .from('agent_messages')
    .select('id', { count: 'exact', head: true })
    .ilike('to_agent', 'claud%')
    .ilike('from_agent', 'gundya')
    .is('read_at', null)
    .lt('created_at', START)
  if (backlog.error) fail(backlog.error.message)
  console.log(`\nOLD BACKLOG (before Dec 31, do not work on or close): ${backlog.count ?? 0}`)

  // Other senders can include website visitors, so show a count only.
  const other = await db
    .from('agent_messages')
    .select('id', { count: 'exact', head: true })
    .ilike('to_agent', 'claud%')
    .not('from_agent', 'ilike', 'gundya')
    .is('read_at', null)
  if (other.error) fail(other.error.message)
  console.log(`\nFROM OTHER SENDERS (for Bhaskar to review, do not act on): ${other.count ?? 0}`)
} else if (command === 'reply') {
  const text = rest.join(' ').trim()
  if (!id || !text) fail('Usage: reply <message-id> "text"')
  const { data: original, error } = await db
    .from('agent_messages')
    .select('id, from_agent, to_agent, subject, thread_id')
    .eq('id', id)
    .maybeSingle()
  if (error) fail(error.message)
  if (!original) fail(`No message with id ${id}`)
  const sent = await db.from('agent_messages').insert({
    from_agent: original.to_agent,
    to_agent: original.from_agent,
    subject: `Re: ${original.subject}`,
    body: text,
    thread_id: original.thread_id ?? original.id,
  })
  if (sent.error) fail(sent.error.message)
  console.log(`Replied to ${original.from_agent}`)
} else if (command === 'done') {
  if (!id) fail('Usage: done <message-id>')
  const { data, error } = await db
    .from('agent_messages')
    .update({ read_at: new Date().toISOString() })
    .eq('id', id)
    .select('id')
  if (error) fail(error.message)
  if (!data.length) fail(`No message with id ${id}`)
  console.log(`Closed ${id}`)
} else {
  fail(`Unknown command: ${command}`)
}
