function BiasCard({ icon, title, condition, result, description }) {
  return (
    <div
      className="rounded-2xl p-6 md:p-8"
      style={{
        background: 'rgba(22,40,64,0.7)',
        border: '1px solid rgba(62,184,181,0.12)',
        backdropFilter: 'blur(12px)',
      }}
    >
      <div className="flex items-start gap-4">
        <div
          className="flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center text-xl"
          style={{ background: 'rgba(201,168,76,0.12)', border: '1px solid rgba(201,168,76,0.25)' }}
        >
          {icon}
        </div>
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <h3 className="font-display text-cream text-lg" style={{ fontWeight: 400 }}>{title}</h3>
            <span
              className="px-2 py-0.5 rounded font-mono text-xs"
              style={{
                background: result.detected ? 'rgba(201,168,76,0.15)' : 'rgba(62,184,181,0.15)',
                color: result.detected ? '#e4c46a' : '#6fd4d1',
                border: `1px solid ${result.detected ? 'rgba(201,168,76,0.3)' : 'rgba(62,184,181,0.3)'}`,
              }}
            >
              {result.detected ? 'Detected' : 'Resisted'}
            </span>
          </div>
          <p className="font-mono text-xs mb-2" style={{ color: 'rgba(200,192,180,0.6)' }}>{condition}</p>
          <p className="font-body text-cream-muted text-sm leading-relaxed">{description}</p>
        </div>
      </div>
    </div>
  )
}

function ScoreRing({ score, total }) {
  const pct = Math.round((score / total) * 100)
  const circumference = 2 * Math.PI * 40
  const offset = circumference * (1 - score / total)

  const label = score === 0
    ? 'Highly Resistant'
    : score === 1
    ? 'Mostly Rational'
    : score === 2
    ? 'Typically Human'
    : 'Highly Susceptible'

  const sublabel = score === 0
    ? 'You bucked all three nudges — rare and impressive.'
    : score === 1
    ? 'One bias caught you. You\'re more rational than most.'
    : score === 2
    ? 'Two nudges worked on you — right in line with research predictions.'
    : 'All three nudges influenced your choices — you\'re in good company.'

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-32 h-32 mb-4">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(62,184,181,0.1)" strokeWidth="8" />
          <circle
            cx="50" cy="50" r="40"
            fill="none"
            stroke="url(#ringGrad)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 1s ease-out' }}
          />
          <defs>
            <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#c9a84c" />
              <stop offset="100%" stopColor="#3eb8b5" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-3xl font-medium text-cream">{score}</span>
          <span className="font-mono text-xs" style={{ color: 'rgba(200,192,180,0.6)' }}>of {total}</span>
        </div>
      </div>
      <p className="font-display text-cream text-xl mb-1 text-center" style={{ fontWeight: 400 }}>{label}</p>
      <p className="font-body text-cream-muted text-sm text-center max-w-xs">{sublabel}</p>
    </div>
  )
}

