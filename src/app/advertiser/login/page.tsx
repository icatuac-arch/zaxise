'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Mail, Lock, LogIn, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'



export default function AdvertiserLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const supabase = createClient()
    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (authError) {
      setError(authError.message)
      setLoading(false)
      return
    }

    // Verify this user has an advertiser record
    const { data: advertiser } = await supabase
      .from('advertisers')
      .select('id')
      .eq('contact_email', email.toLowerCase().trim())
      .maybeSingle()

    if (!advertiser) {
      await supabase.auth.signOut()
      setError('No advertiser account found for this email. Contact support if you believe this is an error.')
      setLoading(false)
      return
    }

    router.push('/advertiser/dashboard')
    router.refresh()
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--theme-surface)' }}>
      

      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md">
          <div
            className="rounded-2xl p-8 shadow-xl"
            style={{ backgroundColor: 'var(--theme-card)', border: '1px solid var(--theme-card-border)' }}
          >
            <div className="text-center mb-8">
              <h1
                className="text-3xl font-bold mb-2"
                style={{ fontFamily: 'var(--theme-font-heading)', color: 'var(--theme-text-primary)' }}
              >
                Advertiser Portal
              </h1>
              <p
                className="text-sm"
                style={{ fontFamily: 'var(--theme-font-body)', color: 'var(--theme-text-secondary)' }}
              >
                Sign in to manage your banner campaigns
              </p>
            </div>

            {error && (
              <div className="mb-6 rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  className="block text-xs font-medium mb-1.5"
                  style={{ fontFamily: 'var(--theme-font-body)', color: 'var(--theme-text-secondary)' }}
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2"
                    style={{ color: 'var(--theme-text-muted)' }}
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    placeholder="you@business.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg text-sm transition-all focus:outline-none focus:ring-2"
                    style={{
                      fontFamily: 'var(--theme-font-body)',
                      border: '1px solid var(--theme-card-border)',
                      backgroundColor: 'var(--theme-surface)',
                      color: 'var(--theme-text-primary)',
                    }}
                  />
                </div>
              </div>

              <div>
                <label
                  className="block text-xs font-medium mb-1.5"
                  style={{ fontFamily: 'var(--theme-font-body)', color: 'var(--theme-text-secondary)' }}
                >
                  Password
                </label>
                <div className="relative">
                  <Lock
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2"
                    style={{ color: 'var(--theme-text-muted)' }}
                  />
                  <input
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    placeholder="Your password"
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg text-sm transition-all focus:outline-none focus:ring-2"
                    style={{
                      fontFamily: 'var(--theme-font-body)',
                      border: '1px solid var(--theme-card-border)',
                      backgroundColor: 'var(--theme-surface)',
                      color: 'var(--theme-text-primary)',
                    }}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-semibold text-white transition-colors disabled:opacity-60"
                style={{ backgroundColor: 'var(--theme-primary)', fontFamily: 'var(--theme-font-body)' }}
              >
                {loading ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <LogIn size={16} />
                )}
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <p
              className="text-center text-xs mt-6"
              style={{ fontFamily: 'var(--theme-font-body)', color: 'var(--theme-text-muted)' }}
            >
              Need an account? Contact us at{' '}
              <a href="mailto:ads@indianprograms.com" className="underline" style={{ color: 'var(--theme-primary)' }}>
                ads@indianprograms.com
              </a>
            </p>
          </div>
        </div>
      </main>

      
    </div>
  )
}
