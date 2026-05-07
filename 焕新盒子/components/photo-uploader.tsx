"use client"

import { useRef, useState } from "react"
import { Camera, ImagePlus, RefreshCw, Upload } from "lucide-react"
import { DoodleDots, DoodleSpark } from "./doodles"

interface PhotoUploaderProps {
  photoUrl: string | null
  onChange: (url: string | null) => void
  onUseSample: () => void
  onFileSelected?: (file: File) => void
}

export function PhotoUploader({ photoUrl, onChange, onUseSample, onFileSelected }: PhotoUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [dragOver, setDragOver] = useState(false)

  const handleFile = (file: File) => {
    onFileSelected?.(file)
    const url = URL.createObjectURL(file)
    onChange(url)
  }

  return (
    <div className="relative">
      <label className="mb-3 flex items-center gap-2 font-display text-lg text-primary">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-coral text-card text-sm font-bold">
          1
        </span>
        上传一张角落照片
      </label>
      <p className="mb-4 text-sm text-primary/70">
        书桌 / 飘窗 / 床头都可以，自然光、少滤镜最准。
      </p>

      {!photoUrl ? (
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setDragOver(true)
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDragOver(false)
            const file = e.dataTransfer.files[0]
            if (file) handleFile(file)
          }}
          className={`relative flex min-h-[280px] flex-col items-center justify-center rounded-3xl border-2 border-dashed border-primary bg-secondary/40 p-8 text-center transition ${
            dragOver ? "scale-[1.02] bg-secondary" : ""
          }`}
        >
          <DoodleDots className="absolute left-6 top-6 h-10 w-10 text-primary/30" />
          <DoodleSpark className="absolute right-6 top-8 h-5 w-5 text-coral" />
          <DoodleDots className="absolute right-8 bottom-6 h-10 w-10 text-primary/30" />

          <span className="mb-4 grid h-16 w-16 place-items-center rounded-full border-2 border-primary bg-card shadow-[3px_3px_0_0_var(--primary)]">
            <ImagePlus className="h-7 w-7 text-primary" />
          </span>
          <p className="mb-1 font-display text-xl text-primary">拖拽照片到这里</p>
          <p className="mb-5 text-sm text-primary/60">或点击选择文件 · JPG / PNG / WebP · ≤ 4MB</p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-full border-2 border-primary bg-primary px-5 py-2.5 text-sm font-semibold text-card shadow-[3px_3px_0_0_var(--primary)] transition hover:-translate-y-0.5"
            >
              <Upload className="h-4 w-4" />
              选择文件
            </button>
            <button
              type="button"
              onClick={onUseSample}
              className="inline-flex items-center gap-2 rounded-full border-2 border-primary bg-card px-5 py-2.5 text-sm font-semibold text-primary shadow-[3px_3px_0_0_var(--primary)] transition hover:-translate-y-0.5"
            >
              <Camera className="h-4 w-4" />
              使用示例照片
            </button>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) handleFile(file)
            }}
          />
        </div>
      ) : (
        <div className="group overflow-hidden rounded-3xl border-2 border-primary bg-card shadow-[4px_4px_0_0_var(--primary)]">
          {/* 完整展示图片（不裁切），过高时在视口内限制高度 */}
          <div className="relative flex min-h-[200px] items-center justify-center bg-secondary/30 p-2 sm:p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photoUrl}
              alt="你上传的角落照片"
              className="max-h-[min(72vh,720px)] w-full object-contain"
            />
            <div className="absolute right-3 top-3 flex gap-2 sm:right-4 sm:top-4">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-primary bg-card px-3 py-1.5 text-xs font-semibold text-primary shadow-[2px_2px_0_0_var(--primary)]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                换一张
              </button>
            </div>
          </div>

          {/* 状态条放在图片区域下方，避免遮挡画面 */}
          <div className="flex items-center gap-2 border-t-2 border-primary bg-card px-4 py-3 text-xs font-semibold text-primary">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
            </span>
            <span className="rounded-full border-2 border-primary bg-mint/90 px-3 py-1.5">
              已识别 · 3 种不可移动底色
            </span>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) handleFile(file)
            }}
          />
        </div>
      )}
    </div>
  )
}
