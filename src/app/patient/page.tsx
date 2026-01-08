"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Textarea } from "@/components/ui/textarea"
import { Activity, Mic, Square, Upload, Loader2, TrendingUp, Home, ChevronLeft, AlertCircle, ImageIcon, CheckCircle2, X, FileText } from "lucide-react"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts"
import Image from "next/image"

const formSchema = z.object({
  patientId: z.string().min(1, "Patient ID is required"),
  pain: z.number().min(0).max(10),
  stiffness: z.number().min(0).max(10),
  function: z.number().min(0).max(10),
  quality: z.number().min(0).max(10),
  notes: z.string().optional(),
})

type FormData = z.infer<typeof formSchema>

interface PredictionResult {
  prediction: "Normal" | "Mild" | "Moderate" | "Severe"
  confidence: number
  timestamp: string
  breakdown?: {
    kae: any
    prm: any
    xray: any
  }
}

export default function PatientPage() {
  const [isRecording, setIsRecording] = useState(false)
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null)
  const [recordingTime, setRecordingTime] = useState(0)
  
  const [xrayFile, setXrayFile] = useState<File | null>(null)
  const [xrayPreview, setXrayPreview] = useState<string | null>(null)
  
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [prediction, setPrediction] = useState<PredictionResult | null>(null)
  const [historyData, setHistoryData] = useState<Array<{ date: string; severity: number; label: string }>>([])

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      patientId: "",
      pain: 0,
      stiffness: 0,
      function: 0,
      quality: 0,
      notes: "",
    },
  })

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop()
      }
    }
  }, [])

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      chunksRef.current = []

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data)
        }
      }

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" })
        setAudioBlob(blob)
        stream.getTracks().forEach((track) => track.stop())
      }

      mediaRecorder.start()
      setIsRecording(true)

      intervalRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1)
      }, 1000)
    } catch (error) {
      console.error("Error accessing microphone:", error)
      alert("Unable to access microphone. Please check permissions.")
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop()
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
    }
    setIsRecording(false)
    setRecordingTime(0)
  }

  const handleXrayChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setXrayFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setXrayPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const getSeverityColor = (prediction: string): string => {
    const colors: Record<string, string> = {
      Normal: "#10b981",
      Mild: "#eab308",
      Moderate: "#f97316",
      Severe: "#ef4444",
    }
    return colors[prediction] || "#64748b"
  }

  const onSubmit = async (data: FormData) => {
    if (!xrayFile) {
      alert("Knee X-ray upload is required for a complete integrated assessment.")
      return
    }

    setIsSubmitting(true)

    try {
      // 1. Submit PRM first to get a baseline prediction
      const prmResponse = await fetch("/api/submit/prm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      if (!prmResponse.ok) throw new Error("PRM submission failed")
      const prmResult = await prmResponse.json()

      // 2. Upload & Predict KAE (Audio)
      let kaeResult = { prediction: prmResult.prediction, confidence: 0.6 } // Use PRM as fallback
      if (audioBlob) {
        const audioFormData = new FormData()
        audioFormData.append("audio", audioBlob, "recording.webm")
        audioFormData.append("patientId", data.patientId)

        const audioUploadResponse = await fetch("/api/upload/audio", {
          method: "POST",
          body: audioFormData,
        })

        if (audioUploadResponse.ok) {
          const audioUploadResult = await audioUploadResponse.json()
          const predictKae = await fetch("/api/predict", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              patientId: data.patientId,
              audioFileId: audioUploadResult.fileId,
              prmData: { pain: data.pain, stiffness: data.stiffness, function: data.function, quality: data.quality }
            })
          })
          if (predictKae.ok) kaeResult = await predictKae.json()
        }
      }

      // 3. Upload & Predict X-ray
      const xrayFormData = new FormData()
      xrayFormData.append("xray", xrayFile)
      xrayFormData.append("patientId", data.patientId)

      const xrayUploadResponse = await fetch("/api/upload/xray", {
        method: "POST",
        body: xrayFormData,
      })
      if (!xrayUploadResponse.ok) throw new Error("X-ray upload failed")
      const xrayUploadResult = await xrayUploadResponse.json()

      const xrayPredictResponse = await fetch("/api/predict/xray", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileId: xrayUploadResult.fileId, patientId: data.patientId }),
      })
      if (!xrayPredictResponse.ok) throw new Error("X-ray prediction failed")
      const xrayResult = await xrayPredictResponse.json()

      // 4. Final Integrated Prediction
      const finalPredictResponse = await fetch("/api/predict/final", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: data.patientId,
          kaeResult: { prediction: kaeResult.prediction, confidence: kaeResult.confidence },
          prmResult: { prediction: prmResult.prediction, confidence: prmResult.confidence },
          xrayResult: { prediction: xrayResult.prediction, confidence: xrayResult.confidence }
        }),
      })

      if (!finalPredictResponse.ok) throw new Error("Final prediction failed")
      const finalResult = await finalPredictResponse.json()

      setPrediction({
        prediction: finalResult.final_prediction,
        confidence: finalResult.confidence,
        timestamp: finalResult.timestamp,
        breakdown: finalResult.breakdown
      })

      const newEntry = {
        date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        severity: finalResult.severityLevel,
        label: finalResult.final_prediction,
      }
      setHistoryData((prev) => [...prev, newEntry])
    } catch (error) {
      console.error("Error in assessment flow:", error)
      alert("An error occurred during assessment. Please check your connections and try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen relative bg-slate-50">
      <div 
        className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none bg-cover bg-center"
        style={{ 
          backgroundImage: "url('https://images.unsplash.com/photo-1576086213369-97a306d36557?auto=format&fit=crop&q=80&w=2000')",
        }}
      />
      
      <div className="relative z-10 flex flex-col min-h-screen">
        <header className="border-b bg-white/80 backdrop-blur-md sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4 flex justify-between items-center">
            <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <Activity className="h-8 w-8 text-primary" />
              <span className="text-2xl font-bold text-primary tracking-tight">OA Assessment</span>
            </Link>
            <div className="flex gap-3">
              <Link href="/">
                <Button variant="ghost" className="gap-2">
                  <Home className="h-4 w-4" />
                  Home
                </Button>
              </Link>
              <Link href="/clinician">
                <Button variant="outline" className="gap-2">
                  <Activity className="h-4 w-4" />
                  Clinician Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-grow container mx-auto px-4 py-8 max-w-6xl">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-slate-900 mb-2">Integrated OA Assessment</h1>
            <p className="text-slate-600">Combine KAE, PRM, and X-ray analysis for a comprehensive diagnosis</p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            <div className="space-y-8">
              {/* X-Ray Upload Section */}
              <Card className="overflow-hidden border-2 border-primary/20">
                <CardHeader className="bg-primary/5 border-b">
                  <CardTitle className="flex items-center gap-2">
                    <ImageIcon className="h-5 w-5 text-primary" />
                    Knee X-ray Upload
                  </CardTitle>
                  <CardDescription>Upload or capture a clear knee X-ray image (JPG/PNG)</CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    {!xrayPreview ? (
                      <div 
                        onClick={() => fileInputRef.current?.click()}
                        className="flex flex-col items-center justify-center p-12 border-2 border-dashed rounded-xl bg-slate-50 transition-all hover:bg-slate-100/80 cursor-pointer border-primary/30"
                      >
                        <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                          <Upload className="h-8 w-8 text-primary" />
                        </div>
                        <p className="text-lg font-semibold text-slate-900">Choose X-ray Image</p>
                        <p className="text-sm text-slate-500 mt-1">Supports JPG, PNG up to 10MB</p>
                        <input 
                          type="file" 
                          ref={fileInputRef} 
                          onChange={handleXrayChange} 
                          accept="image/*" 
                          className="hidden" 
                        />
                      </div>
                    ) : (
                      <div className="relative rounded-xl overflow-hidden border-2 border-slate-200 aspect-video bg-black">
                        <Image 
                          src={xrayPreview} 
                          alt="X-ray Preview" 
                          fill 
                          className="object-contain"
                        />
                        <Button 
                          onClick={() => { setXrayFile(null); setXrayPreview(null); }}
                          variant="destructive" 
                          size="icon" 
                          className="absolute top-2 right-2 rounded-full h-8 w-8"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                        <div className="absolute bottom-0 left-0 right-0 bg-black/60 backdrop-blur-sm p-3 flex items-center gap-2 text-white">
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                          <span className="text-xs font-medium truncate">{xrayFile?.name}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* KAE Section */}
              <Card className="overflow-hidden border-2">
                <CardHeader className="bg-slate-50/50 border-b">
                  <CardTitle className="flex items-center gap-2">
                    <Mic className="h-5 w-5 text-primary" />
                    Knee Acoustic Emissions (KAE)
                  </CardTitle>
                  <CardDescription>Record sounds from your knee during movement</CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="flex flex-col items-center justify-center p-10 border-2 border-dashed rounded-xl bg-slate-50 transition-colors hover:bg-slate-100/50">
                    {!isRecording && !audioBlob && (
                      <Button onClick={startRecording} size="lg" className="gap-2 h-16 px-8 text-lg rounded-full shadow-lg hover:shadow-xl transition-all">
                        <Mic className="h-6 w-6" />
                        Start Recording
                      </Button>
                    )}

                    {isRecording && (
                      <div className="flex flex-col items-center gap-6">
                        <div className="flex items-center gap-4 bg-white px-6 py-3 rounded-full shadow-inner border">
                          <div className="h-4 w-4 bg-red-500 rounded-full animate-ping" />
                          <span className="text-3xl font-mono font-bold text-slate-800">
                            {Math.floor(recordingTime / 60)}:{(recordingTime % 60).toString().padStart(2, "0")}
                          </span>
                        </div>
                        <Button onClick={stopRecording} variant="destructive" size="lg" className="gap-2 h-14 px-8 rounded-full shadow-lg">
                          <Square className="h-5 w-5 fill-current" />
                          Stop Recording
                        </Button>
                      </div>
                    )}

                    {!isRecording && audioBlob && (
                      <div className="flex flex-col items-center gap-4">
                        <div className="flex items-center gap-2 text-emerald-600 bg-emerald-50 px-4 py-2 rounded-full border border-emerald-100">
                          <CheckCircle2 className="h-5 w-5" />
                          <span className="font-semibold text-sm uppercase tracking-wider">Audio Captured</span>
                        </div>
                        <div className="flex gap-3">
                          <Button onClick={() => setAudioBlob(null)} variant="outline" size="sm" className="rounded-full">
                            Record Again
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* PRM Section */}
              <Card className="border-2">
                <CardHeader className="bg-slate-50/50 border-b">
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5 text-primary" />
                    Health Questionnaire (PRM)
                  </CardTitle>
                  <CardDescription>Rate your symptoms on a scale from 0 to 10</CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                      <FormField
                        control={form.control}
                        name="patientId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-base font-semibold">Patient ID</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g. P12345" className="h-12 text-lg" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="space-y-10">
                        {[
                          { name: "pain", label: "Pain Level", sub: "0 = No Pain, 10 = Extreme Pain" },
                          { name: "stiffness", label: "Stiffness", sub: "0 = None, 10 = Extreme Stiffness" },
                          { name: "function", label: "Physical Function", sub: "0 = Normal, 10 = Severely Limited" },
                          { name: "quality", label: "Quality of Life Impact", sub: "0 = No Impact, 10 = Severe Impact" },
                        ].map((item) => (
                          <FormField
                            key={item.name}
                            control={form.control}
                            name={item.name as any}
                            render={({ field }) => (
                              <FormItem className="space-y-4">
                                <div className="flex justify-between items-end">
                                  <div>
                                    <FormLabel className="text-base font-semibold">{item.label}</FormLabel>
                                    <FormDescription>{item.sub}</FormDescription>
                                  </div>
                                  <div className="text-3xl font-black text-primary w-12 text-right">{field.value}</div>
                                </div>
                                <FormControl>
                                  <Slider
                                    min={0}
                                    max={10}
                                    step={1}
                                    value={[field.value]}
                                    onValueChange={(vals) => field.onChange(vals[0])}
                                    className="py-4"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        ))}
                      </div>

                      <FormField
                        control={form.control}
                        name="notes"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-base font-semibold">Additional Observations</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Describe any specific movements that trigger pain..." 
                                className="min-h-[120px] text-base resize-none" 
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="pt-4">
                        {!xrayFile && (
                          <div className="flex items-center gap-2 p-4 mb-6 bg-amber-50 border border-amber-200 rounded-lg text-amber-800 text-sm">
                            <AlertCircle className="h-5 w-5 shrink-0" />
                            <p>Knee X-ray is required for the final integrated severity analysis.</p>
                          </div>
                        )}
                        <Button 
                          type="submit" 
                          className="w-full h-16 text-xl font-bold shadow-xl rounded-xl transition-all hover:scale-[1.01] active:scale-[0.99]" 
                          disabled={isSubmitting || !xrayFile}
                        >
                          {isSubmitting ? (
                            <div className="flex items-center gap-3">
                              <Loader2 className="h-6 w-6 animate-spin" />
                              <span>Processing Integrated Analysis...</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-3">
                              <TrendingUp className="h-6 w-6" />
                              <span>Generate Final OA Diagnosis</span>
                            </div>
                          )}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-8 lg:h-fit">
              {prediction ? (
                <Card className="border-2 shadow-xl overflow-hidden animate-in fade-in slide-in-from-right-8 duration-700">
                  <CardHeader className="bg-primary text-primary-foreground relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12">
                      <Activity className="h-24 w-24" />
                    </div>
                    <CardTitle className="flex items-center gap-2 relative z-10">
                      <CheckCircle2 className="h-6 w-6" />
                      Final Integrated OA Report
                    </CardTitle>
                    <CardDescription className="text-primary-foreground/80 relative z-10">
                      Combined analysis of X-ray, KAE, and PRM data
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-8 space-y-8 bg-gradient-to-b from-white to-slate-50/50">
                    <div className="text-center space-y-6">
                      <div className="relative inline-block">
                        <div 
                          className="px-12 py-6 rounded-3xl text-white text-4xl font-black shadow-lg tracking-tight border-b-4 border-black/20"
                          style={{ backgroundColor: getSeverityColor(prediction.prediction) }}
                        >
                          {prediction.prediction}
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="text-slate-500 font-medium uppercase tracking-widest text-[10px]">Diagnostic Confidence Score</div>
                        <div className="text-3xl font-black text-slate-900">
                          {(prediction.confidence * 100).toFixed(0)}%
                        </div>
                        <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden max-w-[240px] mx-auto">
                          <div 
                            className="h-full bg-primary transition-all duration-1000" 
                            style={{ width: `${prediction.confidence * 100}%` }} 
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4 pt-4 border-t">
                      <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                        <Activity className="h-4 w-4 text-primary" />
                        Analysis Breakdown
                      </h3>
                      <div className="grid grid-cols-3 gap-3">
                        <div className="p-3 bg-white rounded-xl border-2 border-slate-100 shadow-sm transition-all hover:border-primary/30">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">X-Ray (50%)</p>
                          <p className="font-bold text-slate-800 mt-1">{prediction.breakdown?.xray?.prediction}</p>
                        </div>
                        <div className="p-3 bg-white rounded-xl border-2 border-slate-100 shadow-sm transition-all hover:border-primary/30">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">KAE (25%)</p>
                          <p className="font-bold text-slate-800 mt-1">{prediction.breakdown?.kae?.prediction}</p>
                        </div>
                        <div className="p-3 bg-white rounded-xl border-2 border-slate-100 shadow-sm transition-all hover:border-primary/30">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">PRM (25%)</p>
                          <p className="font-bold text-slate-800 mt-1">{prediction.breakdown?.prm?.prediction || "Normal"}</p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-6 border-t">
                      <div className="flex justify-between items-center text-xs">
                        <div className="flex flex-col">
                          <span className="text-slate-400 font-medium uppercase tracking-widest">Report ID</span>
                          <span className="font-mono text-slate-600">#{Math.random().toString(36).substr(2, 9).toUpperCase()}</span>
                        </div>
                        <div className="flex flex-col text-right">
                          <span className="text-slate-400 font-medium uppercase tracking-widest">Date Generated</span>
                          <span className="font-medium text-slate-700">{new Date(prediction.timestamp).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card className="bg-blue-600 text-white border-0 shadow-xl">
                  <CardHeader>
                    <CardTitle className="text-2xl font-bold">How to Proceed</CardTitle>
                    <CardDescription className="text-blue-100">
                      Complete all inputs for a final diagnosis
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {[
                      { step: 1, text: "Upload a recent X-ray of the affected knee joint.", icon: ImageIcon },
                      { step: 2, text: "Attach sensors or position device for KAE recording.", icon: Mic },
                      { step: 3, text: "Perform 3 slow squats during the recording.", icon: Activity },
                      { step: 4, text: "Provide details on pain and functional levels.", icon: FileText },
                      { step: 5, text: "Get an integrated AI severity score.", icon: CheckCircle2 },
                    ].map((item) => (
                      <div key={item.step} className="flex gap-4 items-start">
                        <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                          <item.icon className="h-5 w-5 text-white" />
                        </div>
                        <div className="pt-0.5">
                          <p className="text-xs font-bold text-blue-200 uppercase tracking-wider mb-0.5">Step {item.step}</p>
                          <p className="font-medium text-sm leading-relaxed">{item.text}</p>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}

              {historyData.length > 0 && (
                <Card className="border-2">
                  <CardHeader className="border-b bg-slate-50/50">
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="h-5 w-5 text-primary" />
                      Integrated Severity Trend
                    </CardTitle>
                    <CardDescription>Visualizing your final diagnosis progress</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-8">
                    <div className="h-[320px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={historyData} margin={{ left: -20, right: 10, top: 10, bottom: 10 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                          <XAxis 
                            dataKey="date" 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{ fill: '#94a3b8', fontSize: 11 }}
                            dy={10}
                          />
                          <YAxis 
                            domain={[0, 3]} 
                            ticks={[0, 1, 2, 3]} 
                            tickFormatter={(v) => ["Normal", "Mild", "Mod", "Sev"][v]}
                            axisLine={false} 
                            tickLine={false}
                            tick={{ fill: '#64748b', fontSize: 10, fontWeight: 700 }}
                          />
                          <Tooltip
                            content={({ active, payload }) => {
                              if (active && payload && payload[0]) {
                                return (
                                  <div className="bg-white p-3 border-2 rounded-xl shadow-xl border-slate-100">
                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">
                                      {payload[0].payload.date}
                                    </p>
                                    <p className="font-black text-primary text-lg">
                                      {payload[0].payload.label}
                                    </p>
                                  </div>
                                )
                              }
                              return null
                            }}
                          />
                          <Line
                            type="monotone"
                            dataKey="severity"
                            stroke="hsl(var(--primary))"
                            strokeWidth={4}
                            dot={{ fill: "hsl(var(--primary))", r: 5, strokeWidth: 3, stroke: "#fff" }}
                            activeDot={{ r: 7, strokeWidth: 0 }}
                            animationDuration={1000}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </main>

        <footer className="mt-12 py-8 border-t bg-white">
          <div className="container mx-auto px-4 text-center text-slate-400 text-sm">
            &copy; 2024 AI Knee Assessment System. Integrated Diagnostic Platform - CDSS v3.0
          </div>
        </footer>
      </div>
    </div>
  )
}
