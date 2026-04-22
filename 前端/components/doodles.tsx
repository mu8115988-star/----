import type { SVGProps } from "react"

/**
 * 焕新盒子 · 手绘涂鸦插画集
 * 统一描边：深靛蓝 currentColor，风格粗糙自由，类似参考图小狗涂鸦
 */

const stroke = {
  stroke: "currentColor",
  strokeWidth: 2.4,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
}

const line = {
  ...stroke,
  fill: "none",
}

// —————————— 主角插画（家居小物） ——————————

export function DoodlePillow(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 120 120" {...props}>
      <path
        d="M20 30 Q20 18 32 18 L88 18 Q100 18 100 30 L100 90 Q100 102 88 102 L32 102 Q20 102 20 90 Z"
        fill="var(--coral)"
        {...stroke}
      />
      <path d="M32 28 L40 22" {...line} />
      <path d="M88 28 L80 22" {...line} />
      <path d="M32 92 L40 98" {...line} />
      <path d="M88 92 L80 98" {...line} />
      <path d="M38 45 Q60 52 82 45" {...line} />
      <path d="M38 60 Q60 67 82 60" {...line} />
      <path d="M38 75 Q60 82 82 75" {...line} />
    </svg>
  )
}

export function DoodlePlant(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 120 140" {...props}>
      <path d="M60 78 Q48 48 30 42 Q36 58 46 68 Z" fill="var(--mint)" {...stroke} />
      <path d="M60 78 Q72 40 92 38 Q88 58 76 70 Z" fill="var(--mint)" {...stroke} />
      <path d="M60 82 Q58 50 62 22 Q70 48 66 78 Z" fill="var(--mint)" {...stroke} />
      <path
        d="M34 82 L86 82 L80 118 Q80 126 72 126 L48 126 Q40 126 40 118 Z"
        fill="var(--butter)"
        {...stroke}
      />
      <path d="M40 92 L80 92" {...line} />
      <path d="M50 100 L52 114" {...line} />
      <path d="M68 100 L70 114" {...line} />
    </svg>
  )
}

export function DoodleMug(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 120 130" {...props}>
      <path d="M48 22 Q52 14 46 8" {...line} />
      <path d="M60 22 Q66 12 58 4" {...line} />
      <path d="M72 22 Q76 14 70 8" {...line} />
      <path
        d="M28 36 L92 36 L86 106 Q86 118 74 118 L46 118 Q34 118 34 106 Z"
        fill="var(--lilac)"
        {...stroke}
      />
      <path d="M92 54 Q110 54 110 70 Q110 86 92 86" {...line} />
      <path d="M40 50 L80 50" {...line} />
      <circle cx="48" cy="72" r="3" fill="currentColor" />
      <circle cx="62" cy="80" r="3" fill="currentColor" />
      <circle cx="76" cy="68" r="3" fill="currentColor" />
    </svg>
  )
}

export function DoodleLamp(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 120 140" {...props}>
      <path d="M40 18 L80 18 L96 70 L24 70 Z" fill="var(--butter)" {...stroke} />
      <path d="M42 40 L76 40" {...line} />
      <path d="M58 70 L58 106" {...line} />
      <path d="M62 70 L62 106" {...line} />
      <path
        d="M30 122 Q30 106 60 106 Q90 106 90 122 L90 126 L30 126 Z"
        fill="var(--coral)"
        {...stroke}
      />
      <path d="M60 18 L60 6" {...line} />
      <circle cx="60" cy="6" r="4" fill="currentColor" />
      <path d="M12 78 L22 82" {...line} strokeWidth={2} />
      <path d="M108 78 L98 82" {...line} strokeWidth={2} />
      <path d="M60 88 L60 98" {...line} strokeWidth={2} />
    </svg>
  )
}

export function DoodleFrame(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 120 130" {...props}>
      <path d="M18 20 L102 20 L102 110 L18 110 Z" fill="var(--blush)" {...stroke} />
      <path d="M26 28 L94 28 L94 96 L26 96 Z" fill="var(--card)" {...stroke} />
      <circle cx="78" cy="46" r="8" fill="var(--butter)" {...stroke} />
      <path
        d="M26 96 L44 70 L58 84 L76 60 L94 90 L94 96 Z"
        fill="var(--mint)"
        {...stroke}
      />
    </svg>
  )
}

export function DoodleVase(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 120 140" {...props}>
      <path d="M60 70 L60 22" {...line} />
      <path d="M60 20 Q50 10 56 4" {...line} />
      <circle cx="60" cy="22" r="9" fill="var(--coral)" {...stroke} />
      <circle cx="60" cy="22" r="3" fill="currentColor" />
      <path d="M60 40 Q50 42 48 36" {...line} />
      <path d="M60 50 Q72 52 74 46" {...line} />
      <path
        d="M38 74 Q44 70 60 70 Q76 70 82 74 L78 120 Q78 128 70 128 L50 128 Q42 128 42 120 Z"
        fill="var(--sky)"
        {...stroke}
      />
      <path d="M46 88 Q60 94 74 88" {...line} />
    </svg>
  )
}

