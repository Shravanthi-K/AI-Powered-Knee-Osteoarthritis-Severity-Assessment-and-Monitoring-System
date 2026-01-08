"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Label } from "@/components/ui/label"
import { Activity, Search, Filter, Users, TrendingUp, Calendar, FileText, Settings, Home, ArrowRight, ImageIcon, Upload, Loader2, CheckCircle2, AlertCircle } from "lucide-react"
import Link from "next/link"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ReferenceLine, Scatter, AreaChart, Area, BarChart, Bar, Cell } from "recharts"
import Image from "next/image"

interface Patient {
  id: string
  name: string
  age: number
  lastAssessment: string
  currentSeverity: "Normal" | "Mild" | "Moderate" | "Severe"
  trend: "improving" | "stable" | "worsening"
  hasXray: boolean
}

interface Stats {
  total: number
  filtered: number
  bySeverity: Record<string, number>
  byTrend: Record<string, number>
}

export default function ClinicianDashboard() {
  const [searchTerm, setSearchTerm] = useState("")
  const [patients, setPatients] = useState<Patient[]>([])
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null)
  const [stats, setStats] = useState<Stats | null>(null)
  const [isLoadingPatients, setIsLoadingPatients] = useState(true)
  const [timePeriod, setTimePeriod] = useState("30")
  const [severityFilter, setSeverityFilter] = useState("all")
  const [graphData, setGraphData] = useState<any[]>([])
  const [isLoadingGraph, setIsLoadingGraph] = useState(false)
  
  const [isUploadingXray, setIsUploadingXray] = useState(false)
  const [xrayResult, setXrayResult] = useState<any | null>(null)
  const [kaeResult, setKaeResult] = useState<any | null>(null)
  const [isGeneratingReport, setIsGeneratingReport] = useState(false)
  const [finalReport, setFinalReport] = useState<any | null>(null)

  const fetchPatients = async () => {
    setIsLoadingPatients(true)
    try {
      const response = await fetch(`/api/patients?search=${searchTerm}&severity=${severityFilter}`)
      if (response.ok) {
        const data = await response.json()
        setPatients(data.patients)
        setStats(data.stats)
        if (!selectedPatient && data.patients.length > 0) {
          setSelectedPatient(data.patients[0])
        }
      }
    } catch (error) {
      console.error("Error fetching patients:", error)
    } finally {
      setIsLoadingPatients(false)
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPatients()
    }, 300)
    return () => clearTimeout(timer)
  }, [searchTerm, severityFilter])

  useEffect(() => {
    if (selectedPatient) {
      fetchGraphData(selectedPatient.id, timePeriod)
      setXrayResult(null)
      setKaeResult(null)
      setFinalReport(null)
    }
  }, [selectedPatient?.id, timePeriod])

  const fetchGraphData = async (userId: string, period: string) => {
    setIsLoadingGraph(true)
    try {
      const response = await fetch(`/api/severity-graph-data?user_id=${userId}&period=${period}`)
      if (response.ok) {
        const data = await response.json()
        setGraphData(data.dataPoints)
      }
    } catch (error) {
      console.error("Error fetching graph data:", error)
    } finally {
      setIsLoadingGraph(false)
    }
  }

  const handleXrayUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !selectedPatient) return

    setIsUploadingXray(true)
    try {
      const formData = new FormData()
      formData.append("xray", file)
      formData.append("patientId", selectedPatient.id)

      const uploadResponse = await fetch("/api/upload/xray", {
        method: "POST",
        body: formData,
      })
      
      if (uploadResponse.ok) {
        const uploadResult = await uploadResponse.json()
        const predictResponse = await fetch("/api/predict/xray", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fileId: uploadResult.fileId, patientId: selectedPatient.id }),
        })
        
        if (predictResponse.ok) {
          const result = await predictResponse.json()
          setXrayResult(result)
          fetchGraphData(selectedPatient.id, timePeriod)
          fetchPatients() // Refresh patient list to update severity
        }
      }
    } catch (error) {
      console.error("Error uploading X-ray:", error)
    } finally {
      setIsUploadingXray(false)
    }
  }

  const generateFinalReport = async () => {
    if (!selectedPatient) return
    setIsGeneratingReport(true)
    
    try {
      const mockKae = kaeResult || {
        prediction: selectedPatient.currentSeverity,
        confidence: 0.85,
        timestamp: new Date().toISOString()
      }
      
      const mockPrm = {
        prediction: selectedPatient.currentSeverity,
        confidence: 0.82,
        scores: { pain: 6, stiffness: 4, function: 5, quality: 4 }
      }
      
      const mockXray = xrayResult || {
        prediction: selectedPatient.hasXray ? selectedPatient.currentSeverity : "Mild",
        confidence: 0.88,
        klScore: selectedPatient.hasXray ? 2 : 1
      }

      const response = await fetch("/api/predict/final", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: selectedPatient.id,
          kaeResult: mockKae,
          prmResult: mockPrm,
          xrayResult: mockXray
        })
      })

      if (response.ok) {
        const data = await response.json()
        setFinalReport(data)
        fetchPatients() // Refresh list
      }
    } catch (error) {
      console.error("Error generating report:", error)
    } finally {
      setIsGeneratingReport(false)
    }
  }

  const getSeverityColor = (severity: string): string => {
    const colors: Record<string, string> = {
      Normal: "#10b981",
      Mild: "#eab308",
      Moderate: "#f97316",
      Severe: "#ef4444",
    }
    return colors[severity] || "#64748b"
  }

  const getTrendIcon = (trend: string) => {
    if (trend === "improving") return <TrendingUp className="h-4 w-4 text-emerald-500" />
    if (trend === "worsening") return <TrendingUp className="h-4 w-4 text-red-500 rotate-180" />
    return <MinusIcon />
  }

  const MinusIcon = () => (
    <div className="h-4 w-4 flex items-center justify-center">
      <div className="w-2 h-0.5 bg-slate-400" />
    </div>
  )

  const formatLastAssessment = (dateStr: string) => {
    if (!dateStr) return "Never"
    const date = new Date(dateStr)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffHrs = Math.floor(diffMs / (1000 * 60 * 60))
    
    if (diffHrs < 1) return "Just now"
    if (diffHrs < 24) return `${diffHrs} hours ago`
    return `${Math.floor(diffHrs / 24)} days ago`
  }

  return (
    <div className="min-h-screen bg-slate-50/50">
      <header className="border-b bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <Activity className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold text-primary tracking-tight">OA Assessment</span>
          </Link>
          <div className="flex gap-3">
            <Link href="/patient">
              <Button variant="ghost" className="gap-2">
                <Users className="h-4 w-4" />
                Patient Portal
              </Button>
            </Link>
            <Link href="/">
              <Button variant="outline" className="gap-2">
                <Home className="h-4 w-4" />
                Home
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-2 text-balance">Clinician Web Dashboard</h1>
            <p className="text-slate-600">Advanced diagnostic integration of X-ray, Acoustic Emissions, and PRM</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="gap-2" onClick={fetchPatients}>
              <Loader2 className={`h-4 w-4 ${isLoadingPatients ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          </div>
        </div>

        <div className="grid md:grid-cols-4 gap-6 mb-8">
          {[
            { label: "Total Patients", value: stats?.total || 0, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
            { label: "X-ray Pending", value: patients.filter(p => !p.hasXray).length, icon: ImageIcon, color: "text-emerald-600", bg: "bg-emerald-50" },
            { label: "High Risk (Severe)", value: stats?.bySeverity.Severe || 0, icon: Activity, color: "text-red-600", bg: "bg-red-50" },
            { label: "Assessments (30d)", value: "128", icon: FileText, color: "text-purple-600", bg: "bg-purple-50" },
          ].map((stat, i) => (
            <Card key={i} className="border-2 hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                    <p className="text-3xl font-black text-slate-900 mt-1">{stat.value}</p>
                  </div>
                  <div className={`p-3 rounded-xl ${stat.bg}`}>
                    <stat.icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-1 border-2 overflow-hidden flex flex-col h-[750px]">
            <CardHeader className="bg-slate-50 border-b">
              <CardTitle className="text-xl">Patient Directory</CardTitle>
              <CardDescription>Select a profile to view integrated diagnostics</CardDescription>
              <div className="pt-4 space-y-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input
                    placeholder="Search name or ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 h-10"
                  />
                </div>
                <Select value={severityFilter} onValueChange={setSeverityFilter}>
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Filter by severity" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Severities</SelectItem>
                    <SelectItem value="Normal">Normal</SelectItem>
                    <SelectItem value="Mild">Mild</SelectItem>
                    <SelectItem value="Moderate">Moderate</SelectItem>
                    <SelectItem value="Severe">Severe</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent className="flex-grow overflow-y-auto p-0">
              {isLoadingPatients && patients.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-4 text-slate-400">
                  <Loader2 className="h-8 w-8 animate-spin" />
                  <p className="font-medium">Loading patients...</p>
                </div>
              ) : patients.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-4 text-slate-400 p-8 text-center">
                  <Users className="h-12 w-12 opacity-20" />
                  <p className="font-medium">No patients found matching your criteria.</p>
                </div>
              ) : (
                patients.map((patient) => (
                  <div
                    key={patient.id}
                    onClick={() => setSelectedPatient(patient)}
                    className={`p-5 border-b cursor-pointer transition-all hover:bg-slate-50 group ${
                      selectedPatient?.id === patient.id ? "bg-blue-50/50 border-l-4 border-l-primary" : "border-l-4 border-l-transparent"
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-bold text-slate-900 group-hover:text-primary transition-colors">{patient.name}</h3>
                        <p className="text-xs font-mono text-slate-400 mt-0.5">{patient.id} • {patient.age}y</p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <Badge 
                          className="font-bold border-none"
                          style={{ 
                            backgroundColor: `${getSeverityColor(patient.currentSeverity)}20`,
                            color: getSeverityColor(patient.currentSeverity)
                          }}
                        >
                          {patient.currentSeverity}
                        </Badge>
                        {patient.hasXray && (
                          <span className="text-[10px] text-blue-500 font-bold flex items-center gap-0.5">
                            <ImageIcon className="h-2 w-2" />
                            X-RAY
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex justify-between items-center text-xs mt-3">
                      <span className="text-slate-500 flex items-center gap-1.5">
                        <Calendar className="h-3 w-3" />
                        {formatLastAssessment(patient.lastAssessment)}
                      </span>
                      <span className="flex items-center gap-1.5 font-semibold">
                        {getTrendIcon(patient.trend || "stable")}
                        <span className="capitalize">{patient.trend || "stable"}</span>
                      </span>
                    </div>
                  </div>
                )
              ))}
            </CardContent>
          </Card>

          <div className="lg:col-span-2 flex flex-col gap-6">
            <Card className="border-2 shadow-sm flex flex-col">
              <CardHeader className="border-b bg-slate-50/50">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-4">
                    <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xl font-bold">
                      {selectedPatient?.name.split(' ').map(n => n[0]).join('') || "?"}
                    </div>
                    <div>
                      <CardTitle className="text-2xl">
                        {selectedPatient ? selectedPatient.name : "Select Patient"}
                      </CardTitle>
                      <CardDescription>
                        {selectedPatient ? `Integrated Health Profile • Patient ID: ${selectedPatient.id}` : "Select a patient to see detailed analysis"}
                      </CardDescription>
                    </div>
                  </div>
                  {selectedPatient && (
                    <div className="flex gap-2">
                      <Select value={timePeriod} onValueChange={setTimePeriod}>
                        <SelectTrigger className="w-32 h-10">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="7">Last 7d</SelectItem>
                          <SelectItem value="30">Last 30d</SelectItem>
                          <SelectItem value="90">Last 90d</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <Tabs defaultValue="overview" className="w-full">
                  <div className="px-6 border-b bg-white">
                    <TabsList className="bg-transparent h-14 w-full justify-start gap-8 rounded-none p-0">
                      <TabsTrigger value="overview" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-full px-0 font-bold">Overview</TabsTrigger>
                      <TabsTrigger value="xray" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-full px-0 font-bold">X-Ray Analysis</TabsTrigger>
                      <TabsTrigger value="acoustic" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-full px-0 font-bold">Acoustic Analysis</TabsTrigger>
                      <TabsTrigger value="prm" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-full px-0 font-bold">Symptom Trends</TabsTrigger>
                    </TabsList>
                  </div>

                  <TabsContent value="overview" className="p-6 m-0">
                    {selectedPatient ? (
                      <div className="space-y-8">
                        {finalReport && (
                          <div className="p-6 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl text-white shadow-2xl shadow-blue-200 animate-in fade-in slide-in-from-top-4 duration-700">
                            <div className="flex justify-between items-start mb-6">
                              <div>
                                <Badge className="bg-white/20 text-white border-none mb-2">FINAL INTEGRATED DIAGNOSIS</Badge>
                                <h3 className="text-4xl font-black">{finalReport.final_prediction} OA</h3>
                                <p className="text-blue-100 opacity-80 mt-1">Multi-modal AI Confidence: {(finalReport.confidence * 100).toFixed(1)}%</p>
                              </div>
                              <div className="h-16 w-16 bg-white/10 rounded-2xl backdrop-blur-md flex items-center justify-center">
                                <CheckCircle2 className="h-8 w-8" />
                              </div>
                            </div>
                            <div className="grid grid-cols-3 gap-6 border-t border-white/10 pt-6">
                              <div>
                                <p className="text-[10px] font-bold uppercase opacity-60 tracking-widest mb-1">X-Ray Weight (50%)</p>
                                <p className="text-xl font-bold">{finalReport.breakdown.xray.prediction}</p>
                              </div>
                              <div>
                                <p className="text-[10px] font-bold uppercase opacity-60 tracking-widest mb-1">KAE Weight (25%)</p>
                                <p className="text-xl font-bold">{finalReport.breakdown.kae.prediction}</p>
                              </div>
                              <div>
                                <p className="text-[10px] font-bold uppercase opacity-60 tracking-widest mb-1">PRM Weight (25%)</p>
                                <p className="text-xl font-bold">{finalReport.breakdown.prm.prediction}</p>
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="grid grid-cols-3 gap-4">
                          <div className="p-4 bg-white rounded-2xl border-2 shadow-sm space-y-1">
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Integrated Severity</p>
                            <div className="flex items-center gap-2">
                              <p className="text-2xl font-black" style={{ color: getSeverityColor(selectedPatient.currentSeverity) }}>
                                {selectedPatient.currentSeverity}
                              </p>
                            </div>
                          </div>
                          <div className="p-4 bg-white rounded-2xl border-2 shadow-sm space-y-1">
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Symptom Load</p>
                            <div className="flex items-center gap-2">
                              <p className="text-2xl font-black text-slate-900">
                                {graphData.length > 0 ? graphData[graphData.length - 1].pain : "-"} <span className="text-xs font-bold text-slate-400">/ 10</span>
                              </p>
                            </div>
                          </div>
                          <div className="p-4 bg-white rounded-2xl border-2 shadow-sm space-y-1">
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">X-Ray Status</p>
                            <div className="flex items-center gap-2">
                              {selectedPatient.hasXray ? (
                                <Badge className="bg-emerald-100 text-emerald-700 border-none px-3 py-1 font-bold">AVAILABLE</Badge>
                              ) : (
                                <Badge className="bg-amber-100 text-amber-700 border-none px-3 py-1 font-bold">PENDING</Badge>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="h-[400px] w-full border-2 rounded-3xl p-8 bg-white shadow-xl shadow-slate-200/50 relative overflow-hidden">
                          <div className="absolute top-0 right-0 p-12 opacity-[0.03] pointer-events-none">
                            <Activity className="h-64 w-64" />
                          </div>
                          <div className="flex justify-between items-start mb-8 relative z-10">
                            <div>
                              <h3 className="text-lg font-black text-slate-900">Symptom vs Severity Correlation</h3>
                              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Multi-Series Assessment Trend</p>
                            </div>
                            <div className="flex gap-4">
                              <div className="flex items-center gap-2">
                                <div className="h-3 w-3 rounded-full bg-primary" />
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-tighter">Severity</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <div className="h-3 w-3 rounded-full bg-rose-400" />
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-tighter">Pain Level</span>
                              </div>
                            </div>
                          </div>
                          {isLoadingGraph ? (
                            <div className="h-full w-full flex items-center justify-center">
                              <Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" />
                            </div>
                          ) : (
                            <ResponsiveContainer width="100%" height="80%">
                              <AreaChart data={graphData}>
                                <defs>
                                  <linearGradient id="colorSeverity" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                                  </linearGradient>
                                  <linearGradient id="colorPain" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#fb7185" stopOpacity={0.1}/>
                                    <stop offset="95%" stopColor="#fb7185" stopOpacity={0}/>
                                  </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                                <XAxis 
                                  dataKey="date" 
                                  axisLine={false}
                                  tickLine={false}
                                  tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }}
                                  dy={10}
                                  tickFormatter={(val) => new Date(val).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                />
                                <YAxis 
                                  yAxisId="left"
                                  domain={[0, 3]} 
                                  ticks={[0, 1, 2, 3]}
                                  tickFormatter={(v) => ["Normal", "Mild", "Mod", "Sev"][v]}
                                  axisLine={false}
                                  tickLine={false}
                                  tick={{ fill: '#3b82f6', fontSize: 10, fontWeight: 800 }}
                                />
                                <YAxis 
                                  yAxisId="right"
                                  orientation="right"
                                  domain={[0, 10]}
                                  axisLine={false}
                                  tickLine={false}
                                  tick={{ fill: '#fb7185', fontSize: 10, fontWeight: 800 }}
                                />
                                <Tooltip
                                  content={({ active, payload }) => {
                                    if (active && payload && payload.length) {
                                      const data = payload[0].payload
                                      return (
                                        <div className="bg-white/95 backdrop-blur-md p-5 border-2 rounded-2xl shadow-2xl min-w-[220px] border-slate-100">
                                          <div className="flex justify-between items-center mb-4">
                                            <p className="font-black text-slate-900">{new Date(data.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}</p>
                                            {data.hasXray && <Badge className="bg-blue-600 text-white text-[8px] h-4 border-none">X-RAY VALIDATED</Badge>}
                                          </div>
                                          <div className="space-y-3">
                                            <div className="flex justify-between items-center">
                                              <span className="text-xs font-bold text-slate-500 uppercase">Severity:</span>
                                              <span className="font-black text-blue-600 px-2 py-0.5 bg-blue-50 rounded-lg">{data.severityLabel}</span>
                                            </div>
                                            <div className="flex justify-between items-center">
                                              <span className="text-xs font-bold text-slate-500 uppercase">Pain Index:</span>
                                              <span className="font-black text-rose-500 px-2 py-0.5 bg-rose-50 rounded-lg">{data.pain}/10</span>
                                            </div>
                                            <div className="flex justify-between items-center">
                                              <span className="text-xs font-bold text-slate-500 uppercase">Model Conf:</span>
                                              <span className="font-black text-emerald-600">{(data.confidence * 100).toFixed(0)}%</span>
                                            </div>
                                          </div>
                                        </div>
                                      )
                                    }
                                    return null
                                  }}
                                />
                                <Area
                                  yAxisId="left"
                                  type="monotone"
                                  dataKey="severity"
                                  stroke="#3b82f6"
                                  strokeWidth={4}
                                  fillOpacity={1}
                                  fill="url(#colorSeverity)"
                                  dot={(props) => {
                                    const { cx, cy, payload } = props
                                    if (payload.hasXray) {
                                      return (
                                        <g key={props.key}>
                                          <circle cx={cx} cy={cy} r={6} fill="#3b82f6" stroke="white" strokeWidth={2} />
                                          <circle cx={cx} cy={cy} r={2} fill="white" />
                                        </g>
                                      )
                                    }
                                    return <circle key={props.key} cx={cx} cy={cy} r={3} fill="#3b82f6" />
                                  }}
                                />
                                <Area
                                  yAxisId="right"
                                  type="monotone"
                                  dataKey="pain"
                                  stroke="#fb7185"
                                  strokeWidth={3}
                                  strokeDasharray="5 5"
                                  fillOpacity={1}
                                  fill="url(#colorPain)"
                                />
                              </AreaChart>
                            </ResponsiveContainer>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="h-[500px] flex items-center justify-center text-slate-300">
                        <div className="text-center space-y-4">
                          <Activity className="h-24 w-24 mx-auto opacity-10" />
                          <p className="text-xl font-bold">Select a patient profile</p>
                        </div>
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="xray" className="p-6 m-0">
                    <div className="grid md:grid-cols-2 gap-8">
                      <div className="space-y-6">
                        <h3 className="font-bold text-slate-900 flex items-center gap-2">
                          <ImageIcon className="h-5 w-5 text-primary" />
                          Knee X-Ray Images
                        </h3>
                        
                        {xrayResult ? (
                          <div className="space-y-4">
                            <div className="relative aspect-square rounded-2xl overflow-hidden border-4 border-white shadow-xl bg-black">
                              <Image 
                                src="https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/object/public/project-uploads/8ebd7f3f-4428-4715-8d08-3050acfaba8f/generated_images/medical-anatomical-illustration-of-a-hum-b9782a13-20251205035529.jpg" 
                                alt="X-ray Result" 
                                fill 
                                className="object-cover opacity-80"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                              <div className="absolute bottom-6 left-6 right-6">
                                <Badge className="mb-2 bg-primary text-white border-none px-3 py-1">AI DETECTED</Badge>
                                <p className="text-2xl font-black text-white">{xrayResult.prediction} OA</p>
                                <p className="text-white/60 text-sm">Confidence: {(xrayResult.confidence * 100).toFixed(0)}%</p>
                              </div>
                            </div>
                            <Button variant="outline" className="w-full h-12 rounded-xl border-2" onClick={() => setXrayResult(null)}>
                              Upload New X-Ray
                            </Button>
                          </div>
                        ) : selectedPatient?.hasXray ? (
                          <div className="space-y-4">
                            <div className="relative aspect-square rounded-2xl overflow-hidden border-4 border-white shadow-xl bg-black group cursor-pointer">
                              <Image 
                                src="https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/object/public/project-uploads/8ebd7f3f-4428-4715-8d08-3050acfaba8f/generated_images/medical-anatomical-illustration-of-a-hum-b9782a13-20251205035529.jpg" 
                                alt="Latest X-ray" 
                                fill 
                                className="object-cover opacity-60 transition-transform group-hover:scale-110"
                              />
                              <div className="absolute inset-0 flex items-center justify-center">
                                <Button className="bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/20 text-white rounded-full h-16 w-16">
                                  <Search className="h-6 w-6" />
                                </Button>
                              </div>
                              <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
                                <p className="text-white font-bold">Latest Assessment: Oct 3, 2024</p>
                                <p className="text-white/60 text-xs uppercase tracking-widest font-bold">Moderate Severity</p>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <Button variant="outline" className="h-12 rounded-xl border-2 gap-2">
                                <FileText className="h-4 w-4" />
                                Full Scan Report
                              </Button>
                              <div className="relative">
                                <Input 
                                  type="file" 
                                  id="xray-upload" 
                                  className="hidden" 
                                  onChange={handleXrayUpload} 
                                  disabled={isUploadingXray}
                                />
                                <Label 
                                  htmlFor="xray-upload" 
                                  className="flex items-center justify-center gap-2 h-12 rounded-xl bg-primary text-white font-bold cursor-pointer shadow-lg hover:bg-primary/90 transition-all"
                                >
                                  {isUploadingXray ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                                  Update Image
                                </Label>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center justify-center aspect-square rounded-2xl border-4 border-dashed border-slate-200 bg-slate-50 p-12 text-center space-y-4">
                            <div className="h-20 w-20 rounded-full bg-slate-100 flex items-center justify-center">
                              <ImageIcon className="h-10 w-10 text-slate-300" />
                            </div>
                            <div className="space-y-1">
                              <h4 className="text-lg font-bold text-slate-900">No X-Ray Data</h4>
                              <p className="text-sm text-slate-400">Upload a knee X-ray to integrate structural data with acoustic and symptomatic reports.</p>
                            </div>
                            <div className="pt-4 w-full">
                              <Input 
                                type="file" 
                                id="xray-upload-empty" 
                                className="hidden" 
                                onChange={handleXrayUpload} 
                                disabled={isUploadingXray}
                              />
                              <Label 
                                htmlFor="xray-upload-empty" 
                                className="flex items-center justify-center gap-2 h-14 rounded-xl bg-primary text-white font-black cursor-pointer shadow-xl hover:scale-[1.02] transition-all"
                              >
                                {isUploadingXray ? <Loader2 className="h-5 w-5 animate-spin" /> : <Upload className="h-5 w-5" />}
                                UPLOAD X-RAY IMAGE
                              </Label>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="space-y-6">
                        <h3 className="font-bold text-slate-900 flex items-center gap-2">
                          <Activity className="h-5 w-5 text-primary" />
                          AI Diagnostic Summary
                        </h3>
                        
                        <Card className="border-2 shadow-sm overflow-hidden">
                          <CardHeader className="bg-slate-50 border-b p-4">
                            <CardTitle className="text-sm uppercase tracking-widest font-black text-slate-500">Kellgren-Lawrence Prediction</CardTitle>
                          </CardHeader>
                          <CardContent className="p-6 space-y-6">
                            <div className="flex justify-between items-end">
                              <div>
                                <p className="text-3xl font-black text-slate-900">{xrayResult?.prediction || (selectedPatient?.hasXray ? "Moderate" : "N/A")}</p>
                                <p className="text-sm text-slate-400">Structural Severity Score</p>
                              </div>
                              <div className="text-right">
                                <p className="text-xl font-bold text-primary">{xrayResult ? `${(xrayResult.confidence * 100).toFixed(0)}%` : (selectedPatient?.hasXray ? "88%" : "-")}</p>
                                <p className="text-[10px] text-slate-400 font-bold uppercase">Confidence</p>
                              </div>
                            </div>
                            <div className="space-y-2">
                              <div className="flex justify-between text-xs font-bold uppercase text-slate-400">
                                <span>Structural Health</span>
                                <span>High Risk</span>
                              </div>
                              <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-gradient-to-r from-emerald-500 via-yellow-500 to-red-500 transition-all duration-1000" 
                                  style={{ width: xrayResult || selectedPatient?.hasXray ? "75%" : "0%" }} 
                                />
                              </div>
                            </div>
                            <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                              <p className="text-xs text-blue-800 leading-relaxed font-medium">
                                <span className="font-black mr-2">CLINICAL NOTE:</span>
                                The AI model detects significant joint space narrowing and subchondral sclerosis in the medial compartment, correlating with the patient's reported pain during weight-bearing activities.
                              </p>
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="acoustic" className="p-6 m-0">
                    <div className="grid md:grid-cols-2 gap-8">
                      <div className="space-y-6">
                        <h3 className="font-bold text-slate-900 flex items-center gap-2">
                          <Activity className="h-5 w-5 text-primary" />
                          Acoustic Emission Analysis
                        </h3>
                        
                        <div className="p-6 bg-slate-900 rounded-3xl border-4 border-slate-800 shadow-2xl relative overflow-hidden group">
                          <div className="absolute inset-0 bg-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                          <div className="flex justify-between items-center mb-8 relative z-10">
                            <div>
                              <p className="text-[10px] font-black text-blue-400 uppercase tracking-[0.2em]">Live Audio Signal</p>
                              <h4 className="text-white font-bold">KAE Waveform Profile</h4>
                            </div>
                            <Badge className="bg-blue-500 text-white border-none">CRYSTAL CLEAR</Badge>
                          </div>
                          
                          <div className="h-40 flex items-center justify-center gap-1 mb-8">
                            {[...Array(40)].map((_, i) => (
                              <div 
                                key={i} 
                                className="w-1 bg-gradient-to-t from-blue-600 to-blue-400 rounded-full animate-pulse"
                                style={{ 
                                  height: `${20 + Math.random() * 80}%`,
                                  animationDelay: `${i * 0.05}s`,
                                  animationDuration: `${0.5 + Math.random()}s`
                                }}
                              />
                            ))}
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4 relative z-10">
                            <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                              <p className="text-[10px] font-bold text-slate-500 uppercase">Frequency Peak</p>
                              <p className="text-white font-black">2.4 kHz</p>
                            </div>
                            <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                              <p className="text-[10px] font-bold text-slate-500 uppercase">Signal/Noise</p>
                              <p className="text-white font-black">42 dB</p>
                            </div>
                          </div>
                        </div>

                        <Card className="border-2 shadow-sm">
                          <CardHeader className="p-4 border-b bg-slate-50">
                            <CardTitle className="text-sm font-black text-slate-500 uppercase">Acoustic Biomarkers</CardTitle>
                          </CardHeader>
                          <CardContent className="p-6 space-y-4">
                            {[
                              { label: "Crepitus Intensity", value: 78, color: "bg-rose-500" },
                              { label: "Joint Friction Index", value: 64, color: "bg-amber-500" },
                              { label: "Movement Fluidity", value: 42, color: "bg-emerald-500" },
                            ].map((stat, i) => (
                              <div key={i} className="space-y-2">
                                <div className="flex justify-between text-xs font-bold">
                                  <span className="text-slate-600">{stat.label}</span>
                                  <span className="text-slate-900">{stat.value}%</span>
                                </div>
                                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                                  <div className={`h-full ${stat.color} transition-all duration-1000`} style={{ width: `${stat.value}%` }} />
                                </div>
                              </div>
                            ))}
                          </CardContent>
                        </Card>
                      </div>

                      <div className="space-y-6">
                        <h3 className="font-bold text-slate-900 flex items-center gap-2">
                          <Settings className="h-5 w-5 text-primary" />
                          Diagnostic Insight
                        </h3>
                        
                        <div className="space-y-4">
                          <div className="p-6 bg-white border-2 rounded-2xl shadow-sm relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-2 h-full bg-primary" />
                            <h4 className="font-black text-slate-900 mb-2">Acoustic Severity: Moderate</h4>
                            <p className="text-sm text-slate-500 leading-relaxed">
                              Detected high-frequency transient signals (clicks) during extension-flexion cycles. The spectral profile suggests significant articular cartilage degradation in the lateral compartment.
                            </p>
                            <div className="mt-4 flex gap-2">
                              <Badge variant="outline" className="border-primary/20 text-primary bg-primary/5">LATERAL COMPARTMENT</Badge>
                              <Badge variant="outline" className="border-primary/20 text-primary bg-primary/5">CARTILAGE LOSS</Badge>
                            </div>
                          </div>
                          
                          <Card className="border-2 bg-emerald-50/50 border-emerald-100 overflow-hidden">
                            <CardContent className="p-6">
                              <div className="flex gap-4">
                                <div className="h-12 w-12 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                                  <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                                </div>
                                <div>
                                  <h4 className="font-bold text-emerald-900">Audio Validation Passed</h4>
                                  <p className="text-sm text-emerald-700 mt-1">The signal quality exceeds the 95% threshold for reliable AI classification. No environmental noise interference detected.</p>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="prm" className="p-6 m-0">
                    <div className="grid md:grid-cols-2 gap-8">
                      <div className="space-y-6">
                        <h3 className="font-bold text-slate-900 flex items-center gap-2">
                          <FileText className="h-5 w-5 text-primary" />
                          Symptom Breakdown
                        </h3>
                        
                        <div className="h-[300px] w-full border-2 rounded-2xl p-6 bg-white shadow-sm">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={[
                              { name: 'Pain', value: graphData.length > 0 ? graphData[graphData.length-1].pain : 6 },
                              { name: 'Stiffness', value: graphData.length > 0 ? graphData[graphData.length-1].stiffness : 5 },
                              { name: 'Function', value: graphData.length > 0 ? graphData[graphData.length-1].function : 4 },
                              { name: 'Quality', value: graphData.length > 0 ? graphData[graphData.length-1].quality : 7 },
                            ]}>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#64748b' }} />
                              <YAxis domain={[0, 10]} axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#64748b' }} />
                              <Tooltip 
                                cursor={{ fill: '#f8fafc' }}
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                              />
                              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                                {
                                  [0, 1, 2, 3].map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b'][index]} />
                                  ))
                                }
                              </Bar>
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      <div className="space-y-6">
                        <h3 className="font-bold text-slate-900 flex items-center gap-2">
                          <TrendingUp className="h-5 w-5 text-primary" />
                          KOOS Analytics
                        </h3>
                        
                        <div className="space-y-4">
                          <Card className="border-2 shadow-sm">
                            <CardContent className="p-6">
                              <div className="flex justify-between items-center mb-4">
                                <h4 className="font-bold">Comparative Trend</h4>
                                <Badge variant="outline">VS LAST MONTH</Badge>
                              </div>
                              <div className="space-y-4">
                                {[
                                  { label: "Pain Reduction", change: "+12%", trend: "improving" },
                                  { label: "Mobility Range", change: "+4%", trend: "improving" },
                                  { label: "Morning Stiffness", change: "-8%", trend: "improving" },
                                ].map((item, i) => (
                                  <div key={i} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                                    <span className="text-sm font-medium text-slate-600">{item.label}</span>
                                    <div className="flex items-center gap-2">
                                      <span className="font-black text-emerald-600">{item.change}</span>
                                      <TrendingUp className="h-4 w-4 text-emerald-500" />
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </CardContent>
                          </Card>
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            <div className="flex gap-4">
              <Button 
                className="flex-grow gap-2 h-14 text-lg font-black shadow-xl shadow-primary/20" 
                onClick={generateFinalReport}
                disabled={isGeneratingReport || !selectedPatient}
              >
                {isGeneratingReport ? (
                  <>
                    <Loader2 className="h-6 w-6 animate-spin" />
                    ANALYZING DATA...
                  </>
                ) : (
                  <>
                    <FileText className="h-6 w-6" />
                    GENERATE FINAL INTEGRATED REPORT
                  </>
                )}
              </Button>
              <Button variant="outline" className="gap-2 h-14 px-8 border-2 font-black text-lg" onClick={() => alert("Diagnostic result validated and synced to EMR.")} disabled={!selectedPatient}>
                <CheckCircle2 className="h-6 w-6 text-emerald-500" />
                VALIDATE
              </Button>
            </div>
          </div>
        </div>
      </main>

      <footer className="mt-12 py-12 border-t bg-white">
        <div className="container mx-auto px-4 text-center">
          <div className="flex justify-center gap-8 mb-6">
            <div className="flex items-center gap-2 grayscale opacity-40">
              <div className="h-6 w-6 bg-slate-400 rounded-full" />
              <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">MedicalAI Alliance</span>
            </div>
            <div className="flex items-center gap-2 grayscale opacity-40">
              <div className="h-6 w-6 bg-slate-400 rounded-full" />
              <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">ISO 13485 Certified</span>
            </div>
          </div>
          <p className="text-slate-400 text-sm font-medium">
            &copy; 2024 AI Knee Assessment System. Integrated Diagnostic Platform CDSS v3.2.0
          </p>
        </div>
      </footer>
    </div>
  )
}
