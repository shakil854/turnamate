export function SubmittedFormCard({
  player,
  index,
  organizer,
  title,
}) {
  const formNumber = String(index + 1).padStart(2, '0')

  return (
    <div className="overflow-hidden rounded-2xl border-2 border-slate-300 bg-white text-slate-900 shadow-md break-inside-avoid">
      {/* Form Top Header */}
      <div className="flex items-center justify-between border-b-2 border-red-700 bg-gradient-to-r from-[#061848] via-[#0a2368] to-[#061848] px-4 py-2 text-white">
        <div className="min-w-0">
          <p className="truncate text-[10px] font-bold text-amber-300">
            {organizer}
          </p>
          <p className="truncate text-xs font-black tracking-wide">
            {title}
          </p>
        </div>
        <span className="ml-2 shrink-0 rounded-md bg-amber-400 px-2 py-0.5 text-[11px] font-black text-slate-950">
          ફોર્મ નં. {formNumber}
        </span>
      </div>

      {/* Form Body: Fields + Photo Box */}
      <div className="flex flex-col-reverse gap-4 p-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex-1 space-y-2 text-xs sm:text-sm">
          <div className="flex items-baseline gap-2 border-b border-dashed border-slate-300 pb-1">
            <span className="w-20 shrink-0 font-extrabold text-slate-600">
              નામ :
            </span>
            <span className="font-black text-slate-950">{player.name}</span>
          </div>

          <div className="flex items-baseline gap-2 border-b border-dashed border-slate-300 pb-1">
            <span className="w-20 shrink-0 font-extrabold text-slate-600">
              ગામ :
            </span>
            <span className="font-bold text-slate-900">{player.village}</span>
          </div>

          <div className="flex items-baseline gap-2 border-b border-dashed border-slate-300 pb-1">
            <span className="w-20 shrink-0 font-extrabold text-slate-600">
              મોબાઇલ :
            </span>
            <span className="font-bold text-slate-900">{player.mobile}</span>
          </div>

          <div className="flex items-center gap-2 pt-0.5">
            <span className="w-20 shrink-0 font-extrabold text-slate-600">
              જગ્યા :
            </span>
            <span className="inline-block rounded-md border border-red-700/30 bg-amber-100 px-2.5 py-0.5 text-xs font-black text-red-800">
              {player.position}
            </span>
          </div>
        </div>

        {/* Passport-style Photo Box */}
        <div className="flex shrink-0 flex-col items-center gap-2">
          {player.photo_url ? (
            <img
              src={player.photo_url}
              alt={player.name}
              className="h-28 w-24 rounded-lg border-2 border-slate-400 object-cover shadow-sm"
            />
          ) : (
            <div className="flex h-28 w-24 items-center justify-center rounded-lg border-2 border-dashed border-slate-400 bg-slate-100 text-[11px] font-bold text-slate-500">
              ફોટો નથી
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

