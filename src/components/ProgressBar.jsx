export default function ProgressBar({ current, total }) {
  const labels = ['Anchoring', 'Loss Aversion', 'Default Effect']

  return (
    <div className="fixed top-0 left-0 right-0 z-50 px-6 pt-4 pb-3"
      style={{ background: 'linear-gradient(to bottom, rgba(13,27,42,0.98), transparent)' }}
    >
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-2">
          <span className="font-mono text-xs text-cream-muted tracking-widest uppercase">
            Nudge Lab
          </span>
          <span className="font-mono text-xs text-cream-muted">
            {current} / {total}
          </span>
        </div>
        <div className="flex gap-1.5">
          {Array.from({ length: total }).map((_, i) => (
            <div key={i} className="flex-1 flex flex-col gap-1">
              <div className="h-0.5 rounded-full overflow-hidden bg-navy-mid">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: i < current ? '100%' : '0%',
                    background: i < current - 1
                      ? 'rgba(201,168,76,0.5)'
                      : i === current - 1
                      ? '#3eb8b5'
                      : 'transparent',
                  }}
                />
              </div>
              <span
                className="text-xs font-body hidden sm:block"
                style={{
                  color: i === current - 1 ? '#3eb8b5' : 'rgba(200,192,180,0.5)',
                  fontSize: '10px',
                }}
              >
                {labels[i]}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