export function DoodleBook(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 120 130" {...props}>
      <path d="M16 40 L94 40 L98 60 L20 60 Z" fill="var(--lilac)" {...stroke} />
      <path d="M22 62 L104 62 L100 84 L18 84 Z" fill="var(--coral)" {...stroke} />
      <path d="M16 86 L102 86 L98 110 L20 110 Z" fill="var(--mint)" {...stroke} />
      <path d="M30 48 L80 48" {...line} />
      <path d="M36 72 L86 72" {...line} />
      <path d="M32 96 L82 96" {...line} />
    </svg>
  )
}

export function DoodleBrush(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 140 100" {...props}>
      <path d="M10 50 Q30 40 50 50 Q60 54 70 50" {...line} strokeWidth={3} />
      <path d="M68 44 L110 30 L126 46 L112 62 L70 56 Z" fill="var(--butter)" {...stroke} />
      <path
        d="M110 30 L130 12 Q136 8 138 14 Q140 20 134 24 L126 46"
        fill="var(--coral)"
        {...stroke}
      />
      <circle cx="82" cy="50" r="3" fill="currentColor" />
    </svg>
  )
}

export function DoodleCushion(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 120 120" {...props}>
      <ellipse cx="60" cy="62" rx="46" ry="42" fill="var(--mint)" {...stroke} />
      <ellipse cx="60" cy="56" rx="46" ry="42" fill="var(--blush)" {...stroke} />
      <path d="M24 52 Q60 60 96 52" {...line} />
      <path d="M38 38 Q38 28 48 26" {...line} />
      <path d="M72 26 Q82 28 82 38" {...line} />
    </svg>
  )
}

// —————————— 装饰元素 ——————————

export function DoodleSquiggle(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 200 40" {...props}>
      <path
        d="M4 20 Q28 4 52 20 T100 20 T148 20 T196 20"
        {...line}
        strokeWidth={2.2}
      />
    </svg>
  )
}

export function DoodleStar(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 40 40" {...props}>
      <path
        d="M20 4 L24 16 L36 18 L27 26 L30 38 L20 31 L10 38 L13 26 L4 18 L16 16 Z"
        fill="currentColor"
        {...stroke}
        strokeWidth={2}
      />
    </svg>
  )
}

export function DoodleSpark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 40 40" {...props}>
      <path
        d="M20 4 Q22 18 36 20 Q22 22 20 36 Q18 22 4 20 Q18 18 20 4 Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function DoodleHeart(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 40 40" {...props}>
      <path
        d="M20 34 Q4 22 4 14 Q4 6 12 6 Q18 6 20 12 Q22 6 28 6 Q36 6 36 14 Q36 22 20 34 Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function DoodleArrow(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 100 60" {...props}>
      <path d="M4 30 Q40 4 80 30" {...line} />
      <path d="M72 20 L80 30 L70 36" {...line} />
    </svg>
  )
}

export function DoodleDots(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 80 80" {...props}>
      <circle cx="10" cy="10" r="3" fill="currentColor" />
      <circle cx="40" cy="20" r="3" fill="currentColor" />
      <circle cx="20" cy="40" r="3" fill="currentColor" />
      <circle cx="60" cy="40" r="3" fill="currentColor" />
      <circle cx="40" cy="60" r="3" fill="currentColor" />
      <circle cx="70" cy="70" r="3" fill="currentColor" />
    </svg>
  )
}

export function DoodleCircle(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 200 100" {...props}>
      <path
        d="M20 50 Q20 20 100 18 Q182 20 180 52 Q178 82 100 82 Q22 80 22 54"
        {...line}
        strokeWidth={3}
      />
    </svg>
  )
}

export function DoodleUnderline(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 200 20" {...props}>
      <path
        d="M4 12 Q50 2 100 10 Q150 18 196 6"
        {...line}
        strokeWidth={3}
      />
    </svg>
  )
}

// —————————— 大号有机色块（blob 背景） ——————————

export function Blob({
  className,
  color = "var(--lilac)",
  variant = 1,
}: {
  className?: string
  color?: string
  variant?: 1 | 2 | 3 | 4
}) {
  const paths = {
    1: "M120 30 Q180 20 210 70 Q240 130 190 180 Q140 220 80 200 Q20 180 20 110 Q20 50 120 30 Z",
    2: "M80 40 Q160 10 210 60 Q250 120 220 180 Q180 230 110 220 Q30 210 20 140 Q10 70 80 40 Z",
    3: "M110 20 Q200 30 220 90 Q240 160 180 200 Q110 230 50 190 Q10 140 30 80 Q50 20 110 20 Z",
    4: "M90 30 Q170 30 210 80 Q240 140 200 190 Q150 230 80 210 Q20 190 20 120 Q20 50 90 30 Z",
  }
  return (
    <svg viewBox="0 0 260 240" className={className} preserveAspectRatio="none">
      <path d={paths[variant]} fill={color} />
    </svg>
  )
}
