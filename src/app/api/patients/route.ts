import { NextRequest, NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const severity = searchParams.get("severity")
    const trend = searchParams.get("trend")
    const search = searchParams.get("search")

    let query = supabase.from("patients").select("*")

    if (severity && severity !== "all") {
      query = query.eq("current_severity", severity)
    }

    if (trend && trend !== "all") {
      query = query.eq("trend", trend)
    }

    if (search) {
      query = query.or(`name.ilike.%${search}%,id.ilike.%${search}%`)
    }

    const { data: patients, error } = await query.order("last_assessment", { ascending: false })

    if (error) throw error

    // Fetch all patients for stats
    const { data: allPatients } = await supabase.from("patients").select("current_severity, trend")

    const stats = {
      total: allPatients?.length || 0,
      filtered: patients?.length || 0,
      bySeverity: {
        Normal: allPatients?.filter((p) => p.current_severity === "Normal").length || 0,
        Mild: allPatients?.filter((p) => p.current_severity === "Mild").length || 0,
        Moderate: allPatients?.filter((p) => p.current_severity === "Moderate").length || 0,
        Severe: allPatients?.filter((p) => p.current_severity === "Severe").length || 0,
      },
      byTrend: {
        improving: allPatients?.filter((p) => p.trend === "improving").length || 0,
        stable: allPatients?.filter((p) => p.trend === "stable").length || 0,
        worsening: allPatients?.filter((p) => p.trend === "worsening").length || 0,
      },
    }

    return NextResponse.json({
      success: true,
      patients: patients?.map(p => ({
        ...p,
        currentSeverity: p.current_severity,
        diagnosisDate: p.diagnosis_date,
        lastAssessment: p.last_assessment,
        totalAssessments: p.total_assessments,
        hasXray: p.has_xray
      })),
      stats,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Error fetching patients:", error)
    return NextResponse.json(
      { error: "Failed to fetch patient data" },
      { status: 500 }
    )
  }
}
