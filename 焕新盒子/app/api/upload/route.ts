import { handleUpload, type HandleUploadBody } from "@vercel/blob/client"
import { NextResponse } from "next/server"

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as HandleUploadBody

    const jsonResponse = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async () => {
        // MVP: no auth. If you add auth later, validate here.
        return {
          allowedContentTypes: ["image/jpeg", "image/png", "image/webp"],
          tokenPayload: JSON.stringify({}),
        }
      },
      onUploadCompleted: async () => {
        // No-op for MVP. Could write DB records here.
      },
    })

    return NextResponse.json(jsonResponse)
  } catch (err) {
    const message = err instanceof Error ? err.message : "unknown_error"
    return NextResponse.json({ error: "upload_failed", message }, { status: 500 })
  }
}

