import { useEffect, useState } from 'react'
import Hero from '@/sections/Hero'
import Timeline from '@/sections/Timeline'
import Footer from '@/sections/Footer'

/** 顶部阅读进度条 */
function ReadingProgress() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight
      setProgress(docHeight > 0 ? Math.min(scrollTop / docHeight, 1) : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="fixed inset-x-0 top-0 z-50 h-[3px] bg-transparent">
      <div
        className="h-full bg-gradient-to-r from-[#9a7a2e] via-[#e8c86a] to-[#9a7a2e] shadow-[0_0_8px_rgba(232,200,106,0.7)] transition-[width] duration-100 ease-out"
        style={{ width: `${progress * 100}%` }}
      />
    </div>
  )
}

export default function Home() {
  return (
    <div className="relative min-h-screen">
      <ReadingProgress />
      <Hero />
      <main id="timeline">
        <Timeline />
      </main>
      <Footer />
    </div>
  )
}
