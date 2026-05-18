#!/usr/bin/env node
import fs from 'fs'
import path from 'path'
import { Client } from 'pg'

function loadEnv(envPath) {
  if (!fs.existsSync(envPath)) return {}
  const lines = fs.readFileSync(envPath,'utf8').split(/\r?\n/).filter(Boolean)
  const m = {}
  for (const l of lines) {
    const idx = l.indexOf('=')
    if (idx>0) m[l.slice(0,idx)]=l.slice(idx+1)
  }
  return m
}

async function main(){
  const repoRoot = path.resolve(process.cwd(), '..', '..')
  const envPath = path.join(repoRoot, '.env')
  const env = loadEnv(envPath)
  const DATABASE_URL = process.env.DATABASE_URL || env.DATABASE_URL || env.conn_str || env.CONN_STR
  if (!DATABASE_URL) {
    console.error('DATABASE_URL not found in env or .env')
    process.exit(1)
  }
  const client = new Client({ connectionString: DATABASE_URL })
  try {
    await client.connect()
    console.log('Connected to DB')
    const sqlPath = path.join(process.cwd(),'migrations','001_create_core_tables.sql')
    const sql = fs.readFileSync(sqlPath,'utf8')
    console.log('Running migration...')
    await client.query(sql)
    console.log('Migration applied.')

    // Insert demo data (idempotent)
    console.log('Seeding demo data...')
    const u = await client.query(`INSERT INTO users (name,email) VALUES ($1,$2) ON CONFLICT (email) DO NOTHING RETURNING id`, ['Demo User','demo@example.com'])
    let userId = u.rows[0]?.id
    if (!userId) {
      const uu = await client.query(`SELECT id FROM users WHERE email=$1`, ['demo@example.com'])
      userId = uu.rows[0]?.id
    }

    const p = await client.query(`INSERT INTO properties (title,description) VALUES ($1,$2) RETURNING id`, ['Demo Property','Inserted by migration demo'])
    const propertyId = p.rows[0].id

    await client.query(`INSERT INTO favorites (user_id,property_id) VALUES ($1,$2)`, [userId, propertyId])

    await client.query(`INSERT INTO agents (name,phone) VALUES ($1,$2)`, ['Demo Agent','+123456789'])

    // Show counts
    const tables = ['users','properties','favorites','agents']
    for (const t of tables) {
      const r = await client.query(`SELECT COUNT(*)::int AS cnt FROM ${t}`)
      console.log(`${t} count:`, r.rows[0].cnt)
    }

    await client.end()
    console.log('Done.')
    process.exit(0)
  } catch (err) {
    console.error('Migration error:', err.message)
    process.exit(2)
  }
}

main()
