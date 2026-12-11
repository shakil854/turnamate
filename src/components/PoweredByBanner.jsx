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
    <footer className="mt-5 border-t border-blue-900/60 bg-[#040a1e] py-3.5 text-slate-300 print:hidden">
      <div className="mx-auto max-w-3xl px-3">
        <div className="rounded-xl border border-sky-500/25 bg-gradient-to-br from-[#07183d] via-[#091f4d] to-[#05102b] px-3.5 py-3 shadow-lg">
          <div className="flex flex-col items-center justify-between gap-2 border-b border-sky-500/20 pb-2.5 text-center sm:flex-row sm:text-left">
            <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 sm:justify-start">
              <span className="text-[9px] font-bold tracking-widest text-sky-300 uppercase">
                Powered by
              </span>
              <span className="text-sm font-black tracking-wide text-white">
                SYNCROBYTE <span className="text-sky-400">TECH</span>
              </span>
              <span className="text-[10px] text-slate-400">
                • Your Vision, Our Technology
              </span>
            </div>

            <div className="flex flex-wrap justify-center gap-1">
              {['Web App', 'Android App', 'iOS App', 'Custom Software'].map((svc) => (
                <span
                  key={svc}
                  className="rounded border border-sky-400/25 bg-sky-500/10 px-1.5 py-0.5 text-[10px] font-bold text-sky-200"
                >
                  {svc}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] sm:justify-between">
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
              <span className="font-extrabold text-white">Shakil Parasara</span>
              <a
                href="tel:+919265377114"
                className="font-bold text-amber-300 transition hover:underline"
              >
                📞 +91 92653 77114
              </a>
              <a
                href="mailto:syncrobytetech@gmail.com"
                className="text-sky-300 transition hover:underline"
              >
                ✉️ syncrobytetech@gmail.com
              </a>
              <a
                href="https://www.syncrobytetech.co.in"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-sky-300 transition hover:underline"
              >
                🌐 www.syncrobytetech.co.in
              </a>
            </div>
            <p className="text-center text-[10px] text-slate-400">
              📍 Galaxy Complex, Galaxy Bank niche, Jinpara Main Road, Wankaner 363621
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}

