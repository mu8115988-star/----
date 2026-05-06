import { NextResponse } from "next/server"
import type { GenerateApiErrorBody, GenerateApiSuccessBody } from "@/lib/generate-api"
import { generateRecipesValidated, validateGenerateBody } from "@/lib/refresh-generate"

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const parsed = validateGenerateBody(body)
    if (!parsed.ok) {
      const err: GenerateApiErrorBody = { error: parsed.error }
      return NextResponse.json(err, { status: 400 })
    }
    const recipes = generateRecipesValidated(parsed.data)
    const ok: GenerateApiSuccessBody = { recipes }
    return NextResponse.json(ok)
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 })
  }
}
