import { useState } from 'react'
import LandingPage from './components/LandingPage.jsx'
import MLFraudFirstPrinciplesGuide from './components/MLFraudFirstPrinciplesGuide.jsx'
import StolenCardFraudFirstPrinciplesGuide from './components/StolenCardFraudFirstPrinciplesGuide.jsx'
import AddressFraudFirstPrinciplesGuide from './components/AddressFraudFirstPrinciplesGuide.jsx'
import BOPISBORISFirstPrinciplesGuide from './components/BOPISBORISFirstPrinciplesGuide.jsx'
import CryptoFraudFirstPrinciplesGuide from './components/CryptoFraudFirstPrinciplesGuide.jsx'
import BankingFraudFirstPrinciplesGuide from './components/BankingFraudFirstPrinciplesGuide.jsx'
import ATOFirstPrinciplesGuide from './components/ATOFirstPrinciplesGuide_Integrated.jsx'
import IdentityFraudFirstPrinciplesGuide from './components/IdentityFraudFirstPrinciplesGuide.jsx'

function App() {
  const [currentView, setCurrentView] = useState('landing')

  const handleNavigate = (view) => {
    setCurrentView(view)
  }

  const handleBack = () => {
    setCurrentView('landing')
  }

  if (currentView === 'landing') {
    return <LandingPage onNavigate={handleNavigate} />
  }

  if (currentView === 'ml-fraud') {
    return <MLFraudFirstPrinciplesGuide onBack={handleBack} />
  }

  if (currentView === 'stolen-card-fraud') {
    return <StolenCardFraudFirstPrinciplesGuide onBack={handleBack} />
  }

  if (currentView === 'address-fraud') {
    return <AddressFraudFirstPrinciplesGuide onBack={handleBack} />
  }

  if (currentView === 'bopis-boris-fraud') {
    return <BOPISBORISFirstPrinciplesGuide onBack={handleBack} />
  }

  if (currentView === 'crypto-fraud') {
    return <CryptoFraudFirstPrinciplesGuide onBack={handleBack} />
  }

  if (currentView === 'banking-fraud') {
    return <BankingFraudFirstPrinciplesGuide onBack={handleBack} />
  }

  if (currentView === 'ato-fraud') {
    return <ATOFirstPrinciplesGuide onBack={handleBack} />
  }

  if (currentView === 'identity-fraud') {
    return <IdentityFraudFirstPrinciplesGuide onBack={handleBack} />
  }

  return <LandingPage onNavigate={handleNavigate} />
}

export default App
