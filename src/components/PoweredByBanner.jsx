export function PoweredByBanner({ variant = 'compact' }) {
  if (variant === 'compact') {
    return (
      <div className="mx-auto my-4 max-w-3xl rounded-2xl border border-sky-500/30 bg-gradient-to-r from-[#07183d] via-[#0c275e] to-[#07183d] px-4 py-2.5 text-center shadow-lg">
        <div className="flex flex-col items-center justify-between gap-1.5 sm:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="rounded-md bg-sky-500/20 px-2 py-0.5 text-[10px] font-bold tracking-wider text-sky-300 uppercase">
              Powered by
            </span>
            <span className="text-sm font-black tracking-wide text-white">
              SYNCROBYTE <span className="text-sky-400">TECH</span>
            </span>
            <span className="hidden text-[11px] text-slate-400 sm:inline">
              • Ideas | Technology | Growth
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs font-semibold text-sky-200">
            <span>Shakil Parasara</span>
            <a
              href="tel:+919265377114"
              className="font-bold text-amber-300 transition hover:underline"
            >
              📞 +91 92653 77114
            </a>
            <a
              href="https://www.syncrobytetech.co.in"
              target="_blank"
              rel="noreferrer"
              className="text-sky-300 transition hover:underline"
            >
              www.syncrobytetech.co.in
            </a>
          </div>
        </div>
      </div>
    )
  }

  return (
    <footer className="mt-8 border-t border-blue-900/60 bg-[#040a1e] py-6 text-slate-300 print:hidden">
      <div className="mx-auto max-w-3xl px-4">
        <div className="rounded-2xl border border-sky-500/25 bg-gradient-to-br from-[#07183d] via-[#091f4d] to-[#05102b] p-5 shadow-xl">
          <div className="flex flex-col items-center justify-between gap-3 border-b border-sky-500/20 pb-4 text-center sm:flex-row sm:text-left">
            <div>
              <p className="text-[10px] font-bold tracking-widest text-sky-300 uppercase">
                Powered by
              </p>
              <h3 className="text-lg font-black tracking-wide text-white sm:text-xl">
                SYNCROBYTE <span className="text-sky-400">TECH</span>
              </h3>
              <p className="text-xs text-slate-400">
                Your Vision • Our Technology • Better Tomorrow
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-1.5 sm:justify-end">
              {['Web App', 'Android App', 'iOS App', 'Custom Software'].map((svc) => (
                <span
                  key={svc}
                  className="rounded-lg border border-sky-400/25 bg-sky-500/10 px-2.5 py-1 text-[11px] font-bold text-sky-200"
                >
                  {svc}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-4 grid gap-2 text-center text-xs sm:grid-cols-2 sm:text-left">
            <div className="space-y-1">
              <p className="font-extrabold text-white">Shakil Parasara</p>
              <p>
                <a
                  href="tel:+919265377114"
                  className="font-bold text-amber-300 transition hover:underline"
                >
                  📞 +91 92653 77114
                </a>
              </p>
              <p>
                <a
                  href="mailto:syncrobytetech@gmail.com"
                  className="text-sky-300 transition hover:underline"
                >
                  ✉️ syncrobytetech@gmail.com
                </a>
              </p>
            </div>

            <div className="space-y-1 sm:text-right">
              <p>
                <a
                  href="https://www.syncrobytetech.co.in"
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold text-sky-300 transition hover:underline"
                >
                  🌐 www.syncrobytetech.co.in
                </a>
              </p>
              <p className="text-[11px] leading-relaxed text-slate-400">
                📍 Galaxy Complex, Galaxy Bank niche, Jinpara Main Road, Wankaner 363621
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

