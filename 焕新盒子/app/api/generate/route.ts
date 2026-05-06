import { NextResponse } from "next/server"
import { generateRecipesValidated, validateGenerateBody } from "@/lib/refresh-generate"

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const parsed = validateGenerateBody(body)
    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: 400 })
    }
    const recipes = generateRecipesValidated(parsed.data)
    return NextResponse.json({ recipes })
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 })
  }
}
