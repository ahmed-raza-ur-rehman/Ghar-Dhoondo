import { StorageClient } from '@supabase/storage-js'
import fs from 'fs'
import path from 'path'

// Load .env manually so this works on Windows without CLI flags
const envPath = path.resolve('c:/Personal/code/tehzeep/tehzeeb/Ghar-Dhoondo/.env')
if (fs.existsSync(envPath)) {
  const raw = fs.readFileSync(envPath, 'utf8')
  raw.split(/\r?\n/).forEach((line) => {
    const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/)
    if (m) {
      const k = m[1]
      let v = m[2]
      // remove surrounding quotes
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
        v = v.slice(1, -1)
      }
      if (!process.env[k]) process.env[k] = v
    }
  })
}

const STORAGE_URL = process.env.SUPABASE_STORAGE_URL || ((process.env.SUPABASE_URL || '') + '/storage/v1')
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.service_role

if (!STORAGE_URL || !SERVICE_KEY) {
  console.error('Missing storage URL or service key in env')
  process.exit(1)
}

const storage = new StorageClient(STORAGE_URL, {
  apikey: SERVICE_KEY,
  Authorization: `Bearer ${SERVICE_KEY}`,
})

async function main() {
  const bucket = 'images'
  const key = `tests/upload-${Date.now()}.txt`
  const body = Buffer.from('Supabase upload test ' + new Date().toISOString())

  console.log('Uploading to', bucket, key)
  try {
    const { data, error } = await storage.from(bucket).upload(key, body, {
      contentType: 'text/plain',
      upsert: true,
    })
    if (error) {
      console.error('Upload error:', error)
      process.exit(1)
    }
    console.log('Upload succeeded:', data)

    const publicUrl = `${(process.env.SUPABASE_URL||process.env.SUPABASE_STORAGE_URL).replace(/\/$/, '')}/object/public/${bucket}/${encodeURIComponent(key)}`
    console.log('Public URL (if bucket public):', publicUrl)
  } catch (err) {
    console.error('Unexpected error:', err)
    process.exit(1)
  }
}

main()
