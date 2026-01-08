import { NextRequest, NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"

export async function POST(request: NextRequest) {
  try {
    const { patientId, kaeResult, prmResult, xrayResult } = await request.json()

    if (!patientId || !kaeResult || !prmResult || !xrayResult) {
      return NextResponse.json(
        { error: "Missing required results for final assessment" },
        { status: 400 }
      )
    }

    const weights = {
      kae: 0.25,
      prm: 0.25,
      xray: 0.50
    }

    const severityMap: Record<string, number> = {
      "Normal": 0,
      "Mild": 1,
      "Moderate": 2,
      "Severe": 3
    }

    const reverseSeverityMap = ["Normal", "Mild", "Moderate", "Severe"]

    const weightedScore = (
      severityMap[kaeResult.prediction] * weights.kae +
      severityMap[prmResult.prediction] * weights.prm +
      severityMap[xrayResult.prediction] * weights.xray
    )

    const finalSeverityLevel = Math.round(weightedScore)
    const finalPrediction = reverseSeverityMap[finalSeverityLevel]
    
    const finalConfidence = (
      kaeResult.confidence * weights.kae +
      prmResult.confidence * weights.prm +
      xrayResult.confidence * weights.xray
    )

    // Save to assessments table
    const { data: assessment, error: assessmentError } = await supabase
      .from("assessments")
      .insert({
        patient_id: patientId,
        type: "final",
        prediction: finalPrediction,
        confidence: finalConfidence,
        data: {
          breakdown: {
            kae: kaeResult,
            prm: prmResult,
            xray: xrayResult
          },
          severityLevel: finalSeverityLevel
        }
      })
      .select()
      .single()

    // Update patient current severity
    await supabase
      .from("patients")
      .update({
        current_severity: finalPrediction,
        last_assessment: new Date().toISOString()
      })
      .eq("id", patientId)

    return NextResponse.json({
      success: true,
      final_prediction: finalPrediction,
      severityLevel: finalSeverityLevel,
      confidence: Math.round(finalConfidence * 100) / 100,
      timestamp: new Date().toISOString(),
      patientId,
      assessmentId: assessment?.id,
      breakdown: {
        kae: kaeResult,
        prm: prmResult,
        xray: xrayResult
      }
    })
  } catch (error) {
    console.error("Error generating final prediction:", error)
    return NextResponse.json(
      { error: "Failed to generate final prediction" },
      { status: 500 }
    )
  }
}
