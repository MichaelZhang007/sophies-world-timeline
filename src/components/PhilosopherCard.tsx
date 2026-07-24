import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import type { Philosopher } from '@/data/philosophers'
import { cn } from '@/lib/utils'

/** 为每位哲学家轮换的沉稳古典渐变（无需外链图片） */
const AVATAR_GRADIENTS = [
  'from-[#1c3450] via-[#142540] to-[#0c1626]',
  'from-[#43301a] via-[#2c1f12] to-[#181009]',
  'from-[#233a24] via-[#18291b] to-[#0d1710]',
  'from-[#372447] via-[#251a33] to-[#150f1e]',
  'from-[#463617] via-[#2e2410] to-[#1a1409]',
  'from-[#1d3c3c] via-[#142b2b] to-[#0b1a1a]',
  'from-[#452424] via-[#2e1818] to-[#190e0e]',
]

interface Props {
  philosopher: Philosopher
  /** PC 端卡片位于时间轴左侧还是右侧 */
  side: 'left' | 'right'
}

export default function PhilosopherCard({ philosopher: p, side }: Props) {
  const [open, setOpen] = useState(false)
  const [portraitError, setPortraitError] = useState(false)
  const gradient = AVATAR_GRADIENTS[(p.id - 1) % AVATAR_GRADIENTS.length]

  return (
    <article
      role="button"
      tabIndex={0}
      aria-expanded={open}
      onClick={() => setOpen((v) => !v)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          setOpen((v) => !v)
        }
      }}
      className={cn(
        'group relative cursor-pointer overflow-hidden rounded-2xl border backdrop-blur-sm transition-all duration-300',
        'border-amber-200/15 bg-[#111a2e]/70 hover:border-amber-200/35 hover:bg-[#141f36]/80',
        'hover:shadow-[0_8px_40px_-8px_rgba(201,162,39,0.25)]',
        open && 'border-amber-200/40 bg-[#151f38]/85 shadow-[0_8px_44px_-8px_rgba(201,162,39,0.3)]',
        side === 'left' ? 'md:origin-right' : 'md:origin-left'
      )}
    >
      {/* 顶部微光 */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-300/50 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />

      <div className="p-5 sm:p-6">
        <div className="flex items-start gap-4">
          {/* 头像：本地历史肖像（加载失败时兜底为 emoji 渐变圆） */}
          <div
            className={cn(
              'flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br text-3xl',
              'ring-1 ring-amber-200/25 shadow-[inset_0_2px_10px_rgba(255,235,180,0.12),0_4px_14px_rgba(0,0,0,0.45)]',
              gradient
            )}
          >
            {p.portrait && !portraitError ? (
              <img
                src={p.portrait}
                alt={`${p.name}肖像`}
                loading="lazy"
                draggable={false}
                onError={() => setPortraitError(true)}
                className="h-full w-full object-cover sepia-[0.22] contrast-[0.96]"
              />
            ) : (
              <span className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]">{p.emoji}</span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h3 className="font-display text-xl font-semibold tracking-wide text-amber-50">
                {p.name}
              </h3>
              <span className="text-xs italic tracking-wide text-amber-100/45">
                {p.foreignName}
              </span>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px]">
              <span className="font-display tracking-widest text-gold">{p.years}</span>
              <span className="text-amber-100/25">·</span>
              <span className="rounded-full border border-amber-200/20 bg-amber-200/5 px-2 py-0.5 tracking-wider text-amber-100/70">
                {p.era}
              </span>
            </div>
          </div>

          <ChevronDown
            className={cn(
              'mt-1 h-4 w-4 shrink-0 text-amber-200/50 transition-transform duration-300',
              open && 'rotate-180 text-amber-200'
            )}
          />
        </div>

        {/* 名言 */}
        <blockquote className="mt-4 border-l-2 border-amber-300/40 pl-3 font-display text-[15px] leading-relaxed text-amber-100/85">
          「{p.quote}」
        </blockquote>

        {/* 手风琴展开：理论要点 */}
        <div
          className={cn(
            'grid transition-all duration-500 ease-in-out',
            open ? 'mt-4 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          )}
        >
          <div className="overflow-hidden">
            <div className="space-y-2.5 border-t border-amber-100/10 pt-4">
              {p.theory.map((point, i) => (
                <p
                  key={i}
                  className="flex gap-2.5 text-sm leading-relaxed text-stone-300/90"
                >
                  <span className="mt-[7px] h-1 w-1 shrink-0 rotate-45 bg-amber-300/70" />
                  {point}
                </p>
              ))}
            </div>
          </div>
        </div>

        {!open && (
          <p className="mt-3 text-right text-[11px] tracking-widest text-amber-100/30 transition-colors group-hover:text-amber-100/50">
            点击展开思想 ›
          </p>
        )}
      </div>
    </article>
  )
}
