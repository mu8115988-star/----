import {
  Blob,
  DoodleArrow,
  DoodleBook,
  DoodleCushion,
  DoodleDots,
  DoodleFrame,
  DoodleLamp,
  DoodleMug,
  DoodlePillow,
  DoodlePlant,
  DoodleSpark,
  DoodleStar,
  DoodleUnderline,
  DoodleVase,
} from "./doodles"

export function HeroCanvas() {
  return (
    <section className="relative mx-auto px-6 pb-12 pt-4 md:px-12">
      <div className="relative overflow-hidden rounded-[40px] border-2 border-primary bg-card px-6 py-16 md:px-16 md:py-20">
        {/* 背景有机色块 */}
        <Blob
          className="absolute -left-6 top-20 h-56 w-56 md:h-72 md:w-72"
          color="var(--lilac)"
          variant={1}
        />
        <Blob
          className="absolute right-10 top-10 h-48 w-56 md:h-64 md:w-72"
          color="var(--blush)"
          variant={2}
        />
        <Blob
          className="absolute right-0 bottom-0 h-60 w-72 md:h-80 md:w-96"
          color="var(--mint)"
          variant={3}
        />
        <Blob
          className="absolute left-20 bottom-0 h-48 w-56 md:h-60 md:w-72"
          color="var(--butter)"
          variant={4}
        />
        <Blob
          className="absolute left-1/2 top-0 h-40 w-48 -translate-x-1/2 md:h-52 md:w-64"
          color="var(--sky)"
          variant={2}
        />

        {/* 手绘家居插画 散布 */}
        <DoodlePillow className="absolute left-[6%] top-[18%] h-24 w-24 text-primary md:h-28 md:w-28 animate-float" />
        <DoodlePlant className="absolute left-[22%] top-[6%] h-28 w-24 text-primary md:h-32 md:w-28 animate-float [animation-delay:-2s]" />
        <DoodleLamp className="absolute right-[18%] top-[4%] h-28 w-24 text-primary md:h-32 md:w-28 animate-float [animation-delay:-4s]" />
        <DoodleFrame className="absolute right-[6%] top-[20%] h-24 w-24 text-primary md:h-28 md:w-28 animate-float [animation-delay:-1s]" />
        <DoodleCushion className="absolute left-[4%] bottom-[10%] h-24 w-28 text-primary md:h-28 md:w-32 animate-float [animation-delay:-3s]" />
        <DoodleMug className="absolute left-[30%] bottom-[6%] h-28 w-24 text-primary md:h-32 md:w-28 animate-float [animation-delay:-5s]" />
        <DoodleVase className="absolute right-[28%] bottom-[4%] h-28 w-24 text-primary md:h-32 md:w-28 animate-float [animation-delay:-2.5s]" />
        <DoodleBook className="absolute right-[4%] bottom-[10%] h-24 w-28 text-primary md:h-28 md:w-32 animate-float [animation-delay:-1.5s]" />

        {/* 流畅橘色波浪线穿过整个区域 */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox="0 0 1200 600"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0 380 Q200 260 420 330 Q620 400 820 300 Q1000 210 1200 340"
            fill="none"
            stroke="var(--coral)"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path
            d="M0 420 Q180 310 410 380 Q610 450 810 340 Q1010 260 1200 390"
            fill="none"
            stroke="var(--coral)"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.4"
          />
        </svg>

        {/* 装饰小点、星、火花 */}
        <DoodleStar className="absolute left-[40%] top-[14%] h-5 w-5 text-coral animate-wiggle" />
        <DoodleSpark className="absolute right-[36%] top-[22%] h-6 w-6 text-butter" />
        <DoodleDots className="absolute left-[14%] top-[50%] h-14 w-14 text-primary/40" />
        <DoodleSpark className="absolute right-[14%] bottom-[30%] h-5 w-5 text-coral" />

        {/* 中心主标题 */}
        <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center text-center">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border-2 border-primary bg-blush/60 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-primary">
            <span className="h-2 w-2 rounded-full bg-coral" />
            60 秒·3 套配方·无需下载
          </span>

          <h1 className="font-display text-[clamp(3rem,8vw,6rem)] font-normal leading-[0.95] text-balance text-primary">
            焕新
            <span className="relative inline-block px-2">
              你的
              <DoodleUnderline className="absolute -bottom-3 left-0 right-0 h-4 w-full text-coral" />
            </span>
            <br />
            小角落
            <span className="ml-3 inline-block align-middle">
              <DoodleStar className="inline h-12 w-12 animate-wiggle text-coral" />
            </span>
          </h1>

          <p className="mt-8 max-w-xl text-pretty font-sans text-base leading-relaxed text-primary/80 md:text-lg">
            拍下书桌、床角、小飘窗——我们帮你挑出 <span className="font-semibold text-primary">3 套</span>{" "}
            完全不同的 <span className="font-semibold text-primary">暖 / 冷 / 中性</span>{" "}
            配方，附赠可复制的搜索钥匙。
            <br />
            <span className="text-primary/60">不装修、不搬家具、预算 ≤ 200。</span>
          </p>

          <div className="mt-10 flex flex-col items-center gap-4 md:flex-row">
            <a
              href="#studio"
              className="group relative inline-flex items-center gap-3 rounded-full border-2 border-primary bg-primary px-8 py-4 text-base font-semibold text-card shadow-[4px_4px_0_0_var(--primary)] transition-all hover:-translate-y-1 hover:shadow-[7px_7px_0_0_var(--primary)]"
            >
              开始我的焕新
              <svg className="h-4 w-4 transition-transform group-hover:translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <path d="M5 12h14" />
                <path d="M13 5l7 7-7 7" />
              </svg>
            </a>
            <a
              href="#results"
              className="inline-flex items-center gap-2 rounded-full border-2 border-primary bg-card px-6 py-4 text-base font-semibold text-primary shadow-[3px_3px_0_0_var(--primary)] transition hover:-translate-y-0.5"
            >
              先看 3 套示例
            </a>
          </div>

          {/* 引导向下箭头 */}
          <div className="relative mt-12">
            <DoodleArrow className="h-10 w-16 -rotate-90 text-primary/50" />
          </div>
        </div>
      </div>

      {/* 滚动下方的 quote */}
      <div className="relative mx-auto mt-10 flex max-w-4xl flex-wrap items-center justify-center gap-x-8 gap-y-3 text-center font-serif text-sm italic text-primary/70">
        <span className="inline-flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-coral" />
          "不知道买什么颜色" 有解了
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-mint" />
          小红书 / 淘宝关键词一键生成
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-lilac" />
          一个人、一下午、就能搞定
        </span>
      </div>
    </section>
  )
}
