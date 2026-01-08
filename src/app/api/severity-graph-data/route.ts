import { NextRequest, NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"

interface GraphDataPoint {
  date: string
  timestamp: string
  severity: number
  severityLabel: "Normal" | "Mild" | "Moderate" | "Severe"
  confidence: number
  pain: number
  stiffness: number
  function: number
  quality: number
  sessionId: string
  hasXray: boolean
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const userId = searchParams.get("user_id")
    const period = parseInt(searchParams.get("period") || "30")

    if (!userId) {
      return NextResponse.json({ error: "user_id parameter is required" }, { status: 400 })
    }

    const startDate = new Date()
    startDate.setDate(startDate.getDate() - period)

    const { data: assessments, error } = await supabase
      .from("assessments")
      .select("*")
      .eq("patient_id", userId)
      .gte("created_at", startDate.toISOString())
      .order("created_at", { ascending: true })

    if (error) throw error

    const severityMap: Record<string, number> = {
      "Normal": 0,
      "Mild": 1,
      "Moderate": 2,
      "Severe": 3
    }

    const dataPoints: GraphDataPoint[] = (assessments || []).map((a) => {
      const breakdown = a.data?.breakdown || {}
      const prm = breakdown.prm || {}
      
      return {
        date: new Date(a.created_at).toISOString().split("T")[0],
        timestamp: a.created_at,
        severity: a.data?.severityLevel ?? severityMap[a.prediction] ?? 0,
        severityLabel: a.prediction as any,
        confidence: a.confidence,
        pain: prm.pain ?? 0,
        stiffness: prm.stiffness ?? 0,
        function: prm.function ?? 0,
        quality: prm.quality ?? 0,
        sessionId: a.id,
        hasXray: !!breakdown.xray
      }
    })

    return NextResponse.json({
      success: true,
      userId,
      period,
      dataPoints,
      generatedAt: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Error fetching graph data:", error)
    return NextResponse.json({ error: "Failed to fetch graph data" }, { status: 500 })
  }
}
