import { useCallback, useEffect, useState } from 'react'
import { AdminPanel } from './components/AdminPanel'
import { PlayerForm } from './components/PlayerForm'
import { PosterHero } from './components/PosterHero'
import { PoweredByBanner } from './components/PoweredByBanner'
import { supabase } from './lib/supabase'

const DEFAULT_SETTINGS = {
  organizer: 'વીડી ભોજપરા મિત્ર મંડળ દ્વારા આયોજિત',
  title: 'રાત્રિ પ્રકાશ ઓકશન શુટીંગ વોલીબોલ ટુર્નામેન્ટ',
  max_teams: 16,
  entry_fee: 3000,
  sponsorship_deadline: '13-12-2026 (રવિવાર), સાંજ સુધી છે.',
  sponsorship_note:
    'સ્પોન્સરશિપમાં ભાગ લેવા માંગતા ભાઈઓએ નીચે આપેલા નંબર પર કોન્ટેક કરવો.',
  contact_numbers: ['7359844486', '9825374456', '9724365862'],
  footer_line_1: 'આપ સૌનો સહકાર અને સાથ અમારે માટે અમૂલ્ય છે.',
  footer_line_2: 'આવો, સાથે મળીને ટુર્નામેન્ટને સફળ બનાવીએ !',
}

function App() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [showAuthOrAdmin, setShowAuthOrAdmin] = useState(false)

  const fetchPublicData = useCallback(async () => {
    const { data: settingsRow } = await supabase
      .from('tournament_settings')
      .select('*')
      .eq('id', 1)
      .single()

    if (settingsRow) {
      setSettings(settingsRow)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    supabase
      .from('tournament_settings')
      .select('*')
      .eq('id', 1)
      .single()
      .then(({ data: settingsRow }) => {
        if (!cancelled && settingsRow) {
          setSettings(settingsRow)
        }
      })

    const syncUser = async (nextSession) => {
      if (cancelled) return
      setSession(nextSession)
      if (!nextSession?.user?.id) {
        setProfile(null)
        return
      }
      const { data: prof } = await supabase
        .from('profiles')
        .select('id, email, role')
        .eq('id', nextSession.user.id)
        .single()
      if (cancelled) return
      setProfile(prof ?? null)
      if (prof?.role === 'admin') {
        setShowAuthOrAdmin(true)
      } else {
        setShowAuthOrAdmin(false)
      }
    }

    supabase.auth.getSession().then(({ data }) => {
      syncUser(data.session)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      syncUser(nextSession)
    })

    return () => {
      cancelled = true
      subscription.unsubscribe()
    }
  }, [])

  const isAdmin = profile?.role === 'admin'

  return (
    <div className="min-h-screen bg-[#050d26] text-slate-100">
      <nav className="border-b border-blue-900/50 bg-[#050d26]/90 backdrop-blur print:hidden">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="text-lg sm:text-xl" aria-hidden="true">
              🏐
            </span>
            <span className="text-xs font-extrabold text-amber-300 sm:text-base">
              વીડી ભોજપરા મિત્ર મંડળ
            </span>
          </div>

          <div className="flex items-center gap-2">
            {!session && (
              <button
                type="button"
                onClick={() => setShowAuthOrAdmin((v) => !v)}
                className="rounded-xl border border-blue-700/60 bg-blue-950/70 px-3 py-1.5 text-xs font-bold text-sky-200 transition hover:bg-blue-900"
              >
                {showAuthOrAdmin ? '← પોસ્ટર જુઓ' : 'Login / Register'}
              </button>
            )}

            {session && isAdmin && (
              <button
                type="button"
                onClick={() => setShowAuthOrAdmin((v) => !v)}
                className="rounded-xl border border-amber-400/50 bg-amber-400/15 px-3 py-1.5 text-xs font-bold text-amber-300 transition hover:bg-amber-400/25"
              >
                {showAuthOrAdmin ? '← પોસ્ટર જુઓ' : 'Admin Panel'}
              </button>
            )}

            {session && (
              <button
                type="button"
                onClick={() => supabase.auth.signOut()}
                className="rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-bold text-slate-200 transition hover:bg-slate-700"
              >
                Sign Out
              </button>
            )}
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-5xl px-3 py-4 sm:px-4 sm:py-8">
        {showAuthOrAdmin && (!session || isAdmin) ? (
          <AdminPanel
            key={settings.updated_at ?? 'default'}
            settings={settings}
            onSettingsUpdated={fetchPublicData}
          />
        ) : (
          <>
            <PosterHero settings={settings} />
            <PoweredByBanner variant="compact" />
            <PlayerForm
              userId={session?.user?.id ?? null}
              organizer={settings.organizer}
              title={settings.title}
              onRequireAuth={() => setShowAuthOrAdmin(true)}
            />
          </>
        )}
      </main>

      <PoweredByBanner variant="footer" />
    </div>
  )
}

export default App
