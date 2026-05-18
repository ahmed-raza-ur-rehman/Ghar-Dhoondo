# Supabase Integration Guide

## Modern Setup (Latest Patterns)

### 1. Environment Variables

Your `.env` file now contains:

```env
# Supabase URLs
SUPABASE_URL=https://db.cibltnfgjlszwpsabolc.supabase.co
SUPABASE_STORAGE_URL=https://db.cibltnfgjlszwpsabolc.supabase.co/storage/v1

# Server-side (service role) - KEEP SECRET
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>

# Client-side (anon key) - safe to expose
EXPO_PUBLIC_SUPABASE_URL=https://db.cibltnfgjlszwpsabolc.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
```

### 2. Install Dependencies

```bash
pnpm add -w @supabase/supabase-js @supabase/storage-js
pnpm install
```

### 3. Server-Side Usage (API Server)

**Location:** `api-server/src/lib/`

The modern pattern uses:
- **`supabaseClient.ts`** - Admin client for database operations (bypasses RLS)
- **`storage.ts`** - Modern `StorageClient` for file uploads

```typescript
import { supabaseAdmin } from './lib/supabaseClient'
import { uploadFileToStorage, getPublicUrl } from './lib/storage'

// Database: Admin client with service role
const { data, error } = await supabaseAdmin
  .from('properties')
  .select('*')
  .limit(10)

// Storage: Modern StorageClient pattern
const uploadResult = await uploadFileToStorage(
  'images',                    // bucket name
  'path/to/file.jpg',         // storage path
  fileBuffer,                  // file content
  'image/jpeg'                 // content type
)

// Get public URL
const url = getPublicUrl('images', 'path/to/file.jpg')
```

### 4. Client-Side Usage (Mobile/Expo)

**Location:** `mobile/lib/`

Uses the public anon key with built-in session management:
- **`supabase.ts`** - Client initialization with auth persistence
- **`supabaseHelpers.ts`** - Storage helpers for Expo/React Native

```typescript
import { uploadImage, getPublicUrl, deleteImage } from '../lib/supabaseHelpers'
import supabase from '../lib/supabase'

// Upload image
const { data, error } = await uploadImage(
  'images',
  'user-123/profile.jpg',
  imageBlob,
  'image/jpeg'
)

// Get public URL
const url = getPublicUrl('images', 'user-123/profile.jpg')

// Delete image
await deleteImage('images', 'user-123/profile.jpg')

// Database query (uses RLS policies)
const { data: properties } = await supabase
  .from('properties')
  .select('*')
  .limit(10)
```

### 5. Storage Buckets

Create buckets in Supabase Dashboard → Storage:

1. Create an `images` bucket for property photos and user avatars
2. Configure RLS policies:
   - Public buckets allow unauthenticated reads
   - Private buckets require authentication + policies for access

Example RLS policy:
```sql
-- Allow users to upload to their own folder
CREATE POLICY "Users can upload to their folder"
ON storage.objects
FOR INSERT
WITH CHECK (auth.uid()::text = (storage.foldername(name))[1]);
```

### 6. Row-Level Security (RLS)

Enable RLS on your tables in Supabase:

```sql
-- Example: Properties table
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to read all properties
CREATE POLICY "Anyone can read properties"
ON properties FOR SELECT
USING (true);

-- Allow authenticated users to create properties
CREATE POLICY "Authenticated users can create properties"
ON properties FOR INSERT
WITH CHECK (auth.uid() = user_id);
```

### 7. Demo & Testing

Run the integration demo:

```bash
cd api-server
pnpm tsx src/demo.ts
```

This will:
- ✅ Test database connection
- ✅ Test file upload to storage
- ✅ Verify credentials are loaded
- ✅ Show configuration summary

### 8. Key Differences from Old Pattern

| Old | New | Why |
|-----|-----|-----|
| `supabaseAdmin.storage.from()` | `StorageClient` (server) | Direct API access, no session overhead |
| Single key pattern | Separate anon/service keys | Better security separation |
| Manual URL construction | Built-in URL generation | Cleaner, less error-prone |
| No session handling | Auto-session persistence (client) | Better auth state management |

### 9. Security Best Practices

- ✅ Never commit `.env` to git (add to `.gitignore`)
- ✅ Keep `SUPABASE_SERVICE_ROLE_KEY` secret — server-only
- ✅ Use `EXPO_PUBLIC_*` keys for client-side (they're meant to be public)
- ✅ Always enable RLS on sensitive tables
- ✅ Test RLS policies in Supabase dashboard before production

### 10. Common Tasks

**Upload image from Express route:**
```typescript
import express from 'express'
import { uploadFileToStorage, getPublicUrl } from '../lib/storage'

app.post('/upload', async (req, res) => {
  const file = req.file.buffer
  const result = await uploadFileToStorage('images', `uploads/${req.file.originalname}`, file)
  const url = getPublicUrl('images', `uploads/${req.file.originalname}`)
  res.json({ url })
})
```

**Query with filtering (mobile):**
```typescript
const { data: filtered } = await supabase
  .from('properties')
  .select('*')
  .eq('city', 'Karachi')
  .gt('price', 5000000)
  .order('created_at', { ascending: false })
```

**Delete old files:**
```typescript
import { supabaseAdmin } from '../lib/supabaseClient'
await supabaseAdmin.storage.from('images').remove(['path/to/old/file.jpg'])
```
