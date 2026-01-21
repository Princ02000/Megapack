import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

export async function POST() {
  try {
    // Use service role key to bypass RLS for admin operations
    const supabase = createClient(
      process.env.SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // Add the missing RLS policy for profile insertion
    const { error } = await supabase.rpc('exec_sql', {
      sql: `
        -- Add policy to allow users to insert their own profile
        create policy if not exists "Users can create own profile." on public.profiles 
          for insert 
          with check (auth.uid() = id);
      `
    })

    if (error) {
      // If rpc doesn't work, try direct SQL execution
      const { error: directError } = await supabase
        .from('profiles')
        .select('id')
        .limit(1)

      if (directError) {
        throw directError
      }

      // Since we can't execute DDL directly, let's return instructions
      return NextResponse.json({
        success: false,
        message: 'Cannot execute DDL via API. Please run the SQL manually in Supabase dashboard.',
        sql: `create policy if not exists "Users can create own profile." on public.profiles for insert with check (auth.uid() = id);`
      })
    }

    return NextResponse.json({
      success: true,
      message: 'Profile insert policy added successfully'
    })

  } catch (error) {
    console.error('Error fixing profile policy:', error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      instructions: 'Please add this policy manually in your Supabase dashboard SQL editor:',
      sql: `create policy if not exists "Users can create own profile." on public.profiles for insert with check (auth.uid() = id);`
    }, { status: 500 })
  }
}