export default function SummaryScreen({ responses, onRestart }) {
  const { anchoring, loss, default: def } = responses

  // Determine which biases were "detected"
  const anchoringDetected = anchoring ? Math.abs(anchoring.deviation) > 10 : false
  const lossDetected = loss ? loss.showedLossAversion : false
  const defaultDetected = def
    ? (def.condition === 'optOut' && def.userOpted) || (def.condition === 'optIn' && !def.userOpted)
    : false

  const biasScore = [anchoringDetected, lossDetected, defaultDetected].filter(Boolean).length

  const biases = [
    {
      icon: '⚓',
      title: 'Anchoring Bias',
      condition: anchoring
        ? `${anchoring.anchor === 'high' ? 'High' : 'Low'} anchor — your guess was ${Math.abs(anchoring.deviation)}% ${anchoring.deviation > 0 ? 'above' : 'below'} reality`
        : 'Not recorded',
      result: { detected: anchoringDetected },
      description: anchoringDetected
        ? `The ${anchoring?.anchor || ''} anchor pulled your estimate away from the real answer of $48,763. This is normal — anchoring affects even experts.`
        : `You guessed close to the real answer despite the anchor. This suggests you have strong calibration or were aware of the effect.`,
    },
    {
      icon: '⚖️',
      title: 'Loss Aversion',
      condition: loss
        ? `Saw the ${loss.frame} frame — chose Program ${loss.choice}`
        : 'Not recorded',
      result: { detected: lossDetected },
      description: lossDetected
        ? `You showed the classic loss aversion pattern — choosing the certain option in the ${loss?.frame} frame, matching the majority of participants in Kahneman's original study.`
        : `You chose the risky option, which is less typical. Either you're more risk-tolerant than average, or the framing didn't influence you as expected.`,
    },
    {
      icon: '✓',
      title: 'Default Effect',
      condition: def
        ? `Saw ${def.condition === 'optIn' ? 'opt-in (unchecked)' : 'opt-out (checked)'} condition`
        : 'Not recorded',
      result: { detected: defaultDetected },
      description: defaultDetected
        ? `You followed the default — the most common behavior. Whether checked or unchecked, most people stay with whatever the form presents as the starting state.`
        : `You actively changed from the default, which fewer than 30% of people do. Active choice overriding defaults requires deliberate System 2 thinking.`,
    },
  ]

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-20">
      <div className="w-full max-w-2xl">

        {/* Header */}
        <div className="text-center mb-12 animate-fade-up" style={{ opacity: 0, animationFillMode: 'forwards' }}>
          <div className="inline-flex items-center gap-2 mb-6">
            <div className="w-8 h-px bg-gold opacity-60" />
            <span className="font-mono text-xs tracking-[0.3em] text-gold uppercase opacity-80">
              Your Results
            </span>
            <div className="w-8 h-px bg-gold opacity-60" />
          </div>
          <h2 className="font-display text-cream mb-4 leading-tight"
            style={{ fontSize: 'clamp(2.5rem, 7vw, 4.5rem)', fontWeight: 300 }}>
            Bias Profile
          </h2>
          <p className="font-body text-cream-muted text-base max-w-md mx-auto">
            Here's how the three nudges worked on you — and what that reveals about your decision-making.
          </p>
        </div>

        {/* Score ring */}
        <div
          className="rounded-2xl p-8 mb-8 text-center animate-fade-up"
          style={{
            background: 'rgba(22,40,64,0.7)',
            border: '1px solid rgba(201,168,76,0.15)',
            backdropFilter: 'blur(12px)',
            animationDelay: '100ms',
            opacity: 0,
            animationFillMode: 'forwards',
          }}
        >
          <ScoreRing score={biasScore} total={3} />
        </div>

        {/* Individual results */}
        <div className="space-y-4 mb-10">
          {biases.map((b, i) => (
            <div
              key={b.title}
              className="animate-fade-up"
              style={{ animationDelay: `${200 + i * 100}ms`, opacity: 0, animationFillMode: 'forwards' }}
            >
              <BiasCard {...b} />
            </div>
          ))}
        </div>

        {/* Takeaway */}
        <div
          className="rounded-2xl p-8 mb-8 animate-fade-up"
          style={{
            background: 'rgba(201,168,76,0.06)',
            border: '1px solid rgba(201,168,76,0.15)',
            animationDelay: '550ms',
            opacity: 0,
            animationFillMode: 'forwards',
          }}
        >
          <h3 className="font-display text-cream text-xl mb-4" style={{ fontWeight: 400 }}>
            What this means for AI & UX
          </h3>
          <div className="space-y-3">
            {[
              'AI recommendation systems exploit anchoring — the first result shown dominates choices.',
              'Conversational AI uses framing to steer responses: "What would you like to keep?" vs "What should we delete?"',
              'Default settings in AI tools (privacy, data sharing, model behavior) are powerful nudges users rarely change.',
            ].map((point, i) => (
              <div key={i} className="flex items-start gap-3">
                <span className="text-gold mt-0.5 flex-shrink-0">›</span>
                <p className="font-body text-cream-muted text-sm leading-relaxed">{point}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Citations */}
        <div
          className="rounded-2xl p-6 mb-10 animate-fade-up"
          style={{
            background: 'rgba(22,40,64,0.4)',
            border: '1px solid rgba(248,244,237,0.06)',
            animationDelay: '650ms',
            opacity: 0,
            animationFillMode: 'forwards',
          }}
        >
          <p className="font-mono text-xs text-cream-muted mb-3 uppercase tracking-wider">Research Citations</p>
          <div className="space-y-2">
            {[
              'Tversky, A. & Kahneman, D. (1974). Judgment under uncertainty: Heuristics and biases. Science, 185, 1124–1131.',
              'Kahneman, D. & Tversky, A. (1979). Prospect theory: An analysis of decision under risk. Econometrica, 47(2), 263–291.',
              'Tversky, A. & Kahneman, D. (1981). The framing of decisions and the psychology of choice. Science, 211, 453–458.',
              'Johnson, E. & Goldstein, D. (2003). Do defaults save lives? Science, 302, 1338–1339.',
              'Thaler, R. & Sunstein, C. (2008). Nudge: Improving Decisions About Health, Wealth, and Happiness. Yale University Press.',
              'Madrian, B. & Shea, D. (2001). The power of suggestion: Inertia in 401(k) participation. Quarterly Journal of Economics.',
            ].map((cite, i) => (
              <p key={i} className="font-mono text-xs leading-relaxed" style={{ color: 'rgba(200,192,180,0.4)' }}>
                {cite}
              </p>
            ))}
          </div>
        </div>

        {/* Restart */}
        <div
          className="text-center animate-fade-up"
          style={{ animationDelay: '700ms', opacity: 0, animationFillMode: 'forwards' }}
        >
          <button
            onClick={onRestart}
            className="px-8 py-3.5 rounded-full font-body font-medium transition-all duration-200 hover:scale-105 active:scale-95"
            style={{
              background: 'rgba(62,184,181,0.12)',
              color: '#6fd4d1',
              border: '1px solid rgba(62,184,181,0.3)',
            }}
          >
            Run experiments again
          </button>
          <p className="font-mono text-xs mt-3" style={{ color: 'rgba(200,192,180,0.3)' }}>
            Each run may show you a different anchor or framing condition
          </p>
        </div>
      </div>
    </div>
  )
}
