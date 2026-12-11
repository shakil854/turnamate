import html2canvas from 'html2canvas-pro'
import { jsPDF } from 'jspdf'
import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import { SubmittedFormCard } from './SubmittedFormCard'

export function AdminPanel({ settings }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loadingAuth, setLoadingAuth] = useState(true)
  const [authMode, setAuthMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authMsg, setAuthMsg] = useState(null)

  const [players, setPlayers] = useState([])
  const [generatingPdf, setGeneratingPdf] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const pdfContainerRef = useRef(null)

  const loadAdminData = useCallback(async () => {
    const { data: playerRows } = await supabase
      .from('player_registrations')
      .select('*')
      .order('created_at', { ascending: true })
    setPlayers(playerRows ?? [])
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

  const handleDownloadPdf = async () => {
    if (!pdfContainerRef.current || players.length === 0) return
    setGeneratingPdf(true)
    try {
      const pageNodes = Array.from(pdfContainerRef.current.children)
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
      const pageWidth = pdf.internal.pageSize.getWidth()
      const pageHeight = pdf.internal.pageSize.getHeight()

      for (let i = 0; i < pageNodes.length; i += 1) {
        const canvas = await html2canvas(pageNodes[i], {
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff',
        })
        const imgData = canvas.toDataURL('image/jpeg', 0.92)
        if (i > 0) {
          pdf.addPage()
        }
        pdf.addImage(imgData, 'JPEG', 0, 0, pageWidth, pageHeight)
      }

      pdf.save('kheladi-forms.pdf')
    } finally {
      setGeneratingPdf(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    await supabase.from('player_registrations').delete().eq('id', deleteTarget.id)
    setDeleting(false)
    setDeleteTarget(null)
    await loadAdminData()
  }

  if (loadingAuth) {
    return (
      <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-8 text-center text-sm text-slate-400">
        Loading...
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
    return null
  }

  return (
    <>
      <section className="rounded-3xl border border-blue-800/60 bg-slate-900/95 p-4 shadow-xl sm:p-6 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-xl font-extrabold text-white">
              ખેલાડી ફોર્મ ({players.length})
            </h2>
            <p className="text-xs text-slate-400">{session.user.email}</p>
          </div>
          {players.length > 0 && (
            <button
              type="button"
              disabled={generatingPdf}
              onClick={handleDownloadPdf}
              className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-black text-slate-950 shadow transition hover:bg-emerald-400 disabled:opacity-60"
            >
              {generatingPdf
                ? 'PDF બની રહી છે...'
                : '📄 બધા ફોર્મની PDF ડાઉનલોડ કરો (ફોટો સાથે)'}
            </button>
          )}
        </div>

        <div className="mt-5 space-y-5">
          {players.length === 0 ? (
            <p className="text-sm text-slate-400">
              હજુ સુધી કોઈ ખેલાડી ફોર્મ સબમિટ થયું નથી.
            </p>
          ) : (
            players.map((p, idx) => (
              <SubmittedFormCard
                key={p.id}
                player={p}
                index={idx}
                organizer={settings.organizer}
                title={settings.title}
                onDelete={(player) => setDeleteTarget(player)}
              />
            ))
          )}
        </div>
      </section>

      {/* Off-screen A4 pages (6 players per page, 2-column card grid) for PDF generation */}
      <div
        ref={pdfContainerRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 -left-[9999px] space-y-4 bg-white"
      >
        {Array.from(
          { length: Math.ceil(players.length / 6) },
          (_, pageIdx) => {
            const pagePlayers = players.slice(pageIdx * 6, pageIdx * 6 + 6)
            return (
              <div
                key={`pdf-page-${pageIdx}`}
                className="flex h-[1122px] w-[794px] flex-col bg-[#f8fafc] px-7 py-6 text-slate-900"
              >
                <div className="mb-4 text-center">
                  <h1 className="text-xl font-black text-[#e05d44]">
                    {settings.organizer}
                  </h1>
                  <p className="mt-0.5 text-xs font-bold text-slate-700">
                    All Players
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {pagePlayers.map((p, i) => {
                    const num = pageIdx * 6 + i + 1
                    return (
                      <div
                        key={p.id}
                        className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs"
                      >
                        <div className="flex h-44 w-full items-center justify-center bg-slate-100">
                          {p.photo_url ? (
                            <img
                              src={p.photo_url}
                              alt={p.name}
                              crossOrigin="anonymous"
                              className="h-44 w-36 object-cover"
                            />
                          ) : (
                            <span className="text-xs font-bold text-slate-400">
                              No Photo
                            </span>
                          )}
                        </div>
                        <div className="space-y-0.5 px-3 py-2.5 text-center">
                          <p className="text-xs font-bold text-[#e05d44]">
                            No: {num}
                          </p>
                          <p className="truncate text-sm font-black text-slate-900">
                            {p.name}
                          </p>
                          <p className="text-xs font-bold text-slate-700">
                            {p.position}
                          </p>
                          <p className="text-[11px] font-medium text-slate-500">
                            Mobile:{' '}
                            <span className="font-bold text-slate-800">
                              {p.mobile}
                            </span>
                          </p>
                          <p className="text-[11px] font-medium text-slate-500">
                            Village:{' '}
                            <span className="font-bold text-slate-800">
                              {p.village}
                            </span>
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          },
        )}
      </div>
      {/* Delete Confirmation Popup Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl border border-red-500/40 bg-slate-900 p-5 text-center shadow-2xl">
            <h3 className="text-base font-black text-white">
              ફોર્મ ડિલીટ કરવું છે?
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              શું તમે ખરેખર{' '}
              <span className="font-extrabold text-amber-300">
                {deleteTarget.name}
              </span>{' '}
              ({deleteTarget.mobile}) નું ફોર્મ ડિલીટ કરવા માંગો છો?
            </p>
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="flex-1 rounded-xl border border-slate-700 bg-slate-800 py-2 text-xs font-bold text-slate-200 transition hover:bg-slate-700 disabled:opacity-50"
              >
                રદ કરો
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="flex-1 rounded-xl bg-red-600 py-2 text-xs font-black text-white transition hover:bg-red-500 disabled:opacity-50"
              >
                {deleting ? 'ડિલીટ થઈ રહ્યું છે...' : 'હા, ડિલીટ કરો'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
