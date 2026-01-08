import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("xray") as File
    const patientId = formData.get("patientId") as string

    if (!file || !patientId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    // In a real app, we would save the file to storage (e.g. Supabase Storage)
    // For now, we'll simulate a successful upload and return a mock file ID
    const fileId = `xray_${patientId}_${Date.now()}`

    return NextResponse.json({
      success: true,
      fileId,
      fileName: file.name,
      message: "X-ray uploaded successfully",
    })
  } catch (error) {
    console.error("Error uploading X-ray:", error)
    return NextResponse.json(
      { error: "Failed to upload X-ray" },
      { status: 500 }
    )
  }
}
