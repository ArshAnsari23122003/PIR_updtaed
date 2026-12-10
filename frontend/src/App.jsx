import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'

// Context Providers
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import { WalletProvider } from './context/WalletContext'
import useSmoothScroll from './hooks/useSmoothScroll'

// Layout & Common Components
import Navbar from './components/layout/Navbar'
import Footer from './components/common/Footer'
import TargetCursor from './components/common/TargetCursor'
import FloatingContact from './components/common/FloatingContact'
import SwipeToast from './components/ui/SwipeToast'

// Home Components
import Hero from './components/home/Hero'
import ProductCategories from './components/home/ProductCategories'
import RockstarScrollShowcase from './components/home/RockstarScrollShowcase'
import RigidBoxShowcase from './components/home/RigidBoxShowcase'
import MachineShowcase from './components/home/MachineShowcase'
import WhyPrintItRed from './components/home/WhyPrintItRed'
import TestimonialsAndFaq from './components/home/TestimonialsAndFaq'
import MacPreloader from './components/home/MacPreloader'

// Pages
import Products from './components/pages/Products'
import AboutUs from './components/pages/AboutUs'
import GetQuoteSection from './components/pages/GetQuote'
import Contact5Section from './components/pages/ContactUs'
import ProfilePage from './components/pages/ProfilePage'
import BillPage from './components/pages/BillPage'

const ScrollToTop = () => {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

const HomePage = () => {
  return (
    <main id="home">
      <Hero />
      <RockstarScrollShowcase />
      <ProductCategories />
      <WhyPrintItRed />
      <TestimonialsAndFaq />
      <RigidBoxShowcase />
      <MachineShowcase />
    </main>
  )
}

const App = () => {
  const [isLoading, setIsLoading] = useState(true)
  const [globalToast, setGlobalToast] = useState(null)

  useEffect(() => {
    const handler = (e) => setGlobalToast(e.detail)
    window.addEventListener('pir:toast', handler)
    return () => window.removeEventListener('pir:toast', handler)
  }, [])
  useSmoothScroll()

  return (
    <AuthProvider>
      <WalletProvider>
        <CartProvider>
          <Router>
            <ScrollToTop />
            <div className="relative min-h-screen w-full bg-white text-black font-sans antialiased overflow-x-hidden">
              {isLoading && (
                <MacPreloader onComplete={() => setIsLoading(false)} />
              )}

              <div
                className={`transition-opacity duration-700 ease-out ${
                  isLoading ? 'opacity-0 pointer-events-none' : 'opacity-100'
                }`}
              >
                <TargetCursor cursorColor="#D4020B" cursorColorOnTarget="#D4020B" />
                                <Navbar />
                <FloatingContact />
                <SwipeToast
                  open={Boolean(globalToast)}
                  title={globalToast?.title || ''}
                  description={globalToast?.description || ''}
                  onClose={() => setGlobalToast(null)}
                />
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/products" element={<Products />} />
                  <Route path="/about" element={<AboutUs />} />
                  <Route path="/get-quote" element={<GetQuoteSection />} />
                  <Route path="/contact" element={<Contact5Section />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="/bill/:orderNumber" element={<BillPage />} />
                </Routes>

                <Footer />
              </div>
            </div>
          </Router>
        </CartProvider>
      </WalletProvider>
    </AuthProvider>
  )
}

export default App