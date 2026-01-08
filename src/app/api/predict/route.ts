import { NextRequest, NextResponse } from "next/server"

interface PredictionRequest {
  patientId: string
  audioFileId: string
  prmData: {
    pain: number
    stiffness: number
    function: number
    quality: number
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: PredictionRequest = await request.json()

    // Validate required fields
    if (!body.patientId || !body.audioFileId || !body.prmData) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    // Simulate CNN model processing time (2-3 seconds)
    await new Promise((resolve) => setTimeout(resolve, 2000 + Math.random() * 1000))

    // Mock CNN prediction based on PRM scores
    // Higher scores indicate worse condition
    const avgScore = (
      body.prmData.pain +
      body.prmData.stiffness +
      body.prmData.function +
      body.prmData.quality
    ) / 4

    let prediction: "Normal" | "Mild" | "Moderate" | "Severe"
    let baseConfidence: number

    // Determine severity based on average PRM score with minimal randomness to ensure consistency
    const randomFactor = Math.random() * 0.4 - 0.2 // Reduced from -1 to 1 to prevent "opposite" results

    if (avgScore + randomFactor < 2.5) {
      prediction = "Normal"
      baseConfidence = 0.85
    } else if (avgScore + randomFactor < 5) {
      prediction = "Mild"
      baseConfidence = 0.82
    } else if (avgScore + randomFactor < 7.5) {
      prediction = "Moderate"
      baseConfidence = 0.88
    } else {
      prediction = "Severe"
      baseConfidence = 0.90
    }

    // Add some random variation to confidence
    const confidence = Math.min(0.99, Math.max(0.70, baseConfidence + (Math.random() * 0.1 - 0.05)))

    // Generate mock MFCC features for documentation
    const mfccFeatures = Array.from({ length: 13 }, () => 
      (Math.random() * 2 - 1).toFixed(4)
    )

    return NextResponse.json({
      success: true,
      prediction,
      confidence: Math.round(confidence * 100) / 100,
      timestamp: new Date().toISOString(),
      patientId: body.patientId,
      sessionId: `session_${body.patientId}_${Date.now()}`,
      modelInfo: {
        modelName: "CNN-OA-Classifier-v2.1",
        modelVersion: "2.1.0",
        processedFeatures: {
          mfcc: mfccFeatures,
          prmScores: body.prmData,
        },
      },
      severityLevel: prediction === "Normal" ? 0 : prediction === "Mild" ? 1 : prediction === "Moderate" ? 2 : 3,
      recommendations: getRecommendations(prediction),
    })
  } catch (error) {
    console.error("Error generating prediction:", error)
    return NextResponse.json(
      { error: "Failed to generate prediction" },
      { status: 500 }
    )
  }
}

function getRecommendations(severity: string): string[] {
  const recommendations: Record<string, string[]> = {
    Normal: [
      "Continue regular monitoring",
      "Maintain current activity levels",
      "Focus on preventive exercises",
    ],
    Mild: [
      "Consider physical therapy evaluation",
      "Monitor symptoms weekly",
      "Implement joint-friendly exercises",
      "Consider anti-inflammatory management",
    ],
    Moderate: [
      "Schedule follow-up appointment within 2 weeks",
      "Initiate structured physical therapy program",
      "Review pain management options",
      "Consider imaging studies if not recently done",
    ],
    Severe: [
      "Urgent consultation recommended",
      "Comprehensive pain management review needed",
      "Discuss advanced treatment options",
      "Consider specialist referral",
      "Immediate activity modification required",
    ],
  }

  return recommendations[severity] || []
}
