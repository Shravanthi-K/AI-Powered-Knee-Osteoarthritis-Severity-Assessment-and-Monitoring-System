"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Activity, ArrowLeft, Download, Printer, FileText, Calendar, TrendingUp, TrendingDown, Minus, Home, Settings, ExternalLink } from "lucide-react"
import Link from "next/link"
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ReferenceLine, Area, AreaChart } from "recharts"

interface SessionDetail {
  id: string
  date: string
  time: string
  severity: "Normal" | "Mild" | "Moderate" | "Severe"
  severityValue: number
  confidence: number
  pain: number
  stiffness: number
  function: number
  quality: number
  notes: string
  audioFile: string
}

const mockPatientData = {
  P001: {
    id: "P001",
    name: "John Smith",
    age: 58,
    gender: "Male",
    diagnosis: "Knee Osteoarthritis - Right Knee",
    diagnosisDate: "2024-01-15",
    physician: "Dr. Sarah Johnson",
    currentSeverity: "Moderate",
    trend: "improving",
  },
  P002: {
    id: "P002",
    name: "Mary Johnson",
    age: 65,
    gender: "Female",
    diagnosis: "Bilateral Knee OA",
    diagnosisDate: "2023-11-08",
    physician: "Dr. Michael Chen",
    currentSeverity: "Mild",
    trend: "stable",
  },
  P003: {
    id: "P003",
    name: "Robert Williams",
    age: 72,
    gender: "Male",
    diagnosis: "Advanced Knee OA - Left Knee",
    diagnosisDate: "2023-05-22",
    physician: "Dr. Sarah Johnson",
    currentSeverity: "Severe",
    trend: "worsening",
  },
}

const generateSessionHistory = (patientId: string, count: number = 15): SessionDetail[] => {
  const sessions: SessionDetail[] = []
  const severityOptions: Array<"Normal" | "Mild" | "Moderate" | "Severe"> = ["Normal", "Mild", "Moderate", "Severe"]
  const severityValues: Record<string, number> = {
    Normal: 0,
    Mild: 1,
    Moderate: 2,
    Severe: 3,
  }

  for (let i = count - 1; i >= 0; i--) {
    const date = new Date(Date.now() - i * 3 * 24 * 60 * 60 * 1000)
    const severity = severityOptions[Math.floor(Math.random() * severityOptions.length)]
    
    sessions.push({
      id: `${patientId}-S${String(count - i).padStart(3, "0")}`,
      date: date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
      time: date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      severity,
      severityValue: severityValues[severity] + (Math.random() - 0.5) * 0.4,
      confidence: 0.75 + Math.random() * 0.2,
      pain: Math.floor(Math.random() * 11),
      stiffness: Math.floor(Math.random() * 11),
      function: Math.floor(Math.random() * 11),
      quality: Math.floor(Math.random() * 11),
      notes: Math.random() > 0.7 ? "Patient reports increased discomfort during morning hours" : "",
      audioFile: `audio_${patientId}_${i}.webm`,
    })
  }

  return sessions
}

