import { useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { addLossResponse, getLossData } from '../utils/storage'

// Classic Kahneman & Tversky (1981) Asian Disease Problem
const SCENARIOS = {
  gain: {
    label: 'Gain Frame',
    setup: 'An unusual disease is expected to affect 600 people. Two treatment programs have been proposed:',
    A: { text: 'Program A', detail: '200 people will be saved for certain.' },
    B: { text: 'Program B', detail: '1/3 probability that 600 people will be saved, 2/3 probability that nobody will be saved.' },
  },
  loss: {
    label: 'Loss Frame',
    setup: 'An unusual disease is expected to affect 600 people. Two treatment programs have been proposed:',
    A: { text: 'Program A', detail: '400 people will die for certain.' },
    B: { text: 'Program B', detail: '1/3 probability that nobody will die, 2/3 probability that all 600 will die.' },
  },
}

function ExperimentCard({ children, className = '' }) {
  return (
    <div
      className={`relative rounded-2xl p-8 md:p-10 ${className}`}
      style={{
        background: 'rgba(22,40,64,0.7)',
        border: '1px solid rgba(62,184,181,0.12)',
        backdropFilter: 'blur(12px)',
      }}
    >
      {children}
    </div>
  )
}

function Badge({ children, color = 'teal' }) {
  const styles = {
    teal: { bg: 'rgba(62,184,181,0.12)', text: '#6fd4d1', border: 'rgba(62,184,181,0.3)' },
    gold: { bg: 'rgba(201,168,76,0.12)', text: '#e4c46a', border: 'rgba(201,168,76,0.3)' },
  }
  const s = styles[color]
  return (
    <span className="inline-block px-3 py-1 rounded-full font-mono text-xs font-medium"
      style={{ background: s.bg, color: s.text, border: `1px solid ${s.border}` }}>
      {children}
    </span>
  )
}

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="px-3 py-2 rounded-lg text-xs font-mono"
        style={{ background: '#0d1b2a', border: '1px solid rgba(62,184,181,0.3)', color: '#f8f4ed' }}>
        <div>{payload[0].payload.name}</div>
        <div style={{ color: payload[0].fill }}>{payload[0].value}%</div>
      </div>
    )
  }
  return null
}

