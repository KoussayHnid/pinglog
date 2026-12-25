'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Logo } from '@/components/ui/logo'

export default function LoginPage() {
  const router = useRouter()
  const supabase = createSupabaseBrowserClient()
  const [email, setEmail] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [loading, setLoading] = React.useState(false)
  const [oauthLoading, setOauthLoading] = React.useState<'google' | 'github' | null>(null)
  const [isSignUp, setIsSignUp] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [message, setMessage] = React.useState<string | null>(null)
  const [showPassword, setShowPassword] = React.useState(false)

  const handleOAuth = async (provider: 'google' | 'github') => {
    setError(null)
    setOauthLoading(provider)
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: window.location.origin + '/auth/callback' },
    })
    if (oauthError) {
      setOauthLoading(null)
      setError(oauthError.message)
    }
  }

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setMessage(null)
    setLoading(true)

    if (isSignUp) {
      const { data, error: err } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      })
      setLoading(false)
      if (err) {
        setError(err.message)
      } else if (data.session) {
        router.push('/projects')
        router.refresh()
      } else {
        setMessage('Vérifiez votre boîte mail pour confirmer votre inscription.')
      }
    } else {
      const { error: err } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      setLoading(false)
      if (err) {
        setError(err.message)
      } else {
        router.push('/projects')
        router.refresh()
      }
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-50">
      <div className="pointer-events-none absolute inset-0 bg-dot-grid opacity-50" />
      <div className="pointer-events-none absolute -left-32 -top-32 size-[28rem] rounded-full bg-indigo-200/30 blur-[110px]" />

      <div className="relative mx-auto grid min-h-screen max-w-[1180px] items-center gap-8 px-5 py-8 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
        <section className="hidden min-h-[680px] overflow-hidden rounded-[28px] bg-slate-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="flex items-center justify-between">
            <Logo href="/" iconClassName="size-9" className="[&_span]:text-white" />
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300">
              Product communication
            </span>
          </div>

          <div className="my-12">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-300">Built for modern SaaS</p>
            <h2 className="mt-5 max-w-lg text-4xl font-bold leading-[1.08] tracking-tight">
              Gardez vos utilisateurs au courant. Mieux encore : impliquez-les.
            </h2>
            <p className="mt-5 max-w-md text-base leading-7 text-slate-400">
              Publiez vos nouveautés, centralisez les retours et donnez à votre communauté une place claire dans votre roadmap.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
                <p className="text-2xl font-semibold text-white">30 sec</p>
                <p className="mt-1 text-xs text-slate-400">pour intégrer le widget</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
                <p className="text-2xl font-semibold text-white">Temps réel</p>
                <p className="mt-1 text-xs text-slate-400">avec WebSockets</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
            <div className="flex items-center gap-1 text-amber-300" aria-label="5 étoiles">
              {[1, 2, 3, 4, 5].map((star) => (
                <svg key={star} className="size-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path d="m10 1.5 2.48 5.02 5.54.8-4.01 3.91.95 5.52L10 14.14l-4.96 2.61.95-5.52-4.01-3.91 5.54-.8L10 1.5Z" />
                </svg>
              ))}
            </div>
            <blockquote className="mt-3 text-sm leading-6 text-slate-200">
              « PingLog nous permet de rendre chaque mise à jour visible, claire et facile à commenter. »
            </blockquote>
          </div>
        </section>

        <section className="mx-auto w-full max-w-[470px]">
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <Logo href="/" iconClassName="size-9" />
            <Link href="/" className="text-xs font-medium text-slate-500 hover:text-slate-900">← Retour</Link>
          </div>

          <div className="rounded-[24px] border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-900/[0.08] sm:p-9">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600">
                {isSignUp ? 'Nouvel espace' : 'Bon retour'}
              </p>
              <h1 className="text-3xl font-bold tracking-tight text-slate-950">
                {isSignUp ? 'Créer votre compte' : 'Connexion à PingLog'}
              </h1>
              <p className="text-sm leading-6 text-slate-500">
                {isSignUp
                  ? 'Commencez gratuitement en quelques secondes.'
                  : 'Accédez à vos changelogs et à vos retours utilisateurs.'}
              </p>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleOAuth('google')}
                disabled={oauthLoading !== null}
                className="flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {oauthLoading === 'google' ? (
                  <svg className="size-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3"/><path className="opacity-75" d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/></svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true">
                    <path d="M43.611 20.083H42V20H24v8h11.303C33.654 32.657 29.332 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" fill="#FFC107"/>
                    <path d="M6.306 14.691l6.571 4.819C14.655 15.108 19 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" fill="#FF3D00"/>
                  </svg>
                )}
                Google
              </button>
              <button
                type="button"
                onClick={() => handleOAuth('github')}
                disabled={oauthLoading !== null}
                className="flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {oauthLoading === 'github' ? (
                  <svg className="size-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3"/><path className="opacity-75" d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/></svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z"/></svg>
                )}
                GitHub
              </button>
            </div>

            <div className="relative my-7 flex items-center">
              <div className="border-t border-slate-200 w-full" />
              <span className="absolute left-1/2 -translate-x-1/2 bg-white px-3 text-xs text-slate-400">ou avec votre email</span>
            </div>

            <form onSubmit={handleEmailAuth} className="space-y-4">
              <Input
                label="Adresse email"
                type="email"
                placeholder="vous@exemple.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                className="h-11"
                required
              />
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="password" className="text-xs font-medium text-slate-700">Mot de passe</label>
                </div>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Votre mot de passe"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={isSignUp ? 'new-password' : 'current-password'}
                    className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 pr-12 text-sm placeholder:text-slate-400 transition focus:border-transparent focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-500 hover:text-slate-800"
                    aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                  >
                    {showPassword ? 'Masquer' : 'Voir'}
                  </button>
                </div>
              </div>

              {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">{error}</div>}
              {message && <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-700">{message}</div>}

              <Button type="submit" size="lg" className="h-11 w-full text-sm" loading={loading}>
                {isSignUp ? 'Créer mon compte' : 'Se connecter'}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-500">
              {isSignUp ? 'Vous avez déjà un compte ?' : 'Vous découvrez PingLog ?'}{' '}
              <button
                type="button"
                onClick={() => {
                  setIsSignUp((current) => !current)
                  setError(null)
                  setMessage(null)
                  setShowPassword(false)
                }}
                className="font-semibold text-indigo-600 hover:text-indigo-700"
              >
                {isSignUp ? 'Se connecter' : 'Créer un compte'}
              </button>
            </p>
          </div>

          <p className="mt-5 text-center text-xs text-slate-400">
            En continuant, vous acceptez nos conditions d&apos;utilisation.
          </p>
        </section>
      </div>
    </main>
  )
}
