import PhilosopherCard from '@/components/PhilosopherCard'
import { philosophers } from '@/data/philosophers'

/** 时代分节标签（视觉分隔） */
function EraDivider({ label }: { label: string }) {
  return (
    <div className="relative pb-10 md:pb-14">
      {/* 移动端：标签对齐时间轴右侧；PC 端：居中于时间轴 */}
      <div className="pl-16 md:pl-0 md:text-center">
        <div className="inline-flex items-center gap-3">
          <span className="hidden h-px w-10 bg-gradient-to-r from-transparent to-amber-300/50 md:inline-block" />
          <span className="h-1.5 w-1.5 rotate-45 bg-amber-300/80 shadow-[0_0_8px_rgba(232,200,106,0.7)]" />
          <span className="rounded-full border border-amber-200/25 bg-[#141c30]/80 px-5 py-1.5 font-display text-xs tracking-[0.35em] text-gold backdrop-blur-sm">
            {label}
          </span>
          <span className="h-1.5 w-1.5 rotate-45 bg-amber-300/80 shadow-[0_0_8px_rgba(232,200,106,0.7)]" />
          <span className="hidden h-px w-10 bg-gradient-to-l from-transparent to-amber-300/50 md:inline-block" />
        </div>
      </div>
    </div>
  )
}

export default function Timeline() {
  let lastGroup = ''

  return (
    <section className="relative z-10 mx-auto max-w-6xl px-4 pb-24 sm:px-6">
      <div className="relative">
        {/* 时间轴主线：移动端在左，PC 端居中 */}
        <div
          aria-hidden
          className="absolute bottom-0 top-0 left-[30px] w-px bg-gradient-to-b from-transparent via-amber-300/30 to-transparent md:left-1/2 md:-translate-x-1/2"
        />

        {philosophers.map((p, index) => {
          const showDivider = p.group !== lastGroup
          lastGroup = p.group
          const side = index % 2 === 0 ? 'left' : 'right'

          return (
            <div key={p.id}>
              {showDivider && <EraDivider label={p.group} />}

              <div className="relative pb-10 md:grid md:grid-cols-2 md:gap-20 md:pb-14">
                {/* 时间节点 */}
                <div
                  aria-hidden
                  className="absolute left-[30px] top-9 -translate-x-1/2 md:left-1/2"
                >
                  <span className="absolute -inset-2 rounded-full bg-amber-300/10 blur-sm" />
                  <span className="relative block h-2.5 w-2.5 rotate-45 border border-amber-200/80 bg-[#0a0f1c] shadow-[0_0_10px_rgba(232,200,106,0.8)]" />
                </div>

                {/* 连线（PC 端从节点指向卡片） */}
                <div
                  aria-hidden
                  className={
                    side === 'left'
                      ? 'absolute top-[41px] hidden h-px w-10 bg-gradient-to-l from-amber-300/40 to-transparent md:right-1/2 md:block md:translate-x-[-40px]'
                      : 'absolute top-[41px] hidden h-px w-10 bg-gradient-to-r from-amber-300/40 to-transparent md:left-1/2 md:block md:translate-x-[40px]'
                  }
                />

                {/* 卡片：PC 端左右交替；移动端统一在时间轴右侧 */}
                <div
                  className={
                    side === 'left'
                      ? 'ml-16 md:col-start-1 md:ml-0'
                      : 'ml-16 md:col-start-2 md:ml-0'
                  }
                >
                  <PhilosopherCard philosopher={p} side={side} />
                </div>
              </div>
            </div>
          )
        })}

        {/* 时间轴终点 */}
        <div className="relative">
          <div className="absolute left-[30px] top-0 -translate-x-1/2 md:left-1/2">
            <span className="block h-3 w-3 rotate-45 bg-amber-300/90 shadow-[0_0_14px_rgba(232,200,106,0.9)]" />
          </div>
          <p className="ml-16 pt-6 font-display text-sm tracking-[0.3em] text-amber-100/50 md:ml-0 md:text-center">
            — 思考仍在继续 —
          </p>
        </div>
      </div>
    </section>
  )
}
