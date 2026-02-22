import { useState, useEffect, useRef } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, Cell } from 'recharts'
import { addAnchoringResponse, getAnchoringAverages } from '../utils/storage'

const REAL_ANSWER = 48763
const HIGH_ANCHOR = 68000
const LOW_ANCHOR = 12000

function fmt(n) {
  return '$' + Math.round(n).toLocaleString()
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
    cream: { bg: 'rgba(248,244,237,0.08)', text: '#c8c0b4', border: 'rgba(248,244,237,0.15)' },
  }
  const s = styles[color]
  return (
    <span
      className="inline-block px-3 py-1 rounded-full font-mono text-xs font-medium"
      style={{ background: s.bg, color: s.text, border: `1px solid ${s.border}` }}
    >
      {children}
    </span>
  )
}

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="px-3 py-2 rounded-lg text-xs font-mono"
        style={{ background: '#0d1b2a', border: '1px solid rgba(62,184,181,0.3)', color: '#f8f4ed' }}>
        <div>{payload[0].payload.label}</div>
        <div style={{ color: payload[0].fill }}>Avg: {fmt(payload[0].value)}</div>
      </div>
    )
  }
  return null
}

export default function AnchoringExperiment({ onComplete }) {
  const [anchor] = useState(() => Math.random() < 0.5 ? 'high' : 'low')
  const [phase, setPhase] = useState('anchor') // anchor → compare → estimate → result
  const [anchorAnswer, setAnchorAnswer] = useState(null) // higher / lower
  const [guess, setGuess] = useState('')
  const [sliderVal, setSliderVal] = useState(30000)
  const [averages, setAverages] = useState(null)
  const inputRef = useRef(null)

  const anchorValue = anchor === 'high' ? HIGH_ANCHOR : LOW_ANCHOR
  const anchorLabel = anchor === 'high'
    ? `Is the average price of a new car in the US more than ${fmt(anchorValue)}?`
    : `Is the average price of a new car in the US less than ${fmt(anchorValue)}?`

  const parsedGuess = parseInt(guess.replace(/[^0-9]/g, ''), 10) || sliderVal

  function handleAnchorAnswer(answer) {
    setAnchorAnswer(answer)
    setPhase('estimate')
    setTimeout(() => inputRef.current?.focus(), 100)
  }

  function handleSubmitGuess() {
    if (!parsedGuess || parsedGuess < 1000) return
    addAnchoringResponse(anchor, parsedGuess)
    const avgs = getAnchoringAverages()
    setAverages(avgs)
    setPhase('result')
  }

  const deviation = averages
    ? Math.round(((parsedGuess - REAL_ANSWER) / REAL_ANSWER) * 100)
    : 0

  const chartData = averages ? [
    {
      label: `Low Anchor Group (${fmt(LOW_ANCHOR)})`,
      value: averages.low,
      group: 'low',
      n: averages.lowCount,
    },
    {
      label: `High Anchor Group (${fmt(HIGH_ANCHOR)})`,
      value: averages.high,
      group: 'high',
      n: averages.highCount,
    },
  ] : []

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-24 md:py-20">
      <div className="w-full max-w-2xl">

        {/* Header */}
        <div className="mb-8 animate-fade-up" style={{ opacity: 0, animationFillMode: 'forwards' }}>
          <Badge color="teal">Experiment 01</Badge>
          <h2 className="font-display text-cream mt-3 leading-tight"
            style={{ fontSize: 'clamp(2rem, 6vw, 3.5rem)', fontWeight: 300 }}>
            Anchoring
          </h2>
        </div>

        {/* PHASE: anchor */}
        {phase === 'anchor' && (
          <div className="animate-fade-up" style={{ animationDelay: '100ms', opacity: 0, animationFillMode: 'forwards' }}>
            <ExperimentCard>
              <p className="font-body text-cream-muted text-sm mb-6 leading-relaxed">
                Before we ask you a question, consider this first:
              </p>
              <div
                className="rounded-xl px-6 py-8 mb-8 text-center"
                style={{ background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.2)' }}
              >
                <p className="font-display text-cream text-xl md:text-2xl leading-snug" style={{ fontWeight: 400 }}>
                  {anchorLabel}
                </p>
                <p className="font-mono text-gold text-4xl md:text-5xl font-medium mt-4">
                  {fmt(anchorValue)}
                </p>
              </div>
              <div className="flex gap-4">
                <button
                  onClick={() => handleAnchorAnswer('higher')}
                  className="flex-1 py-3.5 rounded-xl font-body font-medium text-navy transition-all duration-200 hover:scale-105 active:scale-95"
                  style={{ background: 'linear-gradient(135deg, #c9a84c, #e4c46a)' }}
                >
                  Yes, higher
                </button>
                <button
                  onClick={() => handleAnchorAnswer('lower')}
                  className="flex-1 py-3.5 rounded-xl font-body font-medium transition-all duration-200 hover:scale-105 active:scale-95"
                  style={{
                    background: 'rgba(62,184,181,0.12)',
                    color: '#6fd4d1',
                    border: '1px solid rgba(62,184,181,0.3)',
                  }}
                >
                  No, lower
                </button>
              </div>
            </ExperimentCard>
            <p className="text-center font-mono text-xs text-cream-muted opacity-40 mt-4">
              Answer honestly — there are no wrong responses.
            </p>
          </div>
        )}

        {/* PHASE: estimate */}
        {phase === 'estimate' && (
          <div className="animate-fade-up" style={{ animationDelay: '50ms', opacity: 0, animationFillMode: 'forwards' }}>
            <ExperimentCard>
              <p className="font-body text-cream-muted text-sm mb-2">Now, your best estimate:</p>
              <h3 className="font-display text-cream text-xl md:text-2xl mb-8 leading-snug" style={{ fontWeight: 400 }}>
                What is the average price of a new car in the United States?
              </h3>

              {/* Slider */}
              <div className="mb-6">
                <input
                  type="range"
                  min="5000"
                  max="100000"
                  step="500"
                  value={sliderVal}
                  onChange={e => {
                    setSliderVal(parseInt(e.target.value))
                    setGuess(e.target.value)
                  }}
                  className="w-full"
                />
                <div className="flex justify-between font-mono text-xs text-cream-muted mt-1">
                  <span>$5k</span>
                  <span>$100k</span>
                </div>
              </div>

              {/* Text input */}
              <div className="relative mb-8">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-mono text-gold text-lg">$</span>
                <input
                  ref={inputRef}
                  type="number"
                  min="1000"
                  max="200000"
                  value={guess || sliderVal}
                  onChange={e => {
                    setGuess(e.target.value)
                    const n = parseInt(e.target.value)
                    if (n >= 5000 && n <= 100000) setSliderVal(n)
                  }}
                  placeholder="Enter your estimate"
                  className="w-full pl-10 pr-4 py-4 rounded-xl font-mono text-xl text-cream placeholder-cream-muted outline-none transition-all duration-200"
                  style={{
                    background: 'rgba(13,27,42,0.6)',
                    border: '1px solid rgba(62,184,181,0.3)',
                  }}
                  onFocus={e => e.target.style.borderColor = 'rgba(62,184,181,0.6)'}
                  onBlur={e => e.target.style.borderColor = 'rgba(62,184,181,0.3)'}
                />
              </div>

              <button
                onClick={handleSubmitGuess}
                disabled={!parsedGuess || parsedGuess < 1000}
                className="w-full py-4 rounded-xl font-body font-medium text-navy transition-all duration-200 hover:scale-[1.02] active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ background: 'linear-gradient(135deg, #c9a84c, #e4c46a)' }}
              >
                Submit my estimate
              </button>
            </ExperimentCard>
          </div>
        )}

        {/* PHASE: result */}
        {phase === 'result' && averages && (
          <div className="space-y-6 animate-fade-up" style={{ animationDelay: '50ms', opacity: 0, animationFillMode: 'forwards' }}>

            {/* Your result */}
            <ExperimentCard>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <p className="font-body text-cream-muted text-sm mb-1">Your estimate</p>
                  <p className="font-mono text-gold text-4xl font-medium">{fmt(parsedGuess)}</p>
                </div>
                <div className="text-right">
                  <p className="font-body text-cream-muted text-sm mb-1">Actual average (2023)</p>
                  <p className="font-mono text-teal text-4xl font-medium">{fmt(REAL_ANSWER)}</p>
                </div>
              </div>

              <div
                className="rounded-xl px-5 py-4 mb-2"
                style={{
                  background: deviation > 0 ? 'rgba(201,168,76,0.08)' : 'rgba(62,184,181,0.08)',
                  border: `1px solid ${deviation > 0 ? 'rgba(201,168,76,0.2)' : 'rgba(62,184,181,0.2)'}`,
                }}
              >
                <p className="font-body text-cream text-sm">
                  You were anchored to a{' '}
                  <span className="font-medium" style={{ color: anchor === 'high' ? '#e4c46a' : '#6fd4d1' }}>
                    {anchor} anchor ({fmt(anchorValue)})
                  </span>
                  {' '}— your guess was{' '}
                  <span className="font-mono font-medium text-cream">
                    {Math.abs(deviation)}% {deviation > 0 ? 'above' : 'below'}
                  </span>{' '}
                  the real answer.
                </p>
              </div>

              {/* Chart */}
              <div className="mt-8">
                <p className="font-body text-cream-muted text-xs mb-4 uppercase tracking-wider">
                  Average guess by anchor group ({averages.highCount + averages.lowCount} participants)
                </p>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={chartData} barCategoryGap="30%">
                    <XAxis
                      dataKey="label"
                      tick={{ fill: '#c8c0b4', fontSize: 11, fontFamily: 'DM Sans' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tickFormatter={v => `$${Math.round(v/1000)}k`}
                      tick={{ fill: '#c8c0b4', fontSize: 11, fontFamily: 'IBM Plex Mono' }}
                      axisLine={false}
                      tickLine={false}
                      domain={[0, 70000]}
                    />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                    <ReferenceLine
                      y={REAL_ANSWER}
                      stroke="rgba(62,184,181,0.5)"
                      strokeDasharray="4 3"
                      label={{ value: 'Real', fill: '#6fd4d1', fontSize: 11, fontFamily: 'IBM Plex Mono', position: 'right' }}
                    />
                    <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={120}>
                      {chartData.map((entry) => (
                        <Cell
                          key={entry.group}
                          fill={entry.group === 'high' ? '#c9a84c' : '#3eb8b5'}
                          opacity={entry.group === anchor ? 1 : 0.5}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
                <p className="font-mono text-xs text-center mt-1" style={{ color: 'rgba(200,192,180,0.4)' }}>
                  — dashed line = real answer ({fmt(REAL_ANSWER)})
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
                    Anchoring is the tendency to rely too heavily on the first piece of information encountered.
                    Even when the anchor is arbitrary or irrelevant, it pulls subsequent estimates toward it.
                    The effect was first documented by Tversky & Kahneman (1974) and has been replicated across
                    hundreds of studies — including with judges, doctors, and experienced negotiators.
                  </p>
                  <div
                    className="rounded-lg px-4 py-3 flex items-start gap-3"
                    style={{ background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.15)' }}
                  >
                    <span className="text-gold mt-0.5">💼</span>
                    <div>
                      <p className="font-body text-gold text-xs font-medium mb-1 uppercase tracking-wider">Real-world use</p>
                      <p className="font-body text-cream-muted text-sm">
                        Retailers anchor with "was $199, now $99." Real estate agents show expensive homes first.
                        Salary negotiations always start with the first number — whoever names it first wins.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </ExperimentCard>

            <button
              onClick={() => onComplete({ anchor, guess: parsedGuess, deviation })}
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
