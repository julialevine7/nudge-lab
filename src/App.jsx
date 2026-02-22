import { useState } from 'react'
import IntroScreen from './components/IntroScreen'
import AnchoringExperiment from './experiments/AnchoringExperiment'
import LossAversionExperiment from './experiments/LossAversionExperiment'
import DefaultEffectExperiment from './experiments/DefaultEffectExperiment'
import SummaryScreen from './components/SummaryScreen'
import ProgressBar from './components/ProgressBar'

const SCREENS = ['intro', 'anchoring', 'loss', 'default', 'summary']

export default function App() {
  const [screen, setScreen] = useState('intro')
  const [transitioning, setTransitioning] = useState(false)
  const [responses, setResponses] = useState({
    anchoring: null,
    loss: null,
    default: null,
  })

  const experimentScreens = ['anchoring', 'loss', 'default']
  const experimentIndex = experimentScreens.indexOf(screen)

  function navigate(to) {
    setTransitioning(true)
    setTimeout(() => {
      setScreen(to)
      setTransitioning(false)
      window.scrollTo({ top: 0, behavior: 'instant' })
    }, 350)
  }

  function handleResponse(experiment, data) {
    setResponses(prev => ({ ...prev, [experiment]: data }))
  }

  return (
    <div className="min-h-screen bg-navy relative overflow-x-hidden">
      {/* Subtle grid background */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(rgba(62,184,181,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(62,184,181,0.04) 1px, transparent 1px)
          `,
          backgroundSize: '48px 48px',
        }}
      />

      {experimentIndex >= 0 && (
        <ProgressBar current={experimentIndex + 1} total={3} />
      )}

      <div
        style={{
          opacity: transitioning ? 0 : 1,
          transform: transitioning ? 'translateY(12px)' : 'translateY(0)',
          transition: 'opacity 0.35s ease, transform 0.35s ease',
        }}
      >
        {screen === 'intro' && (
          <IntroScreen onStart={() => navigate('anchoring')} />
        )}
        {screen === 'anchoring' && (
          <AnchoringExperiment
            onComplete={(data) => {
              handleResponse('anchoring', data)
              navigate('loss')
            }}
          />
        )}
        {screen === 'loss' && (
          <LossAversionExperiment
            onComplete={(data) => {
              handleResponse('loss', data)
              navigate('default')
            }}
          />
        )}
        {screen === 'default' && (
          <DefaultEffectExperiment
            onComplete={(data) => {
              handleResponse('default', data)
              navigate('summary')
            }}
          />
        )}
        {screen === 'summary' && (
          <SummaryScreen
            responses={responses}
            onRestart={() => navigate('intro')}
          />
        )}
      </div>
    </div>
  )
}
