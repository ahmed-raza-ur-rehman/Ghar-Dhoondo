import { StorageClient } from '@supabase/storage-js'

const STORAGE_URL = process.env.SUPABASE_STORAGE_URL || ''
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

if (!STORAGE_URL || !SERVICE_KEY) {
  throw new Error('Missing SUPABASE_STORAGE_URL or SUPABASE_SERVICE_ROLE_KEY')
}

const storageClient = new StorageClient(STORAGE_URL, {
  apikey: SERVICE_KEY,
  Authorization: `Bearer ${SERVICE_KEY}`,
})

export async function uploadFileToStorage(
  bucket: string,
  path: string,
  file: Buffer | Blob | string,
  contentType = 'application/octet-stream'
) {
  try {
    const { data, error } = await storageClient.from(bucket).upload(path, file as any, {
      contentType,
      upsert: true,
    })

    if (error) throw error
    return data
  } catch (err: any) {
    throw new Error(`Storage upload failed: ${err.message}`)
  }
}

export function getPublicUrl(bucket: string, path: string): string | null {
  try {
    // For public buckets, construct the public URL directly
    return `${STORAGE_URL}/object/public/${bucket}/${encodeURIComponent(path)}`
  } catch (err: any) {
    console.error(`Failed to get public URL: ${err.message}`)
    return null
  }
}