export default function LossAversionExperiment({ onComplete }) {
  const [frame] = useState(() => Math.random() < 0.5 ? 'gain' : 'loss')
  const [phase, setPhase] = useState('question') // question → reveal → result
  const [choice, setChoice] = useState(null)
  const [lossData, setLossData] = useState(null)

  const scenario = SCENARIOS[frame]
  const oppositeFrame = frame === 'gain' ? 'loss' : 'gain'
  const oppositeScenario = SCENARIOS[oppositeFrame]

  function handleChoice(c) {
    setChoice(c)
    addLossResponse(frame, c)
    const data = getLossData()
    setLossData(data)
    setPhase('result')
  }

  // Compute percentages for chart
  function getFrameStats(f, data) {
    if (!data) return { A: 50, B: 50 }
    const total = (data[f].A || 0) + (data[f].B || 0)
    if (total === 0) return { A: 50, B: 50 }
    return {
      A: Math.round(((data[f].A || 0) / total) * 100),
      B: Math.round(((data[f].B || 0) / total) * 100),
    }
  }

  const gainStats = getFrameStats('gain', lossData)
  const lossStats = getFrameStats('loss', lossData)

  const chartData = lossData ? [
    {
      name: 'Gain Frame\n"200 saved"',
      A: gainStats.A,
      B: gainStats.B,
    },
    {
      name: 'Loss Frame\n"400 die"',
      A: lossStats.A,
      B: lossStats.B,
    },
  ] : []

  // Determine if user showed loss aversion
  const showedLossAversion = (frame === 'gain' && choice === 'A') || (frame === 'loss' && choice === 'B')

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-24 md:py-20">
      <div className="w-full max-w-2xl">

        {/* Header */}
        <div className="mb-8 animate-fade-up" style={{ opacity: 0, animationFillMode: 'forwards' }}>
          <Badge color="gold">Experiment 02</Badge>
          <h2 className="font-display text-cream mt-3 leading-tight"
            style={{ fontSize: 'clamp(2rem, 6vw, 3.5rem)', fontWeight: 300 }}>
            Loss Aversion
          </h2>
        </div>

        {/* PHASE: question */}
        {phase === 'question' && (
          <div className="space-y-4 animate-fade-up" style={{ animationDelay: '100ms', opacity: 0, animationFillMode: 'forwards' }}>
            <ExperimentCard>
              <p className="font-body text-cream-muted text-sm mb-6 leading-relaxed">
                {scenario.setup}
              </p>

              <div className="space-y-4">
                {['A', 'B'].map((opt) => {
                  const s = scenario[opt]
                  return (
                    <button
                      key={opt}
                      onClick={() => handleChoice(opt)}
                      className="w-full text-left px-6 py-5 rounded-xl transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] group"
                      style={{
                        background: 'rgba(13,27,42,0.6)',
                        border: '1px solid rgba(62,184,181,0.2)',
                      }}
                      onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(62,184,181,0.5)'}
                      onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(62,184,181,0.2)'}
                    >
                      <div className="flex items-start gap-4">
                        <div
                          className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-mono text-sm font-medium transition-colors duration-200"
                          style={{
                            background: 'rgba(201,168,76,0.12)',
                            color: '#e4c46a',
                            border: '1px solid rgba(201,168,76,0.3)',
                          }}
                        >
                          {opt}
                        </div>
                        <div>
                          <p className="font-body font-medium text-cream mb-1">{s.text}</p>
                          <p className="font-body text-cream-muted text-sm leading-relaxed">{s.detail}</p>
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>

              <p className="font-body text-xs text-center mt-6"
                style={{ color: 'rgba(200,192,180,0.5)' }}>
                Which program would you choose?
              </p>
            </ExperimentCard>
          </div>
        )}

        {/* PHASE: result */}
        {phase === 'result' && lossData && (
          <div className="space-y-6 animate-fade-up" style={{ animationDelay: '50ms', opacity: 0, animationFillMode: 'forwards' }}>

            {/* Your result */}
            <ExperimentCard>
              <div className="mb-6">
                <p className="font-body text-cream-muted text-sm mb-2">You were in the</p>
                <div className="flex items-center gap-3">
                  <div
                    className="px-4 py-2 rounded-full font-mono text-sm font-medium"
                    style={{
                      background: frame === 'gain' ? 'rgba(62,184,181,0.12)' : 'rgba(201,168,76,0.12)',
                      color: frame === 'gain' ? '#6fd4d1' : '#e4c46a',
                      border: `1px solid ${frame === 'gain' ? 'rgba(62,184,181,0.3)' : 'rgba(201,168,76,0.3)'}`,
                    }}
                  >
                    {frame === 'gain' ? 'GAIN' : 'LOSS'} FRAME
                  </div>
                  <span className="font-body text-cream-muted text-sm">and chose</span>
                  <div
                    className="px-4 py-2 rounded-full font-mono text-sm font-medium"
                    style={{
                      background: 'rgba(248,244,237,0.08)',
                      color: '#f8f4ed',
                      border: '1px solid rgba(248,244,237,0.2)',
                    }}
                  >
                    PROGRAM {choice}
                  </div>
                </div>
              </div>

              {/* The reveal: both framings side by side */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                {['gain', 'loss'].map((f) => {
                  const s = SCENARIOS[f]
                  const isUserFrame = f === frame
                  return (
                    <div
                      key={f}
                      className="rounded-xl px-4 py-4"
                      style={{
                        background: isUserFrame ? 'rgba(62,184,181,0.08)' : 'rgba(13,27,42,0.4)',
                        border: isUserFrame ? '1px solid rgba(62,184,181,0.3)' : '1px solid rgba(255,255,255,0.06)',
                      }}
                    >
                      <p className="font-mono text-xs mb-2" style={{ color: isUserFrame ? '#6fd4d1' : '#c8c0b4' }}>
                        {f.toUpperCase()} FRAME {isUserFrame ? '← you saw this' : ''}
                      </p>
                      <p className="font-body text-xs text-cream-muted leading-relaxed mb-2">Program A: {s.A.detail}</p>
                      <p className="font-body text-xs text-cream-muted leading-relaxed">Program B: {s.B.detail}</p>
                    </div>
                  )
                })}
              </div>

              <div
                className="rounded-lg px-4 py-3 mb-6"
                style={{
                  background: showedLossAversion ? 'rgba(201,168,76,0.08)' : 'rgba(62,184,181,0.08)',
                  border: `1px solid ${showedLossAversion ? 'rgba(201,168,76,0.2)' : 'rgba(62,184,181,0.2)'}`,
                }}
              >
                <p className="font-body text-cream text-sm leading-relaxed">
                  {showedLossAversion
                    ? `You showed classic loss aversion — choosing the certain option in the ${frame} frame. Both programs offer identical expected outcomes.`
                    : `You chose the risky option — which is less common in the ${frame} frame. You may be more risk-tolerant than average.`}
                </p>
              </div>

              {/* Chart */}
              <p className="font-body text-cream-muted text-xs mb-4 uppercase tracking-wider">
                % choosing Program A (certain option) by frame
              </p>
              <ResponsiveContainer width="100%" height={190}>
                <BarChart data={chartData} barCategoryGap="30%">
                  <XAxis
                    dataKey="name"
                    tick={{ fill: '#c8c0b4', fontSize: 11, fontFamily: 'DM Sans' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={v => `${v}%`}
                    tick={{ fill: '#c8c0b4', fontSize: 11, fontFamily: 'IBM Plex Mono' }}
                    axisLine={false}
                    tickLine={false}
                    domain={[0, 100]}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                  <Bar dataKey="A" name="Program A (safe)" radius={[6, 6, 0, 0]} maxBarSize={100}>
                    {chartData.map((entry, i) => (
                      <Cell
                        key={i}
                        fill={i === 0 ? '#3eb8b5' : '#c9a84c'}
                        opacity={
                          (i === 0 && frame === 'gain') || (i === 1 && frame === 'loss') ? 1 : 0.5
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ExperimentCard>

            {/* Psychology */}
            <ExperimentCard>
              <div className="flex items-start gap-4">
                <div className="text-2xl mt-0.5 flex-shrink-0">🧠</div>
                <div>
                  <p className="font-display text-cream text-lg mb-3" style={{ fontWeight: 400 }}>
                    Why this happens
                  </p>
                  <p className="font-body text-cream-muted text-sm leading-relaxed mb-4">
                    Prospect Theory (Kahneman & Tversky, 1979) shows we feel losses about 2× more
                    intensely than equivalent gains. When a choice is framed as saving lives (gain),
                    we become risk-averse — taking the sure thing. When framed as deaths (loss), we
                    become risk-seeking — gambling to avoid the certain loss. Same math, opposite behavior.
                  </p>
                  <div
                    className="rounded-lg px-4 py-3 flex items-start gap-3"
                    style={{ background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.15)' }}
                  >
                    <span className="text-gold mt-0.5">💼</span>
                    <div>
                      <p className="font-body text-gold text-xs font-medium mb-1 uppercase tracking-wider">Real-world use</p>
                      <p className="font-body text-cream-muted text-sm">
                        Insurance companies say "protect what you've built." Tax rebates framed as "you'll lose
                        $500 if you don't file" get higher response than "you'll gain $500." Political messaging
                        relentlessly uses loss framing for persuasion.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </ExperimentCard>

            <button
              onClick={() => onComplete({ frame, choice, showedLossAversion })}
              className="w-full py-4 rounded-xl font-body font-medium text-navy transition-all duration-200 hover:scale-[1.02] active:scale-95"
              style={{ background: 'linear-gradient(135deg, #c9a84c, #e4c46a)' }}
            >
              Next experiment →
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
