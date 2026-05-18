import supabase from './supabase'

export async function uploadImage(
  bucket: string,
  path: string,
  file: Blob | ArrayBuffer | Uint8Array,
  contentType = 'image/jpeg'
) {
  try {
    const { data, error } = await supabase.storage.from(bucket).upload(path, file as any, {
      contentType,
      upsert: true,
    })

    if (error) {
      throw new Error(`Upload failed: ${error.message}`)
    }

    return { data, error: null }
  } catch (err: any) {
    return { data: null, error: err.message }
  }
}

export function getPublicUrl(bucket: string, path: string): string | null {
  try {
    const { data } = supabase.storage.from(bucket).getPublicUrl(path)
    return data?.publicUrl ?? null
  } catch (err: any) {
    console.error(`Failed to get public URL: ${err.message}`)
    return null
  }
}

export async function deleteImage(bucket: string, path: string) {
  try {
    const { error } = await supabase.storage.from(bucket).remove([path])
    if (error) throw error
    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}
