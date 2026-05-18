const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const { StorageClient } = require('@supabase/storage-js');
const { Pool } = require('pg');

// Load .env
const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  const raw = fs.readFileSync(envPath, 'utf8');
  raw.split(/\r?\n/).forEach((line) => {
    const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) {
      const k = m[1];
      let v = m[2];
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
      if (!process.env[k]) process.env[k] = v;
    }
  });
}

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_STORAGE_URL = process.env.SUPABASE_STORAGE_URL || (SUPABASE_URL + '/storage/v1');
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.service_role;
const DATABASE_URL = process.env.DATABASE_URL;

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env');
  process.exit(1);
}

const storage = new StorageClient(SUPABASE_STORAGE_URL, {
  apikey: SERVICE_KEY,
  Authorization: `Bearer ${SERVICE_KEY}`,
});

let pool = null;
if (DATABASE_URL) pool = new Pool({ connectionString: DATABASE_URL });

const app = express();
app.use(bodyParser.json({ limit: '10mb' }));

app.post('/api/storage/upload-direct', async (req, res) => {
  try {
    const { bucket, path: objectPath, contentBase64, contentType } = req.body;
    if (!bucket || !objectPath || !contentBase64) return res.status(400).json({ error: 'Missing fields' });
    const buffer = Buffer.from(contentBase64, 'base64');
    const { data, error } = await storage.from(bucket).upload(objectPath, buffer, { contentType: contentType || 'application/octet-stream', upsert: true });
    if (error) return res.status(500).json({ error });
    const publicUrl = `${SUPABASE_URL}/object/public/${bucket}/${encodeURIComponent(objectPath)}`;
    res.json({ data, publicUrl });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/db-test', async (req, res) => {
  if (!pool) return res.status(500).json({ error: 'DATABASE_URL not set' });
  try {
    const { rows } = await pool.query('SELECT NOW() as now');
    res.json({ now: rows[0].now });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const port = 4000;
app.listen(port, () => console.log('Demo server listening on', port));

// Self-test: upload a small file to images bucket
(async function selfTest(){
  try{
    const key = `demos/self-${Date.now()}.txt`;
    const buffer = Buffer.from('Self-test ' + new Date().toISOString());
    console.log('Uploading demo file to', key);
    const { data, error } = await storage.from('images').upload(key, buffer, { contentType: 'text/plain', upsert: true });
    if (error) console.error('Upload error:', error);
    else console.log('Upload succeeded:', data);
    console.log('Public URL:', `${SUPABASE_URL}/object/public/images/${encodeURIComponent(key)}`);
  }catch(e){console.error('Self-test failed', e.message)}
})();