export default function PatientDetailPage({ params }: { params: { patientId: string } }) {
  const patientId = params.patientId
  const patient = mockPatientData[patientId as keyof typeof mockPatientData] || mockPatientData.P001
  const [sessions] = useState<SessionDetail[]>(generateSessionHistory(patientId))

  const getSeverityColor = (severity: string): string => {
    const colors: Record<string, string> = {
      Normal: "#10b981",
      Mild: "#eab308",
      Moderate: "#f97316",
      Severe: "#ef4444",
    }
    return colors[severity] || "#64748b"
  }

  const handleExportPDF = () => {
    alert("Generating comprehensive PDF report...")
  }

  const handlePrint = () => {
    window.print()
  }

  const severityTrendData = sessions.map((session) => ({
    date: session.date,
    severity: session.severityValue,
    label: session.severity,
    confidence: session.confidence,
  }))

  const prmTrendData = sessions.map((session) => ({
    date: session.date,
    Pain: session.pain,
    Stiffness: session.stiffness,
    Function: session.function,
    "Quality Impact": session.quality,
  }))

  const latestSession = sessions[sessions.length - 1]
  const comparisonData = [
    { metric: "Pain", current: latestSession.pain, previous: sessions[sessions.length - 2]?.pain || 0 },
    { metric: "Stiffness", current: latestSession.stiffness, previous: sessions[sessions.length - 2]?.stiffness || 0 },
    { metric: "Function", current: latestSession.function, previous: sessions[sessions.length - 2]?.function || 0 },
    { metric: "QoL Impact", current: latestSession.quality, previous: sessions[sessions.length - 2]?.quality || 0 },
  ]

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b bg-white/80 backdrop-blur-md sticky top-0 z-50 print:hidden">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <Activity className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold text-primary tracking-tight">OA Assessment</span>
          </Link>
          <div className="flex gap-3">
            <Link href="/clinician">
              <Button variant="ghost" className="gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back to Dashboard
              </Button>
            </Link>
            <Button variant="outline" onClick={handlePrint} className="gap-2 border-2">
              <Printer className="h-4 w-4" />
              Print Report
            </Button>
            <Button onClick={handleExportPDF} className="gap-2 shadow-lg shadow-primary/20">
              <Download className="h-4 w-4" />
              Export PDF
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <Card className="mb-8 border-2 shadow-sm overflow-hidden">
          <div className="h-2 bg-primary" />
          <CardContent className="pt-8">
            <div className="flex flex-col md:flex-row justify-between items-start gap-6">
              <div className="flex-grow">
                <div className="flex items-center gap-4 mb-4">
                  <div className="h-16 w-16 rounded-2xl bg-slate-100 flex items-center justify-center text-primary font-black text-2xl">
                    {patient.name.charAt(0)}
                  </div>
                  <div>
                    <h1 className="text-4xl font-black text-slate-900 leading-none">{patient.name}</h1>
                    <p className="text-slate-500 font-mono mt-2 flex items-center gap-2">
                      <Badge variant="outline">{patient.id}</Badge>
                      <span>•</span>
                      <span>{patient.age} years</span>
                      <span>•</span>
                      <span>{patient.gender}</span>
                    </p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Diagnosis</p>
                    <p className="font-bold text-slate-900">{patient.diagnosis}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Date Identified</p>
                    <p className="font-bold text-slate-900">{patient.diagnosisDate}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Attending Physician</p>
                    <p className="font-bold text-slate-900">{patient.physician}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Clinic Reference</p>
                    <p className="font-bold text-slate-900">REF-098823</p>
                  </div>
                </div>
              </div>

              <div className="w-full md:w-auto p-6 bg-slate-50 rounded-2xl border-2 flex flex-col items-center justify-center text-center space-y-4">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Current Severity</p>
                  <div 
                    className="px-6 py-2 rounded-full text-white font-black text-xl shadow-lg"
                    style={{ backgroundColor: getSeverityColor(patient.currentSeverity) }}
                  >
                    {patient.currentSeverity}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-tighter">Status:</span>
                  <span className="text-sm font-black capitalize flex items-center gap-1.5">
                    {patient.trend === "improving" ? <TrendingUp className="h-4 w-4 text-emerald-500" /> : <TrendingDown className="h-4 w-4 text-red-500" />}
                    {patient.trend}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-4 gap-6 mb-8">
          {[
            { label: "Total Sessions", value: sessions.length, icon: Activity, color: "text-blue-600" },
            { label: "Recent Pain", value: `${latestSession.pain}/10`, icon: Activity, color: "text-red-600" },
            { label: "AI Reliability", value: `${Math.round(latestSession.confidence * 100)}%`, icon: TrendingUp, color: "text-emerald-600" },
            { label: "Next Follow-up", value: "Feb 12", icon: Calendar, color: "text-purple-600" },
          ].map((stat, i) => (
            <Card key={i} className="border-2">
              <CardContent className="pt-6">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">{stat.label}</p>
                <div className="flex justify-between items-end">
                  <p className={`text-3xl font-black ${stat.color}`}>{stat.value}</p>
                  <stat.icon className={`h-5 w-5 ${stat.color} opacity-20`} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs defaultValue="severity" className="space-y-8">
          <div className="flex justify-between items-center print:hidden">
            <TabsList className="bg-slate-100 p-1 h-12 rounded-xl border-2">
              <TabsTrigger value="severity" className="rounded-lg font-bold data-[state=active]:shadow-md">Severity Trends</TabsTrigger>
              <TabsTrigger value="prm" className="rounded-lg font-bold data-[state=active]:shadow-md">PRM Analysis</TabsTrigger>
              <TabsTrigger value="sessions" className="rounded-lg font-bold data-[state=active]:shadow-md">Session History</TabsTrigger>
              <TabsTrigger value="comparison" className="rounded-lg font-bold data-[state=active]:shadow-md">Comparison</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="severity" className="animate-in fade-in duration-500">
            <Card className="border-2">
              <CardHeader className="border-b bg-slate-50/50">
                <CardTitle>Severity Progression Analysis</CardTitle>
                <CardDescription>Visualizing CNN-based severity predictions over time</CardDescription>
              </CardHeader>
              <CardContent className="pt-8">
                <div className="h-[450px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={severityTrendData}>
                      <defs>
                        <linearGradient id="colorSeverity" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis 
                        dataKey="date" 
                        tick={{ fill: '#64748b', fontSize: 10, fontWeight: 'bold' }}
                        axisLine={false}
                        tickLine={false}
                        dy={10}
                      />
                      <YAxis 
                        domain={[0, 3]} 
                        ticks={[0, 1, 2, 3]}
                        tick={{ fill: '#64748b', fontSize: 10, fontWeight: 'bold' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        content={({ active, payload }) => {
                          if (active && payload && payload[0]) {
                            const data = payload[0].payload
                            return (
                              <div className="bg-white p-4 border-2 rounded-xl shadow-2xl">
                                <p className="font-black text-slate-900 mb-1" style={{ color: getSeverityColor(data.label) }}>
                                  {data.label}
                                </p>
                                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">{data.date}</p>
                                <div className="mt-3 pt-3 border-t space-y-1">
                                  <div className="flex justify-between gap-6 text-sm">
                                    <span className="text-slate-500 font-medium">Severity:</span>
                                    <span className="font-black">{data.severity.toFixed(2)}</span>
                                  </div>
                                  <div className="flex justify-between gap-6 text-sm">
                                    <span className="text-slate-500 font-medium">Conf:</span>
                                    <span className="font-black">{(data.confidence * 100).toFixed(0)}%</span>
                                  </div>
                                </div>
                              </div>
                            )
                          }
                          return null
                        }}
                      />
                      <ReferenceLine y={0.5} stroke="#10b981" strokeDasharray="5 5" strokeOpacity={0.3} label={{ position: 'right', value: 'MILD', fill: '#10b981', fontSize: 10, fontWeight: 'bold' }} />
                      <ReferenceLine y={1.5} stroke="#eab308" strokeDasharray="5 5" strokeOpacity={0.3} label={{ position: 'right', value: 'MOD', fill: '#eab308', fontSize: 10, fontWeight: 'bold' }} />
                      <ReferenceLine y={2.5} stroke="#ef4444" strokeDasharray="5 5" strokeOpacity={0.3} label={{ position: 'right', value: 'SEV', fill: '#ef4444', fontSize: 10, fontWeight: 'bold' }} />
                      <Area
                        type="monotone"
                        dataKey="severity"
                        stroke="#3b82f6"
                        strokeWidth={4}
                        fillOpacity={1}
                        fill="url(#colorSeverity)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="prm" className="animate-in fade-in duration-500">
            <Card className="border-2">
              <CardHeader className="border-b bg-slate-50/50">
                <CardTitle>KOOS Patient-Reported Measures</CardTitle>
                <CardDescription>Tracking symptom severity via patient feedback</CardDescription>
              </CardHeader>
              <CardContent className="pt-8">
                <div className="h-[450px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={prmTrendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis dataKey="date" tick={{ fontSize: 10, fontWeight: 'bold' }} axisLine={false} tickLine={false} dy={10} />
                      <YAxis domain={[0, 10]} tick={{ fontSize: 10, fontWeight: 'bold' }} axisLine={false} tickLine={false} />
                      <Tooltip />
                      <Legend verticalAlign="top" height={36} iconType="circle" />
                      <Line type="monotone" dataKey="Pain" stroke="#ef4444" strokeWidth={3} dot={false} activeDot={{ r: 8 }} />
                      <Line type="monotone" dataKey="Stiffness" stroke="#f97316" strokeWidth={3} dot={false} activeDot={{ r: 8 }} />
                      <Line type="monotone" dataKey="Function" stroke="#eab308" strokeWidth={3} dot={false} activeDot={{ r: 8 }} />
                      <Line type="monotone" dataKey="Quality Impact" stroke="#8b5cf6" strokeWidth={3} dot={false} activeDot={{ r: 8 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sessions">
            <Card className="border-2">
              <CardContent className="p-0">
                <Table>
                  <TableHeader className="bg-slate-50">
                    <TableRow>
                      <TableHead className="font-black text-[10px] uppercase tracking-widest py-6">ID</TableHead>
                      <TableHead className="font-black text-[10px] uppercase tracking-widest">Assessment Date</TableHead>
                      <TableHead className="font-black text-[10px] uppercase tracking-widest">Severity</TableHead>
                      <TableHead className="font-black text-[10px] uppercase tracking-widest">AI Conf.</TableHead>
                      <TableHead className="font-black text-[10px] uppercase tracking-widest text-center">PRM Scores (P/S/F/Q)</TableHead>
                      <TableHead className="font-black text-[10px] uppercase tracking-widest text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sessions.slice().reverse().map((session) => (
                      <TableRow key={session.id} className="hover:bg-slate-50/50 transition-colors">
                        <TableCell className="font-mono text-[10px] font-bold text-slate-400">{session.id}</TableCell>
                        <TableCell>
                          <div className="font-bold text-slate-900">{session.date}</div>
                          <div className="text-[10px] font-medium text-slate-400">{session.time}</div>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            className="font-black shadow-sm"
                            style={{ backgroundColor: getSeverityColor(session.severity), color: "white" }}
                          >
                            {session.severity}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-black text-slate-900">{(session.confidence * 100).toFixed(0)}%</TableCell>
                        <TableCell className="text-center">
                          <div className="flex justify-center gap-1">
                            {[session.pain, session.stiffness, session.function, session.quality].map((score, i) => (
                              <div key={i} className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center font-black text-xs text-slate-900">
                                {score}
                              </div>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="comparison">
            <div className="grid lg:grid-cols-2 gap-8">
              <Card className="border-2">
                <CardHeader className="bg-slate-50/50 border-b">
                  <CardTitle>Metric Delta Analysis</CardTitle>
                  <CardDescription>Comparing latest results to previous session</CardDescription>
                </CardHeader>
                <CardContent className="pt-8">
                  <div className="h-[350px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={comparisonData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                        <XAxis dataKey="metric" tick={{ fontWeight: 'bold' }} axisLine={false} tickLine={false} />
                        <YAxis domain={[0, 10]} tick={{ fontWeight: 'bold' }} axisLine={false} tickLine={false} />
                        <Tooltip />
                        <Legend iconType="circle" />
                        <Bar dataKey="previous" fill="#cbd5e1" radius={[4, 4, 0, 0]} name="Baseline" />
                        <Bar dataKey="current" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Current" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-2 flex flex-col">
                <CardHeader className="bg-slate-50/50 border-b">
                  <CardTitle>Clinical Interpretation</CardTitle>
                  <CardDescription>Automated insights from trend analysis</CardDescription>
                </CardHeader>
                <CardContent className="pt-8 flex-grow space-y-6">
                  <div className="space-y-4">
                    {comparisonData.map((item) => {
                      const delta = item.current - item.previous
                      return (
                        <div key={item.metric} className="flex justify-between items-center p-4 rounded-xl bg-slate-50 border-2">
                          <span className="font-bold text-slate-700">{item.metric}</span>
                          <div className={`flex items-center gap-2 font-black ${delta < 0 ? "text-emerald-600" : delta > 0 ? "text-red-600" : "text-slate-400"}`}>
                            {delta === 0 ? "No Change" : `${delta > 0 ? "+" : ""}${delta.toFixed(1)}`}
                            {delta < 0 && <TrendingDown className="h-4 w-4" />}
                            {delta > 0 && <TrendingUp className="h-4 w-4" />}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                  <div className="p-6 rounded-2xl bg-blue-600 text-white shadow-xl shadow-blue-200">
                    <h4 className="font-black text-sm uppercase tracking-widest mb-3 flex items-center gap-2">
                      <Settings className="h-4 w-4" />
                      AI Recommendation
                    </h4>
                    <p className="font-bold text-blue-50 leading-relaxed">
                      "Based on the {patient.trend} trend in severity and the stabilized pain levels, continue current treatment protocol. Schedule follow-up imaging if physical function score exceeds 8.0."
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        <div className="mt-12 flex flex-col md:flex-row gap-6 pt-12 border-t print:hidden">
          <Card className="flex-grow border-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Clinician Observations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <textarea 
                className="w-full min-h-[150px] p-4 rounded-xl border-2 bg-slate-50 font-medium text-slate-700 focus:border-primary focus:ring-0 transition-colors"
                placeholder="Enter clinical observations, treatment modifications, or follow-up plans..."
              />
              <div className="mt-4 flex justify-end">
                <Button className="font-bold">Save Observations</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <footer className="mt-12 py-12 bg-white border-t print:hidden">
        <div className="container mx-auto px-4 text-center">
          <p className="text-slate-400 text-sm font-medium">
            &copy; 2024 AI Knee Assessment System • CDSS Version 2.4.0 • HIPAA Compliant Data Storage
          </p>
        </div>
      </footer>
    </div>
  )
}
