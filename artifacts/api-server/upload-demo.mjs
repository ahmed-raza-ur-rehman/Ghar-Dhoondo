const url = 'http://localhost:3001/api/storage/upload-direct'

const payload = {
  bucket: 'images',
  path: `demos/demo-${Date.now()}.txt`,
  contentBase64: Buffer.from('Hello from API demo ' + new Date().toISOString()).toString('base64'),
  contentType: 'text/plain',
}

console.log('Posting to', url)

const res = await fetch(url, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(payload),
})

const body = await res.text()
console.log('Status:', res.status)
try {
  console.log('Response:', JSON.parse(body))
} catch (e) {
  console.log('Response (raw):', body)
}
