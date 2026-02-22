export default function IntroScreen({ onStart }) {
  const nudges = [
    { icon: '⚓', label: 'Anchoring' },
    { icon: '⚖️', label: 'Loss Aversion' },
    { icon: '✓', label: 'Default Effect' },
  ]

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 py-20 relative">
      {/* Decorative orb */}
      <div
        className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse, rgba(62,184,181,0.08) 0%, transparent 70%)',
          filter: 'blur(40px)',
        }}
      />

      <div className="relative z-10 max-w-2xl w-full text-center">
        {/* Label */}
        <div className="inline-flex items-center gap-2 mb-8 animate-fade-in">
          <div className="w-8 h-px bg-gold opacity-60" />
          <span className="font-mono text-xs tracking-[0.3em] text-gold uppercase opacity-80">
            Behavioral Economics Lab
          </span>
          <div className="w-8 h-px bg-gold opacity-60" />
        </div>

        {/* Title */}
        <h1
          className="font-display text-cream mb-6 leading-none animate-fade-up"
          style={{ fontSize: 'clamp(3.5rem, 10vw, 7rem)', fontWeight: 300, animationDelay: '100ms', opacity: 0, animationFillMode: 'forwards' }}
        >
          Nudge
          <span className="italic text-teal"> Lab</span>
        </h1>

        {/* Subtitle */}
        <p
          className="font-body text-cream-muted text-lg leading-relaxed mb-12 animate-fade-up"
          style={{ animationDelay: '250ms', opacity: 0, animationFillMode: 'forwards' }}
        >
          Your mind makes decisions before you do. In three short experiments,{' '}
          <span className="text-cream">discover the invisible forces</span>{' '}
          shaping your choices — and everyone else's.
        </p>

        {/* Experiment chips */}
        <div
          className="flex flex-wrap justify-center gap-3 mb-14 animate-fade-up"
          style={{ animationDelay: '400ms', opacity: 0, animationFillMode: 'forwards' }}
        >
          {nudges.map((n, i) => (
            <div
              key={n.label}
              className="flex items-center gap-2 px-4 py-2 rounded-full border"
              style={{
                borderColor: 'rgba(201,168,76,0.25)',
                background: 'rgba(201,168,76,0.06)',
              }}
            >
              <span className="text-sm">{n.icon}</span>
              <span className="font-body text-sm text-cream-muted">{n.label}</span>
            </div>
          ))}
        </div>

        {/* CTA Button */}
        <div
          className="animate-fade-up"
          style={{ animationDelay: '550ms', opacity: 0, animationFillMode: 'forwards' }}
        >
          <button
            onClick={onStart}
            className="group relative px-10 py-4 rounded-full font-body font-medium text-navy transition-all duration-300 hover:scale-105 active:scale-95"
            style={{
              background: 'linear-gradient(135deg, #c9a84c, #e4c46a)',
              boxShadow: '0 0 0 0 rgba(201,168,76,0.4)',
              animation: 'pulseGold 2s ease-in-out 1.5s infinite',
            }}
          >
            Begin Experiments
            <span className="ml-2 inline-block transition-transform duration-200 group-hover:translate-x-1">→</span>
          </button>
          <p className="mt-4 font-body text-xs text-cream-muted opacity-60">
            No signup. No data sent anywhere. ~5 minutes.
          </p>
        </div>

        {/* Bottom decorative line */}
        <div
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-fade-in"
          style={{ animationDelay: '1s', opacity: 0, animationFillMode: 'forwards' }}
        >
          <span className="font-mono text-xs text-cream-muted opacity-40 tracking-widest">SCROLL</span>
          <div className="w-px h-8 bg-cream-muted opacity-20" />
        </div>
      </div>

      {/* Corner citation */}
      <div
        className="fixed bottom-6 right-6 text-right animate-fade-in"
        style={{ animationDelay: '1.2s', opacity: 0, animationFillMode: 'forwards' }}
      >
        <p className="font-mono text-xs text-cream-muted opacity-30">
          Based on research by<br />
          Kahneman, Tversky & Thaler
        </p>
      </div>
    </div>
  )
}
