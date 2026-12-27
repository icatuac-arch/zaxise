/**
 * POST /api/advertisers/create-account
 * Creates a Supabase auth account for an advertiser.
 * Called from the admin panel — uses service role key server-side.
 *
 * Body: { email, password, advertiser_id, contact_name? }
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'


export async function POST(request: NextRequest) {
  let body: any
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'validation', message: 'Invalid JSON' }, { status: 400 })
  }

  const { email, password, advertiser_id, contact_name } = body

  if (!email || !password) {
    return NextResponse.json({ ok: false, error: 'validation', message: 'email and password are required' }, { status: 400 })
  }

  const normalizedEmail = email.toLowerCase().trim()

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  )

  // Check if user already exists
  const { data: existingUsers } = await supabase.auth.admin.listUsers()
  const existingUser = existingUsers?.users?.find(
    u => u.email?.toLowerCase() === normalizedEmail
  )

  if (existingUser) {
    return NextResponse.json({
      ok: true,
      action: 'already_exists',
      user_id: existingUser.id,
      message: 'Auth account already exists for this email',
    })
  }

  // Create Supabase auth user
  const { data: newUser, error: createError } = await supabase.auth.admin.createUser({
    email: normalizedEmail,
    password,
    email_confirm: true,
  })

  if (createError) {
    return NextResponse.json({
      ok: false,
      error: 'auth_create_failed',
      message: createError.message,
    }, { status: 500 })
  }

  // Create profile record with role 'advertiser'
  if (newUser?.user) {
    await supabase.from('profiles').upsert({
      id: newUser.user.id,
      email: normalizedEmail,
      role: 'advertiser',
      full_name: contact_name || normalizedEmail.split('@')[0],
    }, { onConflict: 'id' })
  }

  return NextResponse.json({
    ok: true,
    action: 'created',
    user_id: newUser?.user?.id,
    advertiser_id,
    email: normalizedEmail,
  })
}
