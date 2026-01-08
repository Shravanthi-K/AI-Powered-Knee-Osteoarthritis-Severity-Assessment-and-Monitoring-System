import { NextRequest, NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"

interface PRMSubmission {
  patientId: string
  pain: number
  stiffness: number
  function: number
  quality: number
  notes?: string
}

export async function POST(request: NextRequest) {
  try {
    const body: PRMSubmission = await request.json()

    if (!body.patientId) {
      return NextResponse.json({ error: "Patient ID is required" }, { status: 400 })
    }

    const avgSeverity = (body.pain + body.stiffness + body.function + body.quality) / 4
    let prediction: "Normal" | "Mild" | "Moderate" | "Severe"
    if (avgSeverity < 2.5) prediction = "Normal"
    else if (avgSeverity < 5) prediction = "Mild"
    else if (avgSeverity < 7.5) prediction = "Moderate"
    else prediction = "Severe"

    // Upsert patient
    const { data: patient, error: patientError } = await supabase
      .from("patients")
      .upsert({
        id: body.patientId,
        name: `Patient ${body.patientId}`, // Placeholder name if new
        current_severity: prediction,
        last_assessment: new Date().toISOString(),
      }, { onConflict: 'id' })
      .select()
      .single()

    // Increment assessment count
    await supabase.rpc('increment_assessments', { p_id: body.patientId })

    // Save assessment
    const { data: assessment, error: assessmentError } = await supabase
      .from("assessments")
      .insert({
        patient_id: body.patientId,
        type: "prm",
        prediction,
        confidence: 0.8,
        data: {
          pain: body.pain,
          stiffness: body.stiffness,
          function: body.function,
          quality: body.quality,
          notes: body.notes || "",
        }
      })
      .select()
      .single()

    return NextResponse.json({
      success: true,
      submissionId: assessment?.id,
      patientId: body.patientId,
      prediction,
      confidence: 0.8,
      submittedAt: new Date().toISOString(),
      message: "PRM data submitted and saved successfully",
    })
  } catch (error) {
    console.error("Error submitting PRM:", error)
    return NextResponse.json({ error: "Failed to submit PRM data" }, { status: 500 })
  }
}
