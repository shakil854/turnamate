export function PosterHero({ settings }) {
  return (
    <header className="relative mx-auto max-w-3xl overflow-hidden rounded-2xl border border-blue-700/50 bg-gradient-to-b from-[#061848] via-[#0a2368] to-[#051034] shadow-xl">
      {/* Subtle floodlight glow */}
      <div className="pointer-events-none absolute -top-14 -left-14 h-36 w-36 rounded-full bg-cyan-300/20 blur-2xl" />
      <div className="pointer-events-none absolute -top-14 -right-14 h-36 w-36 rounded-full bg-cyan-300/20 blur-2xl" />

      <div className="relative z-10 px-3 py-4 sm:px-5 sm:py-5">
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
      </div>
    </header>
  )
}
