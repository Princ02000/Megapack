import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  console.log('🌐 API: CREATE-PROFILE ENDPOINT CALLED')
  
  try {
    const body = await request.json()
    const { userId, username, employee_id, email, full_name, phone, role } = body

    console.log('📥 API: Received request data:', {
      userId,
      username,
      employee_id,
      email,
      full_name,
      phone,
      role,
      hasServiceKey: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
      hasUrl: !!process.env.SUPABASE_URL
    })

    // Validate required fields
    if (!userId || !username) {
      console.error('❌ API: Missing required fields')
      return NextResponse.json({
        success: false,
        error: 'Missing required fields: userId and username'
      }, { status: 400 })
    }

    // Validate role
    const validRoles = ['admin', 'production', 'artisan', 'engineering_clerk']
    const finalRole = validRoles.includes(role) ? role : 'artisan'
    
    console.log('🔍 API: Role validation:', { originalRole: role, finalRole })

    // Use service role key to bypass RLS for profile creation
    const supabase = createClient(
      process.env.SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const profileData = {
      id: userId,
      username,
      employee_id: employee_id || null,
      email: email || null,
      full_name: full_name || null,
      phone: phone || null,
      role: finalRole,
      approval_status: 'pending' // All new users need approval
    }

    console.log('📝 API: Creating profile with data:', profileData)

    const { data: profile, error } = await supabase
      .from('profiles')
      .insert(profileData)
      .select('*')
      .single()

    console.log('📊 API: Profile creation result:', { 
      success: !error, 
      profile, 
      error: error?.message,
      errorCode: error?.code,
      errorDetails: error?.details 
    })

    if (error) {
      console.error('❌ API: Profile creation error:', error)
      
      // Check if profile already exists
      if (error.code === '23505') { // Unique constraint violation
        console.log('🔍 API: Checking for existing profile due to unique constraint violation')
        
        // Try to fetch existing profile
        const { data: existingProfile, error: fetchError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .single()

        console.log('📊 API: Existing profile check:', { 
          existingProfile, 
          fetchError: fetchError?.message 
        })

        if (existingProfile) {
          console.log('✅ API: Found existing profile, returning it')
          return NextResponse.json({
            success: true,
            profile: existingProfile,
            message: 'Profile already exists'
          })
        }
      }

      return NextResponse.json({
        success: false,
        error: error.message,
        code: error.code,
        details: error.details
      }, { status: 500 })
    }

    console.log('✅ API: Profile created successfully:', profile)

    return NextResponse.json({
      success: true,
      profile,
      message: 'Profile created successfully and is pending approval'
    })

  } catch (error) {
    console.error('💥 API: Unexpected error creating profile:', error)
    console.error('Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
      type: typeof error
    })
    
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}