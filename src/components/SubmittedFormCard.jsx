const ALL_POSITIONS = [
  'નેટી',
  'સેન્ટર',
  'રાઇટ પોઇન્ટ',
  'લેફ્ટ પોઇન્ટ',
  'રાઇટ કવર',
  'લેફ્ટ કવર',
  'ઓલ રાઉન્ડર',
]

export function SubmittedFormCard({
  player,
  index,
  organizer,
  title,
  entryFee = 3000,
  contacts = [],
  fullPage = false,
  onDelete,
  onRestore,
}) {
  const formNumber = String(index + 1).padStart(2, '0')
  const contactList = Array.isArray(contacts) ? contacts : []

  if (fullPage) {
    return (
      <div className="flex h-[1122px] w-[794px] flex-col justify-between bg-white p-8 text-black">
        <div className="flex flex-1 flex-col justify-between border-2 border-black p-6">
          <div>
            {/* Classic Black & White Official Header */}
            <div className="border-b-2 border-black pb-4 text-center">
              <p className="text-sm font-extrabold tracking-wide text-black uppercase">
                {organizer}
              </p>
              <h1 className="mt-1.5 text-2xl font-black text-black">
                {title}
              </h1>
              <p className="mt-1 text-xs font-bold text-neutral-700">
                એન્ટ્રી ફી : ₹{Number(entryFee).toLocaleString('en-IN')}
              </p>
            </div>

            {/* Form Title & Number */}
            <div className="mt-4 flex items-center justify-between border-b border-black pb-3">
              <h2 className="text-lg font-black tracking-wide text-black">
                ખેલાડી રજીસ્ટ્રેશન ફોર્મ
              </h2>
              <span className="border-2 border-black px-3.5 py-1 text-sm font-black text-black">
                ફોર્મ નં. {formNumber}
              </span>
            </div>

            {/* Player Details Table + Passport Photo */}
            <div className="mt-7 flex items-start justify-between gap-8">
              <div className="flex-1 space-y-5 text-base">
                <div className="border-b border-black pb-2">
                  <p className="text-xs font-bold text-neutral-600">
                    ખેલાડીનું નામ
                  </p>
                  <p className="mt-1 text-xl font-black text-black">
                    {player.name}
                  </p>
                </div>

                <div className="border-b border-black pb-2">
                  <p className="text-xs font-bold text-neutral-600">
                    ગામ / શહેર
                  </p>
                  <p className="mt-1 text-xl font-bold text-black">
                    {player.village}
                  </p>
                </div>

                <div className="border-b border-black pb-2">
                  <p className="text-xs font-bold text-neutral-600">
                    મોબાઇલ નંબર
                  </p>
                  <p className="mt-1 text-xl font-bold text-black">
                    {player.mobile}
                  </p>
                </div>
              </div>

              {/* Passport Photo Box */}
              <div className="shrink-0 text-center">
                {player.photo_url ? (
                  <img
                    src={player.photo_url}
                    alt={player.name}
                    crossOrigin="anonymous"
                    className="h-52 w-44 border-2 border-black object-cover"
                  />
                ) : (
                  <div className="flex h-52 w-44 items-center justify-center border-2 border-dashed border-black bg-neutral-50 text-sm font-bold text-neutral-600">
                    ફોટો નથી
                  </div>
                )}
                <p className="mt-1.5 text-xs font-bold text-black">
                  ખેલાડીનો ફોટો
                </p>
              </div>
            </div>

            {/* Position Selection Box */}
            <div className="mt-8 border border-black p-4">
              <p className="text-sm font-black text-black">
                રમવાની જગ્યા :
              </p>
              <div className="mt-3 grid grid-cols-3 gap-3">
                {ALL_POSITIONS.map((pos) => {
                  const selected = player.position === pos
                  return (
                    <div
                      key={pos}
                      className={`flex items-center gap-2 border px-3 py-2.5 text-sm ${
                        selected
                          ? 'border-2 border-black bg-neutral-200 font-black text-black'
                          : 'border-neutral-400 bg-white font-semibold text-neutral-700'
                      }`}
                    >
                      <span className="text-base">{selected ? '☑' : '☐'}</span>
                      <span>{pos}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Bottom Signature & Contact Strip */}
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-12 pt-12 text-center text-sm font-bold text-black">
              <div className="border-t border-black pt-2">
                ખેલાડીની સહી
              </div>
              <div className="border-t border-black pt-2">
                આયોજકની સહી
              </div>
            </div>

            {contactList.length > 0 && (
              <div className="border-t-2 border-black pt-2.5 text-center text-xs font-bold text-black">
                સંપર્ક નંબર : {contactList.join('  |  ')}
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border-2 border-slate-300 bg-white text-slate-900 shadow-md">
      {/* Form Top Header */}
      <div className="flex items-center justify-between border-b-2 border-red-700 bg-gradient-to-r from-[#061848] via-[#0a2368] to-[#061848] px-4 py-2.5 text-white">
        <div className="min-w-0">
          <p className="truncate text-[11px] font-bold text-amber-300">
            {organizer}
          </p>
          <p className="truncate text-sm font-black tracking-wide">
            {title}
          </p>
        </div>
        <span className="ml-2 shrink-0 rounded-md bg-amber-400 px-2.5 py-1 text-xs font-black text-slate-950">
          ફોર્મ નં. {formNumber}
        </span>
      </div>

      {/* Form Body */}
      <div className="flex flex-col-reverse gap-4 p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5">
        <div className="flex-1 space-y-2.5 text-sm">
          <div className="flex items-baseline gap-2 border-b border-dashed border-slate-300 pb-1.5">
            <span className="w-24 shrink-0 font-extrabold text-slate-600">
              નામ :
            </span>
            <span className="font-black text-slate-950">{player.name}</span>
          </div>

          <div className="flex items-baseline gap-2 border-b border-dashed border-slate-300 pb-1.5">
            <span className="w-24 shrink-0 font-extrabold text-slate-600">
              ગામ :
            </span>
            <span className="font-bold text-slate-900">{player.village}</span>
          </div>

          <div className="flex items-baseline gap-2 border-b border-dashed border-slate-300 pb-1.5">
            <span className="w-24 shrink-0 font-extrabold text-slate-600">
              મોબાઇલ :
            </span>
            <span className="font-bold text-slate-900">{player.mobile}</span>
          </div>

          <div className="pt-1">
            <span className="mb-1.5 block font-extrabold text-slate-600">
              જગ્યા :
            </span>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {ALL_POSITIONS.map((pos) => {
                const selected = player.position === pos
                return (
                  <span
                    key={pos}
                    className={`rounded-lg border px-2 py-1 text-xs font-extrabold ${
                      selected
                        ? 'border-red-700 bg-amber-300 text-red-900'
                        : 'border-slate-200 bg-slate-50 text-slate-400'
                    }`}
                  >
                    {selected ? '☑' : '☐'} {pos}
                  </span>
                )
              })}
            </div>
          </div>
        </div>

        {/* Passport-style Photo Box */}
        <div className="shrink-0 self-center sm:self-start">
          {player.photo_url ? (
            <img
              src={player.photo_url}
              alt={player.name}
              crossOrigin="anonymous"
              className="h-32 w-28 rounded-xl border-2 border-slate-400 object-cover shadow-sm"
            />
          ) : (
            <div className="flex h-32 w-28 items-center justify-center rounded-xl border-2 border-dashed border-slate-400 bg-slate-100 text-xs font-bold text-slate-500">
              ફોટો નથી
            </div>
          )}
        </div>
      </div>

      {/* Soft Delete Audit Info (when deleted) */}
      {player.deleted_at && (
        <div className="border-t border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-900">
          <p>
            <span className="font-extrabold">ડિલીટ કરનાર:</span>{' '}
            {player.deleted_by_email || 'Admin'}
          </p>
          <p className="mt-0.5">
            <span className="font-extrabold">કારણ / નોંધ:</span>{' '}
            {player.delete_reason || '-'}
          </p>
          {onRestore && (
            <button
              type="button"
              onClick={() => onRestore(player)}
              className="mt-2 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow transition hover:bg-emerald-700"
            >
              Restore Form
            </button>
          )}
        </div>
      )}

      {/* Delete Button at the very bottom of the form */}
      {onDelete && !player.deleted_at && (
        <div className="border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-right print:hidden">
          <button
            type="button"
            onClick={() => onDelete(player)}
            className="w-full rounded-xl bg-red-600 px-4 py-2 text-xs font-extrabold text-white shadow transition hover:bg-red-700 sm:w-auto"
          >
            🗑️ Delete Form
          </button>
        </div>
      )}
    </div>
  )
}
