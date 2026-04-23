import { put } from "@vercel/blob"

export async function POST(req: Request) {
  try {
    const formData = await req.formData()
    const file = formData.get("file")

    if (!file || !(file instanceof File)) {
      return Response.json({ error: "missing_file" }, { status: 400 })
    }

    const blob = await put(file.name, file, {
      access: "private",
      addRandomSuffix: true,
    })

    return Response.json({ url: blob.url })
  } catch (err) {
    const message = err instanceof Error ? err.message : "unknown_error"
    return Response.json({ error: "upload_failed", message }, { status: 500 })
  }
}

