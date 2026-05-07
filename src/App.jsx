import { Routes, Route, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Nav from './components/Nav'
import Footer from './components/Footer'
import Home from './pages/Home'
import Demo from './pages/Demo'
import Physics from './pages/Physics'
import About from './pages/About'
import NotFound from './pages/NotFound'

/* Scroll to top on every route change */
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Nav />
      <main>
        <Routes>
          <Route path="/"        element={<Home />} />
          <Route path="/demo"    element={<Demo />} />
          <Route path="/physics" element={<Physics />} />
          <Route path="/about"   element={<About />} />
          <Route path="*"        element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}
