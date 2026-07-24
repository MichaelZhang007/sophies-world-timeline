export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-amber-100/10 px-6 py-12 text-center">
      <div className="mb-5 flex items-center justify-center gap-4 text-amber-300/60">
        <span className="h-px w-16 bg-gradient-to-r from-transparent to-amber-300/50" />
        <span className="font-display tracking-[0.4em]">❦</span>
        <span className="h-px w-16 bg-gradient-to-l from-transparent to-amber-300/50" />
      </div>
      <p className="font-display text-sm leading-relaxed text-amber-100/60">
        内容整理自乔斯坦·贾德《苏菲的世界》（Sophie's World），仅供学习交流。
      </p>
      <p className="mt-3 text-[11px] tracking-[0.3em] text-amber-100/30">
        THALES → SARTRE · 2600 YEARS OF WONDER
      </p>
    </footer>
  )
}
