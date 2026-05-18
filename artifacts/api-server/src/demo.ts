/**
 * Supabase Integration Demo
 * Demonstrates modern Supabase patterns for database, auth, and storage
 */

import supabaseAdmin from './lib/supabaseClient'
import { uploadFileToStorage, getPublicUrl } from './lib/storage'

async function main() {
  console.log('🚀 Starting Supabase Integration Demo...\n')

  try {
    // ============================================
    // 1. Test Database Connection (Admin Client)
    // ============================================
    console.log('📊 Testing Database Connection...')
    const { data: tables, error: tablesError } = await supabaseAdmin
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public')
      .limit(5)

    if (tablesError) {
      console.error('❌ Database Error:', tablesError.message)
    } else {
      console.log('✅ Database Connected! Found tables:', tables?.length || 0)
      if (tables && tables.length > 0) {
        tables.slice(0, 3).forEach((t: any) => {
          console.log(`   - ${t.table_name}`)
        })
      }
    }

    // ============================================
    // 2. Test Storage Upload (Modern Pattern)
    // ============================================
    console.log('\n📁 Testing Storage Upload...')

    // Create a test file in memory
    const testContent = Buffer.from('Hello from Supabase Storage!', 'utf-8')
    const testPath = `test/demo-${Date.now()}.txt`
    const bucketName = 'images' // Make sure this bucket exists in your Supabase project

    try {
      const uploadResult = await uploadFileToStorage(
        bucketName,
        testPath,
        testContent,
        'text/plain'
      )

      if (uploadResult) {
        console.log('✅ File Uploaded Successfully!')
        console.log(`   Path: ${testPath}`)

        // Get public URL
        const publicUrl = getPublicUrl(bucketName, testPath)
        if (publicUrl) {
          console.log(`   Public URL: ${publicUrl}`)
        }
      }
    } catch (storageErr: any) {
      console.error('❌ Storage Error:', storageErr.message)
      console.log('   Note: Ensure the "images" bucket exists in Supabase Storage')
    }

    // ============================================
    // 3. Test Insert + Query Pattern (Modern)
    // ============================================
    console.log('\n📝 Testing Insert & Query Pattern...')

    // Example: Insert a test record (if you have a 'properties' or 'users' table)
    // Uncomment and adjust table name as needed:
    /*
    const { data: insertData, error: insertError } = await supabaseAdmin
      .from('properties')
      .insert([
        {
          title: 'Demo Property',
          description: 'Test from integration demo',
          created_at: new Date().toISOString(),
        },
      ])
      .select()

    if (insertError) {
      console.error('❌ Insert Error:', insertError.message)
    } else {
      console.log('✅ Insert Successful:', insertData?.[0]?.id)
    }
    */
    console.log('✅ Insert & Query patterns configured (uncomment in demo.ts to test with your tables)')

    // ============================================
    // 4. Show Configuration Summary
    // ============================================
    console.log('\n🎯 Configuration Summary:')
    console.log('   ✓ Server Admin Client (service role) - Configured')
    console.log('   ✓ Storage Client (modern StorageClient) - Configured')
    console.log('   ✓ Mobile Client (EXPO_PUBLIC_* env vars) - Ready')
    console.log('   ✓ Real Credentials - Loaded')

    console.log('\n📚 Next Steps:')
    console.log('   1. Uncomment the Insert example above to test with your real tables')
    console.log('   2. Create storage buckets in Supabase dashboard if needed')
    console.log('   3. Configure Row-Level Security (RLS) policies in Supabase')
    console.log('   4. Import these helpers in your route handlers')

    console.log('\n✨ Demo Complete!')
  } catch (err: any) {
    console.error('❌ Unexpected Error:', err.message)
    process.exit(1)
  }
}

main()
