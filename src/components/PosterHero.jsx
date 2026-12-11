export function PosterHero({ settings }) {
  const contacts = Array.isArray(settings.contact_numbers)
    ? settings.contact_numbers
    : []

  return (
    <header className="relative mx-auto max-w-3xl overflow-hidden rounded-2xl border border-blue-700/50 bg-gradient-to-b from-[#061848] via-[#0a2368] to-[#051034] shadow-xl">
      {/* Subtle floodlight glow */}
      <div className="pointer-events-none absolute -top-14 -left-14 h-36 w-36 rounded-full bg-cyan-300/20 blur-2xl" />
      <div className="pointer-events-none absolute -top-14 -right-14 h-36 w-36 rounded-full bg-cyan-300/20 blur-2xl" />

      <div className="relative z-10 px-3 py-3.5 sm:px-5 sm:py-4">
        {/* Top Red Organizer Ribbon */}
        <div className="mx-auto max-w-md">
          <div className="rounded-lg border border-amber-400/70 bg-gradient-to-r from-red-800 via-red-600 to-red-800 px-3 py-1 text-center shadow">
            <p className="text-xs font-extrabold tracking-wide text-white sm:text-sm">
              {settings.organizer}
            </p>
          </div>
        </div>

        {/* Main Tournament Title */}
        <div className="mt-2.5 text-center">
          <p className="text-xs font-extrabold text-sky-200 sm:text-sm">
            રાત્રિ પ્રકાશ ઓકશન શુટીંગ
          </p>
          <h1 className="mt-0.5 bg-gradient-to-b from-yellow-200 via-amber-400 to-orange-500 bg-clip-text text-2xl font-black leading-tight text-transparent sm:text-3xl">
            વોલીબોલ ટુર્નામેન્ટ
          </h1>
        </div>

        {/* Compact Two Yellow Cards: 16 Teams & ₹3,000 Entry Fee */}
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:gap-3">
          <div className="rounded-xl border border-amber-300 bg-gradient-to-b from-yellow-300 via-yellow-400 to-amber-400 px-2.5 py-2 text-center text-slate-950 shadow">
            <p className="text-[11px] font-extrabold sm:text-xs">
              આ ટુર્નામેન્ટમાં કુલ
            </p>
            <p className="text-xl font-black text-red-700 sm:text-2xl">
              {settings.max_teams} ટીમો
            </p>
            <p className="text-[11px] font-extrabold sm:text-xs">
              ભાગ લઈ શકશે.
            </p>
          </div>

          <div className="rounded-xl border border-amber-300 bg-gradient-to-b from-yellow-300 via-yellow-400 to-amber-400 px-2.5 py-2 text-center text-slate-950 shadow">
            <p className="text-[11px] font-extrabold sm:text-xs">
              એન્ટ્રી ફી :
            </p>
            <p className="text-xl font-black text-red-700 sm:text-2xl">
              ₹{Number(settings.entry_fee).toLocaleString('en-IN')}
            </p>
            <p className="text-[11px] font-extrabold sm:text-xs">
              રાખેલ છે.
            </p>
          </div>
        </div>

        {/* Compact Sponsorship Deadline Banner */}
        <div className="mt-2.5 flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-center text-slate-900 shadow">
          <span className="text-base sm:text-lg" aria-hidden="true">
            📅
          </span>
          <p className="text-xs font-extrabold text-slate-800 sm:text-sm">
            સ્પોન્સરશિપ છેલ્લી તારીખ:{' '}
            <span className="font-black text-red-700">
              {settings.sponsorship_deadline}
            </span>
          </p>
        </div>

        {/* Contact Numbers */}
        <div className="mt-2.5 text-center">
          <p className="text-[11px] font-semibold text-sky-100 sm:text-xs">
            {settings.sponsorship_note}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-xl border border-amber-300 bg-gradient-to-r from-yellow-300 via-yellow-400 to-yellow-300 px-3 py-1.5 text-slate-950 shadow">
            <span className="rounded bg-red-600 px-2 py-0.5 text-[11px] font-extrabold text-white">
              📞 સંપર્ક
            </span>
            {contacts.map((num, idx) => (
              <div key={num} className="flex items-center gap-2.5">
                <a
                  href={`tel:${num}`}
                  className="text-xs font-black tracking-wide transition hover:text-red-700 sm:text-sm"
                >
                  {num}
                </a>
                {idx < contacts.length - 1 && (
                  <span className="hidden text-xs font-black text-red-700 sm:inline">
                    |
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Compact Footer Line */}
        <div className="mt-2.5 rounded-xl border border-amber-400/40 bg-gradient-to-r from-red-900/90 via-red-800/95 to-red-900/90 px-3 py-2 text-center shadow">
          <p className="text-[11px] font-bold text-white sm:text-xs">
            {settings.footer_line_1}{' '}
            <span className="font-black text-yellow-300">
              {settings.footer_line_2}
            </span>
          </p>
        </div>
      </div>
    </header>
  )
}
