import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const audioFile = formData.get("audio") as File
    const patientId = formData.get("patientId") as string

    if (!audioFile) {
      return NextResponse.json(
        { error: "No audio file provided" },
        { status: 400 }
      )
    }

    // Simulate processing time
    await new Promise((resolve) => setTimeout(resolve, 500))

    // Mock response - in production, this would upload to storage
    const fileId = `audio_${patientId}_${Date.now()}`
    const fileUrl = `/uploads/${fileId}.webm`

    return NextResponse.json({
      success: true,
      fileId,
      fileUrl,
      fileName: audioFile.name,
      fileSize: audioFile.size,
      uploadedAt: new Date().toISOString(),
      message: "Audio file uploaded successfully",
    })
  } catch (error) {
    console.error("Error uploading audio:", error)
    return NextResponse.json(
      { error: "Failed to upload audio file" },
      { status: 500 }
    )
  }
}
