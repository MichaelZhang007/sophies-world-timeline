import { ChevronDown } from 'lucide-react'

export default function Hero() {
  return (
    <header className="relative z-10 flex min-h-[92vh] flex-col items-center justify-center px-6 text-center">
      {/* 装饰纹章 */}
      <div className="mb-8 flex items-center gap-4 text-amber-300/70">
        <span className="h-px w-14 bg-gradient-to-r from-transparent to-amber-300/60 sm:w-24" />
        <span className="font-display text-lg tracking-[0.5em]">✦ ❦ ✦</span>
        <span className="h-px w-14 bg-gradient-to-l from-transparent to-amber-300/60 sm:w-24" />
      </div>

      <p className="mb-5 font-display text-sm tracking-[0.6em] text-amber-100/50">
        SOPHIE'S WORLD
      </p>

      <h1 className="font-display text-4xl font-bold leading-tight tracking-wide sm:text-6xl">
        <span className="bg-gradient-to-b from-[#f3dfae] via-[#d9b45b] to-[#9a7a2e] bg-clip-text text-transparent drop-shadow-[0_2px_12px_rgba(201,162,39,0.35)]">
          苏菲的世界 · 哲学长廊
        </span>
      </h1>

      <blockquote className="mt-8 max-w-xl font-display text-base leading-relaxed text-amber-100/80 sm:text-lg">
        「你是谁？」「世界从何而来？」
        <br />
        <span className="text-sm text-amber-100/50">
          —— 一封神秘的来信，开启了苏菲的哲学之旅
        </span>
      </blockquote>

      <p className="mt-10 text-xs tracking-[0.4em] text-amber-100/40 sm:text-sm">
        从泰勒斯到萨特 · 25 位哲学家 · 两千六百年思想史
      </p>

      <a
        href="#timeline"
        aria-label="向下滚动进入时间轴"
        className="mt-14 flex flex-col items-center gap-2 text-amber-200/60 transition-colors hover:text-amber-200"
      >
        <span className="text-[11px] tracking-[0.35em]">步入长廊</span>
        <ChevronDown className="h-5 w-5 animate-bounce" />
      </a>
    </header>
  )
}
