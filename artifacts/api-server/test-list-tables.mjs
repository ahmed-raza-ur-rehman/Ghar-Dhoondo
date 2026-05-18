#!/usr/bin/env node
import fs from 'fs'
import path from 'path'
import { Client } from 'pg'

const envPath = path.resolve(process.cwd(), '..', '..', '.env')
const env = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8').split(/\r?\n/).filter(Boolean) : []
const map = {}
for (const line of env) {
  const idx = line.indexOf('=')
  if (idx > 0) map[line.slice(0, idx)] = line.slice(idx + 1)
}
const DATABASE_URL = process.env.DATABASE_URL || map.DATABASE_URL || map.conn_str || map.CONN_STR
if (!DATABASE_URL) { console.error('DATABASE_URL missing'); process.exit(1) }
console.log('Using DB URL:', DATABASE_URL.replace(/:(.+)@/, ':*****@'))

const client = new Client({ connectionString: DATABASE_URL })
try {
  await client.connect()
  const res = await client.query("SELECT table_name FROM information_schema.tables WHERE table_schema='public' ORDER BY table_name")
  console.log('\nPublic tables:')
  res.rows.forEach(r=>console.log(' -', r.table_name))

  const check = ['properties','users','favorites','agents']
  for (const t of check) {
    if (res.rows.some(r=>r.table_name===t)) {
      const c = await client.query(`SELECT COUNT(*)::int AS cnt FROM ${t}`)
      console.log(`\nTable ${t} count:`, c.rows[0].cnt)
    }
  }
  await client.end()
  process.exit(0)
} catch (err) {
  console.error('Error:', err.message)
  process.exit(2)
}
