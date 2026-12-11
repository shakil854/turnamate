import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export function AdminPanel({ settings, onSettingsUpdated, onTeamsUpdated }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loadingAuth, setLoadingAuth] = useState(true)
  const [authMode, setAuthMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authMsg, setAuthMsg] = useState(null)

  const [tab, setTab] = useState('players')
  const [players, setPlayers] = useState([])
  const [teams, setTeams] = useState([])
  const [sponsors, setSponsors] = useState([])
  const [settingsForm, setSettingsForm] = useState({
    organizer: settings.organizer,
    title: settings.title,
    max_teams: settings.max_teams,
    entry_fee: settings.entry_fee,
    sponsorship_deadline: settings.sponsorship_deadline,
    sponsorship_note: settings.sponsorship_note,
    contact_numbers: Array.isArray(settings.contact_numbers)
      ? settings.contact_numbers.join(', ')
      : '',
    footer_line_1: settings.footer_line_1,
    footer_line_2: settings.footer_line_2,
  })
  const [savingSettings, setSavingSettings] = useState(false)

  const loadAdminData = useCallback(async () => {
    const [{ data: playerRows }, { data: teamRows }, { data: sponsorRows }] = await Promise.all([
      supabase
        .from('player_registrations')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('team_registrations')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('sponsorship_inquiries')
        .select('*')
        .order('created_at', { ascending: false }),
    ])
    setPlayers(playerRows ?? [])
    setTeams(teamRows ?? [])
    setSponsors(sponsorRows ?? [])
  }, [])

  const loadProfile = useCallback(
    async (userId) => {
      if (!userId) {
        setProfile(null)
        return
      }
      const { data } = await supabase
        .from('profiles')
        .select('id, email, role')
        .eq('id', userId)
        .single()
      setProfile(data ?? null)
      if (data?.role === 'admin') {
        loadAdminData()
      }
    },
    [loadAdminData],
  )

  useEffect(() => {
    let mounted = true
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return
      setSession(data.session)
      loadProfile(data.session?.user?.id).finally(() => {
        if (mounted) setLoadingAuth(false)
      })
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      loadProfile(nextSession?.user?.id)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [loadProfile])

  const handleAuthSubmit = async (e) => {
    e.preventDefault()
    setAuthMsg(null)
    if (authMode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        setAuthMsg({ type: 'error', text: error.message })
      }
    } else {
      const { data, error } = await supabase.auth.signUp({ email, password })
      if (error) {
        setAuthMsg({ type: 'error', text: error.message })
      } else if (data.user && !data.session) {
        setAuthMsg({
          type: 'success',
          text: 'Account created! Please check your email to confirm, then log in.',
        })
      } else {
        setAuthMsg({ type: 'success', text: 'Account created and signed in!' })
      }
    }
  }

  const deletePlayer = async (id) => {
    await supabase.from('player_registrations').delete().eq('id', id)
    await loadAdminData()
  }

  const updateTeam = async (id, patch) => {
    await supabase.from('team_registrations').update(patch).eq('id', id)
    await loadAdminData()
    onTeamsUpdated?.()
  }

  const deleteTeam = async (id) => {
    await supabase.from('team_registrations').delete().eq('id', id)
    await loadAdminData()
    onTeamsUpdated?.()
  }

  const updateSponsor = async (id, status) => {
    await supabase.from('sponsorship_inquiries').update({ status }).eq('id', id)
    await loadAdminData()
  }

  const deleteSponsor = async (id) => {
    await supabase.from('sponsorship_inquiries').delete().eq('id', id)
    await loadAdminData()
  }

  const handleSaveSettings = async (e) => {
    e.preventDefault()
    setSavingSettings(true)
    const contactList = settingsForm.contact_numbers
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    const { error } = await supabase
      .from('tournament_settings')
      .update({
        organizer: settingsForm.organizer.trim(),
        title: settingsForm.title.trim(),
        max_teams: Number(settingsForm.max_teams) || 16,
        entry_fee: Number(settingsForm.entry_fee) || 3000,
        sponsorship_deadline: settingsForm.sponsorship_deadline.trim(),
        sponsorship_note: settingsForm.sponsorship_note.trim(),
        contact_numbers: contactList,
        footer_line_1: settingsForm.footer_line_1.trim(),
        footer_line_2: settingsForm.footer_line_2.trim(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', 1)

    setSavingSettings(false)
    if (!error) {
      onSettingsUpdated?.()
    }
  }

  if (loadingAuth) {
    return (
      <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-8 text-center text-sm text-slate-400">
        Loading admin panel...
      </div>
    )
  }

  if (!session) {
    return (
      <section className="mx-auto max-w-md rounded-3xl border border-blue-800/60 bg-slate-900/95 p-6 shadow-xl">
        <h2 className="text-xl font-extrabold text-white">Login / Register</h2>
        <p className="mt-1 text-xs text-slate-400">
          તમારા એકાઉન્ટમાં લોગિન કરો અથવા નવું એકાઉન્ટ બનાવો.
        </p>

        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => {
              setAuthMode('login')
              setAuthMsg(null)
            }}
            className={`flex-1 rounded-xl py-2 text-xs font-bold ${
              authMode === 'login' ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-300'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthMode('signup')
              setAuthMsg(null)
            }}
            className={`flex-1 rounded-xl py-2 text-xs font-bold ${
              authMode === 'signup' ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-300'
            }`}
          >
            Sign Up
          </button>
        </div>

        {authMsg && (
          <div
            className={`mt-4 rounded-xl border px-3 py-2 text-xs ${
              authMsg.type === 'error'
                ? 'border-red-500/40 bg-red-500/10 text-red-300'
                : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
            }`}
          >
            {authMsg.text}
          </div>
        )}

        <form onSubmit={handleAuthSubmit} className="mt-4 space-y-3">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
          />
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password (min 6 chars)"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
          />
          <button
            type="submit"
            className="w-full rounded-xl bg-amber-400 py-2.5 text-sm font-black text-slate-950 transition hover:bg-amber-300"
          >
            {authMode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>
      </section>
    )
  }

  if (profile?.role !== 'admin') {
    return (
      <section className="mx-auto max-w-lg rounded-3xl border border-amber-500/30 bg-slate-900/95 p-6 text-center shadow-xl">
        <p className="text-sm font-bold text-white">Signed in as {session.user.email}</p>
        <p className="mt-1 text-xs text-slate-400">
          Current role: <span className="font-bold text-amber-300">{profile?.role ?? 'user'}</span>
        </p>
        <p className="mt-3 text-xs text-slate-300">
          Admin access માટે આ એકાઉન્ટનો role <code className="rounded bg-slate-800 px-1.5 py-0.5">admin</code> હોવો જરૂરી છે.
        </p>
        <button
          type="button"
          onClick={() => supabase.auth.signOut()}
          className="mt-4 rounded-xl bg-slate-800 px-4 py-2 text-xs font-bold text-slate-200 hover:bg-slate-700"
        >
          Sign Out
        </button>
      </section>
    )
  }

  return (
    <>
      <section className="rounded-3xl border border-blue-800/60 bg-slate-900/95 p-6 shadow-xl print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-xl font-extrabold text-white">Admin Dashboard</h2>
            <p className="text-xs text-slate-400">{session.user.email}</p>
          </div>
          <div className="flex items-center gap-2">
            {players.length > 0 && (
              <button
                type="button"
                onClick={() => window.print()}
                className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-black text-slate-950 shadow transition hover:bg-emerald-400"
              >
                📄 બધા ફોર્મની PDF (ફોટો સાથે)
              </button>
            )}
            <button
              type="button"
              onClick={() => supabase.auth.signOut()}
              className="rounded-xl bg-slate-800 px-4 py-2 text-xs font-bold text-slate-200 hover:bg-slate-700"
            >
              Sign Out
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('players')}
            className={`rounded-xl px-4 py-2 text-xs font-bold ${
              tab === 'players' ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-300'
            }`}
          >
            ખેલાડી ફોર્મ ({players.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('teams')}
            className={`rounded-xl px-4 py-2 text-xs font-bold ${
              tab === 'teams' ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-300'
            }`}
          >
            Teams ({teams.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('sponsors')}
            className={`rounded-xl px-4 py-2 text-xs font-bold ${
              tab === 'sponsors' ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-300'
            }`}
          >
            Sponsorships ({sponsors.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('settings')}
            className={`rounded-xl px-4 py-2 text-xs font-bold ${
              tab === 'settings' ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-300'
            }`}
          >
            Poster Settings
          </button>
        </div>

        {tab === 'players' && (
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {players.length === 0 ? (
              <p className="text-sm text-slate-400 sm:col-span-2">
                હજુ સુધી કોઈ ખેલાડી ફોર્મ સબમિટ થયું નથી.
              </p>
            ) : (
              players.map((p, idx) => (
                <div
                  key={p.id}
                  className="flex items-center gap-3.5 rounded-2xl border border-slate-800 bg-slate-950 p-3.5"
                >
                  {p.photo_url ? (
                    <img
                      src={p.photo_url}
                      alt={p.name}
                      className="h-16 w-16 shrink-0 rounded-xl border border-slate-700 object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-xl">
                      🏐
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-extrabold text-white">
                      {idx + 1}. {p.name}
                    </p>
                    <p className="text-xs text-slate-300">ગામ: {p.village}</p>
                    <p className="text-xs text-slate-300">મોબાઇલ: {p.mobile}</p>
                    <span className="mt-1 inline-block rounded bg-amber-400/15 px-2 py-0.5 text-[11px] font-bold text-amber-300">
                      જગ્યા: {p.position}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => deletePlayer(p.id)}
                    className="shrink-0 rounded-lg bg-red-600/80 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-red-600"
                  >
                    Delete
                  </button>
                </div>
              ))
            )}
          </div>
        )}

      {tab === 'teams' && (
        <div className="mt-5 space-y-3">
          {teams.length === 0 ? (
            <p className="text-sm text-slate-400">No team registrations yet.</p>
          ) : (
            teams.map((t) => (
              <div
                key={t.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-950 p-4"
              >
                <div>
                  <p className="font-bold text-white">{t.team_name}</p>
                  <p className="text-xs text-slate-400">
                    કેપ્ટન: {t.captain_name} • 📞 {t.phone}
                    {t.village ? ` • ${t.village}` : ''} • {t.players_count} players
                  </p>
                  <div className="mt-1.5 flex gap-2 text-[11px] font-bold">
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-amber-300">
                      Status: {t.status}
                    </span>
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-sky-300">
                      Fee: {t.payment_status}
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {t.status !== 'approved' && (
                    <button
                      type="button"
                      onClick={() => updateTeam(t.id, { status: 'approved' })}
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
                    >
                      Approve
                    </button>
                  )}
                  {t.status !== 'rejected' && (
                    <button
                      type="button"
                      onClick={() => updateTeam(t.id, { status: 'rejected' })}
                      className="rounded-lg bg-slate-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-600"
                    >
                      Reject
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      updateTeam(t.id, {
                        payment_status: t.payment_status === 'paid' ? 'pending' : 'paid',
                      })
                    }
                    className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-500"
                  >
                    {t.payment_status === 'paid' ? 'Mark Unpaid' : 'Mark Paid'}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteTeam(t.id)}
                    className="rounded-lg bg-red-600/80 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-600"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'sponsors' && (
        <div className="mt-5 space-y-3">
          {sponsors.length === 0 ? (
            <p className="text-sm text-slate-400">No sponsorship inquiries yet.</p>
          ) : (
            sponsors.map((s) => (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-950 p-4"
              >
                <div>
                  <p className="font-bold text-white">
                    {s.sponsor_name} {s.organization ? `(${s.organization})` : ''}
                  </p>
                  <p className="text-xs text-slate-400">
                    📞 {s.phone} {s.amount ? `• ₹${Number(s.amount).toLocaleString('en-IN')}` : ''}
                  </p>
                  {s.message && <p className="mt-1 text-xs text-slate-300">{s.message}</p>}
                  <span className="mt-1.5 inline-block rounded bg-slate-800 px-2 py-0.5 text-[11px] font-bold text-amber-300">
                    {s.status}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => updateSponsor(s.id, 'contacted')}
                    className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    Contacted
                  </button>
                  <button
                    type="button"
                    onClick={() => updateSponsor(s.id, 'confirmed')}
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    Confirmed
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteSponsor(s.id)}
                    className="rounded-lg bg-red-600/80 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">Organizer</label>
            <input
              value={settingsForm.organizer}
              onChange={(e) => setSettingsForm({ ...settingsForm, organizer: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">Title</label>
            <input
              value={settingsForm.title}
              onChange={(e) => setSettingsForm({ ...settingsForm, title: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">Max Teams</label>
            <input
              type="number"
              value={settingsForm.max_teams}
              onChange={(e) => setSettingsForm({ ...settingsForm, max_teams: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">Entry Fee (₹)</label>
            <input
              type="number"
              value={settingsForm.entry_fee}
              onChange={(e) => setSettingsForm({ ...settingsForm, entry_fee: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">
              Sponsorship Deadline
            </label>
            <input
              value={settingsForm.sponsorship_deadline}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, sponsorship_deadline: e.target.value })
              }
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">
              Contact Numbers (comma separated)
            </label>
            <input
              value={settingsForm.contact_numbers}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, contact_numbers: e.target.value })
              }
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={savingSettings}
              className="rounded-xl bg-amber-400 px-6 py-2.5 text-sm font-black text-slate-950 hover:bg-amber-300"
            >
              {savingSettings ? 'Saving...' : 'Save Poster Settings'}
            </button>
          </div>
        </form>
      )}
      </section>

      {/* Printable PDF layout (all players with photos) */}
      <section className="hidden bg-white text-slate-900 print:block">
        <div className="mb-4 border-b-2 border-slate-800 pb-3 text-center">
          <p className="text-sm font-bold text-red-700">{settings.organizer}</p>
          <h1 className="text-xl font-black text-slate-900">{settings.title}</h1>
          <p className="mt-1 text-xs font-semibold text-slate-600">
            કુલ ખેલાડી ફોર્મ: {players.length}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {players.map((p, idx) => (
            <div
              key={p.id}
              className="flex items-center gap-3 rounded-lg border border-slate-300 p-2.5 break-inside-avoid"
            >
              {p.photo_url ? (
                <img
                  src={p.photo_url}
                  alt={p.name}
                  className="h-20 w-20 shrink-0 rounded-md border border-slate-300 object-cover"
                />
              ) : (
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-md border border-slate-300 bg-slate-100 text-xs text-slate-500">
                  No Photo
                </div>
              )}
              <div className="min-w-0 flex-1 text-xs leading-relaxed">
                <p className="text-sm font-black text-slate-900">
                  {idx + 1}. {p.name}
                </p>
                <p>
                  <span className="font-bold">ગામ:</span> {p.village}
                </p>
                <p>
                  <span className="font-bold">મોબાઇલ:</span> {p.mobile}
                </p>
                <p>
                  <span className="font-bold">જગ્યા:</span> {p.position}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
