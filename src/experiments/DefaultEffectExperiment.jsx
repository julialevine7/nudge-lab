import { useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { addDefaultResponse, getDefaultData } from '../utils/storage'

// Real-world organ donation rates
const COUNTRY_DATA = [
  { country: 'Austria (opt-out)', rate: 99.98, type: 'out' },
  { country: 'Belgium (opt-out)', rate: 98.0, type: 'out' },
  { country: 'France (opt-out)', rate: 99.9, type: 'out' },
  { country: 'Germany (opt-in)', rate: 12.0, type: 'in' },
  { country: 'Denmark (opt-in)', rate: 4.25, type: 'in' },
  { country: 'Netherlands (opt-in)*', rate: 27.5, type: 'in' },
]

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
        <div style={{ maxWidth: 160 }}>{payload[0].payload.country}</div>
        <div style={{ color: payload[0].payload.type === 'out' ? '#c9a84c' : '#3eb8b5' }}>
          {payload[0].value}% registered
        </div>
      </div>
    )
  }
  return null
}

export default function DefaultEffectExperiment({ onComplete }) {
  const [condition] = useState(() => Math.random() < 0.5 ? 'optIn' : 'optOut')
  const [phase, setPhase] = useState('question')
  const [checked, setChecked] = useState(condition === 'optOut') // default value
  const [submitted, setSubmitted] = useState(false)
  const [defaultData, setDefaultData] = useState(null)

  const isOptIn = condition === 'optIn'
  const userOpted = checked

  function handleSubmit() {
    if (submitted) return
    setSubmitted(true)
    addDefaultResponse(condition, userOpted)
    const data = getDefaultData()
    setDefaultData(data)
    setPhase('result')
  }

  function getRate(cond, data) {
    if (!data) return 0
    const d = data[cond]
    return d.total > 0 ? Math.round((d.opted / d.total) * 100) : 0
  }

  const optInRate = defaultData ? getRate('optIn', defaultData) : null
  const optOutRate = defaultData ? getRate('optOut', defaultData) : null

  const aggregateChartData = defaultData ? [
    {
      label: 'Opt-In\n(unchecked default)',
      rate: optInRate,
      condition: 'optIn',
      n: defaultData.optIn.total,
    },
    {
      label: 'Opt-Out\n(checked default)',
      rate: optOutRate,
      condition: 'optOut',
      n: defaultData.optOut.total,
    },
  ] : []

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-24 md:py-20">
      <div className="w-full max-w-2xl">

        {/* Header */}
        <div className="mb-8 animate-fade-up" style={{ opacity: 0, animationFillMode: 'forwards' }}>
          <Badge color="teal">Experiment 03</Badge>
          <h2 className="font-display text-cream mt-3 leading-tight"
            style={{ fontSize: 'clamp(2rem, 6vw, 3.5rem)', fontWeight: 300 }}>
            Default Effect
          </h2>
        </div>

        {/* PHASE: question */}
        {phase === 'question' && (
          <div className="space-y-4 animate-fade-up" style={{ animationDelay: '100ms', opacity: 0, animationFillMode: 'forwards' }}>
            <ExperimentCard>
              <p className="font-body text-cream-muted text-sm mb-6 leading-relaxed">
                You're filling out a health registration form. Please complete the section below:
              </p>

              {/* The "form" */}
              <div
                className="rounded-xl p-6 mb-6"
                style={{
                  background: 'rgba(13,27,42,0.6)',
                  border: '1px solid rgba(248,244,237,0.1)',
                }}
              >
                <div className="flex items-start gap-3 mb-4">
                  <div className="flex-shrink-0 w-5 h-5 rounded mt-0.5"
                    style={{ background: 'rgba(201,168,76,0.15)', border: '1px solid rgba(201,168,76,0.3)' }} />
                  <p className="font-body text-cream-muted text-xs">
                    Health Registration Form — Section 4 of 6
                  </p>
                </div>

                <div className="border-t border-white border-opacity-5 pt-4">
                  <p className="font-body text-cream text-sm font-medium mb-2">Organ Donation</p>
                  <p className="font-body text-cream-muted text-xs leading-relaxed mb-5">
                    By registering as an organ donor, you may help save up to 8 lives. Your decision
                    can be changed at any time through the national registry.
                  </p>

                  <label className="flex items-start gap-4 cursor-pointer group">
                    <div className="relative flex-shrink-0 mt-0.5">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={e => setChecked(e.target.checked)}
                        className="w-5 h-5 rounded cursor-pointer"
                        style={{ accentColor: '#3eb8b5' }}
                      />
                    </div>
                    <div>
                      <p className="font-body text-cream text-sm leading-relaxed group-hover:text-teal transition-colors duration-150">
                        {isOptIn
                          ? 'I wish to register as an organ donor.'
                          : 'I do not wish to register as an organ donor. (Uncheck to opt out)'}
                      </p>
                      {!isOptIn && (
                        <p className="font-mono text-xs mt-1" style={{ color: 'rgba(62,184,181,0.6)' }}>
                          ← You are registered by default
                        </p>
                      )}
                    </div>
                  </label>
                </div>
              </div>

              <button
                onClick={handleSubmit}
                className="w-full py-4 rounded-xl font-body font-medium text-navy transition-all duration-200 hover:scale-[1.02] active:scale-95"
                style={{ background: 'linear-gradient(135deg, #c9a84c, #e4c46a)' }}
              >
                Submit and continue
              </button>

              <p className="font-body text-xs text-center mt-4" style={{ color: 'rgba(200,192,180,0.4)' }}>
                This is a simulated form. No real data is collected.
              </p>
            </ExperimentCard>
          </div>
        )}

        {/* PHASE: result */}
        {phase === 'result' && defaultData && (
          <div className="space-y-6 animate-fade-up" style={{ animationDelay: '50ms', opacity: 0, animationFillMode: 'forwards' }}>

            {/* Reveal */}
            <ExperimentCard>
              <div className="mb-6">
                <p className="font-body text-cream-muted text-sm mb-3">The experiment revealed:</p>

                <div className="grid grid-cols-2 gap-3 mb-6">
                  <div
                    className="rounded-xl px-4 py-5 text-center"
                    style={{
                      background: condition === 'optIn'
                        ? 'rgba(62,184,181,0.12)' : 'rgba(62,184,181,0.05)',
                      border: condition === 'optIn'
                        ? '1px solid rgba(62,184,181,0.4)' : '1px solid rgba(62,184,181,0.1)',
                    }}
                  >
                    <p className="font-mono text-teal text-3xl font-medium mb-1">{optInRate}%</p>
                    <p className="font-body text-cream-muted text-xs">Opt-in rate</p>
                    <p className="font-mono text-xs mt-1" style={{ color: 'rgba(62,184,181,0.5)' }}>
                      (unchecked default)
                    </p>
                    {condition === 'optIn' && (
                      <div className="mt-2 font-mono text-xs text-teal">← you were here</div>
                    )}
                  </div>
                  <div
                    className="rounded-xl px-4 py-5 text-center"
                    style={{
                      background: condition === 'optOut'
                        ? 'rgba(201,168,76,0.12)' : 'rgba(201,168,76,0.05)',
                      border: condition === 'optOut'
                        ? '1px solid rgba(201,168,76,0.4)' : '1px solid rgba(201,168,76,0.1)',
                    }}
                  >
                    <p className="font-mono text-gold text-3xl font-medium mb-1">{optOutRate}%</p>
                    <p className="font-body text-cream-muted text-xs">Opt-out rate</p>
                    <p className="font-mono text-xs mt-1" style={{ color: 'rgba(201,168,76,0.5)' }}>
                      (checked default)
                    </p>
                    {condition === 'optOut' && (
                      <div className="mt-2 font-mono text-xs text-gold">← you were here</div>
                    )}
                  </div>
                </div>

                <div
                  className="rounded-lg px-4 py-3 mb-6"
                  style={{ background: 'rgba(248,244,237,0.05)', border: '1px solid rgba(248,244,237,0.1)' }}
                >
                  <p className="font-body text-cream text-sm leading-relaxed">
                    You were in the{' '}
                    <span className="font-medium" style={{ color: condition === 'optIn' ? '#6fd4d1' : '#e4c46a' }}>
                      {isOptIn ? 'opt-in (unchecked)' : 'opt-out (checked)'}
                    </span>{' '}
                    condition and{' '}
                    <span className="font-medium text-cream">
                      {userOpted ? 'registered as a donor' : 'chose not to register'}.
                    </span>{' '}
                    {!userOpted && isOptIn ? 'Most people in the opt-in condition also don\'t check the box.' : ''}
                    {userOpted && !isOptIn ? 'Most people in the opt-out condition keep the default too.' : ''}
                  </p>
                </div>

                {/* Aggregate chart */}
                <p className="font-body text-cream-muted text-xs mb-4 uppercase tracking-wider">
                  Organ donor registration rate by condition ({defaultData.optIn.total + defaultData.optOut.total} participants)
                </p>
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={aggregateChartData} barCategoryGap="30%">
                    <XAxis
                      dataKey="label"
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
                    <Bar dataKey="rate" radius={[6, 6, 0, 0]} maxBarSize={120}>
                      {aggregateChartData.map((entry, i) => (
                        <Cell
                          key={i}
                          fill={entry.condition === 'optOut' ? '#c9a84c' : '#3eb8b5'}
                          opacity={entry.condition === condition ? 1 : 0.45}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* International data */}
              <div>
                <p className="font-body text-cream-muted text-xs mb-4 uppercase tracking-wider">
                  Real-world data: organ donation rates by country policy
                </p>
                <div className="space-y-2">
                  {COUNTRY_DATA.map(d => (
                    <div key={d.country} className="flex items-center gap-3">
                      <span className="font-body text-xs w-48 flex-shrink-0" style={{ color: 'rgba(200,192,180,0.7)' }}>
                        {d.country}
                      </span>
                      <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.05)' }}>
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{
                            width: `${d.rate}%`,
                            background: d.type === 'out'
                              ? 'linear-gradient(90deg, #c9a84c, #e4c46a)'
                              : 'linear-gradient(90deg, #3eb8b5, #6fd4d1)',
                          }}
                        />
                      </div>
                      <span className="font-mono text-xs w-12 text-right" style={{ color: d.type === 'out' ? '#e4c46a' : '#6fd4d1' }}>
                        {d.rate}%
                      </span>
                    </div>
                  ))}
                </div>
                <p className="font-mono text-xs mt-3" style={{ color: 'rgba(200,192,180,0.3)' }}>
                  * Netherlands 2020 moved to presumed consent. Source: Johnson & Goldstein (2003); EU statistics.
                </p>
              </div>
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
                    Defaults exploit our tendency toward inertia — changing a default requires effort,
                    so we often stay put. They also signal what's "normal" or recommended. Thaler & Sunstein
                    (2008) call this "choice architecture": the way options are presented shapes behavior
                    as powerfully as the options themselves.
                  </p>
                  <div
                    className="rounded-lg px-4 py-3 flex items-start gap-3"
                    style={{ background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.15)' }}
                  >
                    <span className="text-gold mt-0.5">💼</span>
                    <div>
                      <p className="font-body text-gold text-xs font-medium mb-1 uppercase tracking-wider">Real-world use</p>
                      <p className="font-body text-cream-muted text-sm">
                        401(k) auto-enrollment increased participation from 49% to 86% (Madrian & Shea, 2001).
                        Streaming services default to auto-renew. Cookie banners pre-select "Accept All."
                        Tech platforms default to sharing your data.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </ExperimentCard>

            <button
              onClick={() => onComplete({ condition, userOpted, optInRate, optOutRate })}
              className="w-full py-4 rounded-xl font-body font-medium text-navy transition-all duration-200 hover:scale-[1.02] active:scale-95"
              style={{ background: 'linear-gradient(135deg, #c9a84c, #e4c46a)' }}
            >
              See my results →
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
