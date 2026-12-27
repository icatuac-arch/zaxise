/**
 * POST /api/advertisers/invite — Create Supabase auth account + link to advertiser
 *
 * Body: { email, password?, advertiser_id? }
 *   - If advertiser_id is not provided, looks up by email
 *   - If password is not provided, generates a random one
 *
 * Authentication: X-API-Key header (same ipk_ key pattern)
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { createHash, randomBytes } from 'crypto'


const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!

function getSupabase() {
  return createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } })
}

async function validateApiKey(request: NextRequest): Promise<boolean> {
  const apiKey = request.headers.get('x-api-key') || ''
  if (!apiKey) return false
  const hash = createHash('sha256').update(apiKey).digest('hex')
  const supabase = getSupabase()
  const { data } = await supabase
    .from('api_keys')
    .select('id')
    .eq('key_hash', hash)
    .is('revoked_at', null)
    .limit(1)
    .maybeSingle()
  return !!data
}

export async function POST(request: NextRequest) {
  if (!(await validateApiKey(request))) {
    return NextResponse.json({ ok: false, error: 'auth', message: 'Invalid or missing API key' }, { status: 401 })
  }

  let body: any
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'validation', message: 'Invalid JSON' }, { status: 400 })
  }

  const { email, password, advertiser_id } = body

  if (!email) {
    return NextResponse.json({ ok: false, error: 'validation', message: 'email is required' }, { status: 400 })
  }

  const normalizedEmail = email.toLowerCase().trim()
  const supabase = getSupabase()

  // 1. Find the advertiser record
  let advId = advertiser_id
  if (!advId) {
    const { data: advData } = await supabase
      .from('advertisers')
      .select('id')
      .eq('contact_email', normalizedEmail)
      .maybeSingle()

    if (!advData) {
      return NextResponse.json({
        ok: false,
        error: 'not_found',
        message: `No advertiser found with email ${normalizedEmail}`,
      }, { status: 404 })
    }
    advId = advData.id
  }

  // 2. Check if Supabase auth user already exists
  const { data: existingUsers } = await supabase.auth.admin.listUsers()
  const existingUser = existingUsers?.users?.find(
    u => u.email?.toLowerCase() === normalizedEmail
  )

  if (existingUser) {
    return NextResponse.json({
      ok: true,
      action: 'already_exists',
      user_id: existingUser.id,
      advertiser_id: advId,
      message: 'Auth account already exists for this email',
    })
  }

  // 3. Create Supabase auth user
  const generatedPassword = password || randomBytes(16).toString('base64url')

  const { data: newUser, error: createError } = await supabase.auth.admin.createUser({
    email: normalizedEmail,
    password: generatedPassword,
    email_confirm: true, // Auto-confirm since we're inviting them
  })

  if (createError) {
    return NextResponse.json({
      ok: false,
      error: 'auth_create_failed',
      message: createError.message,
    }, { status: 500 })
  }

  // 4. Create a profile record with role 'advertiser'
  if (newUser?.user) {
    await supabase.from('profiles').upsert({
      id: newUser.user.id,
      email: normalizedEmail,
      role: 'advertiser',
      full_name: normalizedEmail.split('@')[0],
    }, { onConflict: 'id' })
  }

  return NextResponse.json({
    ok: true,
    action: 'created',
    user_id: newUser?.user?.id,
    advertiser_id: advId,
    email: normalizedEmail,
    password_generated: !password,
    // Only return generated password in the response so Gundya can relay it
    ...((!password) ? { temporary_password: generatedPassword } : {}),
  })
}
