import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import { SubmittedFormCard } from './SubmittedFormCard'

const POSITIONS = [
  'નેટી',
  'સેન્ટર',
  'રાઇટ પોઇન્ટ',
  'લેફ્ટ પોઇન્ટ',
  'રાઇટ કવર',
  'લેફ્ટ કવર',
]

export function PlayerForm({ userId, organizer, title, onRequireAuth }) {
  const [name, setName] = useState('')
  const [village, setVillage] = useState('')
  const [mobile, setMobile] = useState('')
  const [position, setPosition] = useState('')
  const [photoFile, setPhotoFile] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const [myForms, setMyForms] = useState([])
  const fileInputRef = useRef(null)

  const loadMyForms = useCallback(async () => {
    if (!userId) {
      setMyForms([])
      return
    }
    const { data } = await supabase
      .from('player_registrations')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    setMyForms(data ?? [])
  }, [userId])

  useEffect(() => {
    let cancelled = false
    if (!userId) return undefined
    supabase
      .from('player_registrations')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (!cancelled) setMyForms(data ?? [])
      })
    return () => {
      cancelled = true
    }
  }, [userId])

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setFeedback({ type: 'error', text: 'કૃપા કરીને માત્ર ફોટો (image) ફાઇલ પસંદ કરો.' })
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setFeedback({ type: 'error', text: 'ફોટો સાઇઝ 5 MB થી ઓછી હોવી જોઈએ.' })
      return
    }
    setFeedback(null)
    setPhotoFile(file)
    setPhotoPreview(URL.createObjectURL(file))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFeedback(null)

    if (!userId) {
      setFeedback({
        type: 'error',
        text: 'ફોર્મ સબમિટ કરવા માટે પહેલા Login અથવા Register કરો.',
      })
      onRequireAuth?.()
      return
    }

    if (!position) {
      setFeedback({ type: 'error', text: 'કૃપા કરીને તમારી જગ્યા પસંદ કરો.' })
      return
    }
    if (!photoFile) {
      setFeedback({ type: 'error', text: 'કૃપા કરીને તમારો ફોટો અપલોડ કરો.' })
      return
    }

    setSubmitting(true)

    const ext = photoFile.name.split('.').pop()?.toLowerCase() || 'jpg'
    const filePath = `players/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from('player-photos')
      .upload(filePath, photoFile, {
        cacheControl: '3600',
        upsert: false,
      })

    if (uploadError) {
      setSubmitting(false)
      setFeedback({ type: 'error', text: `ફોટો અપલોડમાં ભૂલ: ${uploadError.message}` })
      return
    }

    const { data: publicUrlData } = supabase.storage
      .from('player-photos')
      .getPublicUrl(filePath)

    const { error: insertError } = await supabase.from('player_registrations').insert([
      {
        name: name.trim(),
        village: village.trim(),
        mobile: mobile.trim(),
        position,
        photo_url: publicUrlData.publicUrl,
        user_id: userId ?? null,
      },
    ])

    setSubmitting(false)

    if (insertError) {
      setFeedback({ type: 'error', text: insertError.message })
      return
    }

    setName('')
    setVillage('')
    setMobile('')
    setPosition('')
    setPhotoFile(null)
    setPhotoPreview(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
    setFeedback({
      type: 'success',
      text: 'તમારું ફોર્મ સફળતાપૂર્વક સબમિટ થઈ ગયું છે!',
    })
    loadMyForms()
  }

  return (
    <section className="mx-auto mt-5 max-w-3xl rounded-2xl border border-blue-800/60 bg-slate-900/95 p-4 shadow-xl sm:p-6">
      <div className="border-b border-slate-800 pb-3 text-center">
        <h2 className="text-lg font-extrabold text-amber-300 sm:text-xl">
          ખેલાડી રજીસ્ટ્રેશન ફોર્મ
        </h2>
        <p className="mt-0.5 text-xs text-slate-400">
          ટુર્નામેન્ટમાં ભાગ લેવા માટે નીચેની વિગત ભરો
        </p>
      </div>

      {feedback && (
        <div
          className={`mt-4 rounded-xl border px-3.5 py-2.5 text-xs font-bold sm:text-sm ${
            feedback.type === 'success'
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
              : 'border-red-500/40 bg-red-500/10 text-red-300'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {!userId ? (
        <div className="mt-5 rounded-2xl border border-amber-400/30 bg-slate-950/90 p-5 text-center">
          <p className="text-sm font-extrabold text-white sm:text-base">
            ફોર્મ ભરવા અને સબમિટ કરવા માટે પહેલા Login / Register કરો
          </p>
          <p className="mt-1 text-xs text-slate-400">
            લોગિન કર્યા પછી તમે તમારું ફોર્મ ભરી શકશો અને તમારું ભરેલું ફોર્મ જોઈ શકશો.
          </p>
          <button
            type="button"
            onClick={onRequireAuth}
            className="mt-4 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 px-6 py-2.5 text-sm font-black text-slate-950 shadow-lg transition hover:brightness-105"
          >
            Login / Register કરો
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div className="grid gap-3.5 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-200 sm:text-sm">
              નામ *
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="તમારું પૂરું નામ"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-200 sm:text-sm">
              ગામ *
            </label>
            <input
              required
              value={village}
              onChange={(e) => setVillage(e.target.value)}
              placeholder="ગામનું નામ"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-slate-200 sm:text-sm">
            મોબાઇલ *
          </label>
          <input
            required
            type="tel"
            inputMode="numeric"
            pattern="[0-9]{10}"
            maxLength={10}
            value={mobile}
            onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
            placeholder="10 અંકનો મોબાઇલ નંબર"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold text-slate-200 sm:text-sm">
            જગ્યા *
          </label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {POSITIONS.map((pos) => (
              <button
                key={pos}
                type="button"
                onClick={() => setPosition(pos)}
                className={`rounded-xl border px-3 py-2 text-xs font-extrabold transition sm:text-sm ${
                  position === pos
                    ? 'border-amber-300 bg-amber-400 text-slate-950 shadow'
                    : 'border-slate-700 bg-slate-950 text-slate-200 hover:border-slate-500'
                }`}
              >
                {pos}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold text-slate-200 sm:text-sm">
            ફોટો *
          </label>
          <div className="flex flex-wrap items-center gap-4">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="block w-full flex-1 cursor-pointer rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-amber-400 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-slate-950 hover:file:bg-amber-300"
            />
            {photoPreview && (
              <img
                src={photoPreview}
                alt="Preview"
                className="h-16 w-16 rounded-xl border-2 border-amber-400 object-cover shadow"
              />
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 px-5 py-3 text-sm font-black text-slate-950 shadow-lg transition hover:brightness-105 disabled:opacity-50"
        >
          {submitting ? 'સબમિટ થઈ રહ્યું છે...' : 'ફોર્મ સબમિટ કરો'}
        </button>
      </form>
      )}

      {userId && myForms.length > 0 && (
        <div className="mt-6 border-t border-slate-800 pt-5">
          <h3 className="text-sm font-extrabold text-sky-200 sm:text-base">
            તમારા ભરેલા ફોર્મ ({myForms.length})
          </h3>
          <div className="mt-3 space-y-4">
            {myForms.map((item, idx) => (
              <SubmittedFormCard
                key={item.id}
                player={item}
                index={idx}
                organizer={organizer}
                title={title}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  )
}

