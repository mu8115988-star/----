"use client"

import { useState } from "react"
import { Menu, X } from "lucide-react"

const links = [
  { label: "开始焕新", href: "/create/upload" },
  { label: "历史记录", href: "/history" },
  { label: "创作原理", href: "#principle" },
  { label: "案例墙", href: "#gallery" },
]

export function SiteHeader() {
  const [open, setOpen] = useState(false)

  return (
    <header className="relative z-30 flex items-center justify-between px-6 py-6 md:px-12">
      <a href="#" className="flex items-center gap-3 text-primary">
        <span className="relative grid h-11 w-11 place-items-center rounded-full bg-coral text-card shadow-[3px_3px_0_0_var(--primary)]">
          <svg viewBox="0 0 40 40" className="h-6 w-6" aria-hidden="true">
            <path
              d="M8 20 Q8 8 20 8 Q32 8 32 20 Q32 32 20 32 Q8 32 8 20 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <path d="M14 20 L26 20" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M20 14 L20 26" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
          </svg>
        </span>
        <span className="flex flex-col leading-none">
          <span className="font-display text-xl tracking-tight">焕新盒子</span>
          <span className="font-serif text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            Refresh Box
          </span>
        </span>
      </a>

      <nav className="hidden items-center gap-8 md:flex">
        {links.map((link) => (
          <a
            key={link.href}
            href={link.href}
            className="group relative text-sm font-medium text-primary/80 transition hover:text-primary"
          >
            {link.label}
            <span className="absolute -bottom-2 left-1/2 h-0.5 w-0 -translate-x-1/2 rounded-full bg-coral transition-all duration-300 group-hover:w-full" />
          </a>
        ))}
      </nav>

      <div className="flex items-center gap-3">
        <a
          href="/create/upload"
          className="hidden rounded-full border-2 border-primary bg-card px-5 py-2 text-sm font-semibold text-primary shadow-[3px_3px_0_0_var(--primary)] transition-transform hover:-translate-y-0.5 hover:shadow-[5px_5px_0_0_var(--primary)] md:inline-block"
        >
          立刻焕新
        </a>
        <button
          aria-label="菜单"
          onClick={() => setOpen(!open)}
          className="grid h-10 w-10 place-items-center rounded-full border-2 border-primary bg-card md:hidden"
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {open && (
        <div className="absolute left-0 right-0 top-full mx-6 mt-2 rounded-2xl border-2 border-primary bg-card p-4 shadow-[4px_4px_0_0_var(--primary)] md:hidden">
          <ul className="flex flex-col gap-2">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-secondary"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  )
}
