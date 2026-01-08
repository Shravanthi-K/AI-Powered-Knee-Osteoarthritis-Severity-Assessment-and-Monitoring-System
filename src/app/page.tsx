"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Activity, Stethoscope, LineChart, Users } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

export default function Home() {
  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background with knee image */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50/95 via-white/98 to-blue-100/95" />
        <Image
          src="https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/object/public/project-uploads/8ebd7f3f-4428-4715-8d08-3050acfaba8f/generated_images/medical-anatomical-illustration-of-a-hum-b9782a13-20251205035529.jpg"
          alt="Anatomical knee illustration"
          fill
          className="object-cover opacity-10"
          priority
        />
      </div>

      {/* Content */}
      <div className="relative z-10">
        {/* Header */}
        <header className="border-b bg-white/80 backdrop-blur-sm">
          <div className="container mx-auto px-4 py-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Activity className="h-8 w-8 text-primary" />
              <span className="text-2xl font-bold text-primary">OA Assessment</span>
            </div>
            <nav className="flex gap-4">
              <Link href="/patient">
                <Button variant="outline">Patient Portal</Button>
              </Link>
              <Link href="/clinician">
                <Button>Clinician Dashboard</Button>
              </Link>
            </nav>
          </div>
        </header>

        {/* Hero Section */}
        <section className="container mx-auto px-4 py-20 text-center">
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="inline-block px-4 py-2 bg-primary/10 rounded-full text-primary font-semibold text-sm mb-4">
              AI-Powered Knee Health Assessment
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight">
              Integrated OA Assessment with{" "}
              <span className="text-primary">X-Ray AI Analysis</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Advanced knee osteoarthritis detection combining X-ray structural analysis, 
              Acoustic Emissions (KAE), and Patient-Reported Measures (PRM).
            </p>
            <div className="flex gap-4 justify-center pt-4">
              <Link href="/patient">
                <Button size="lg" className="text-lg px-8">
                  <Activity className="mr-2 h-5 w-5" />
                  Start Assessment
                </Button>
              </Link>
              <Link href="/clinician">
                <Button size="lg" variant="outline" className="text-lg px-8">
                  <LineChart className="mr-2 h-5 w-5" />
                  View Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="container mx-auto px-4 py-16">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-white/90 backdrop-blur-sm border-2 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center mb-4">
                  <Activity className="h-6 w-6 text-green-600" />
                </div>
                <CardTitle>Acoustic Emissions</CardTitle>
                <CardDescription>
                  Record knee sounds using connected sensors or smartphone microphone
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-white/90 backdrop-blur-sm border-2 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center mb-4">
                  <Stethoscope className="h-6 w-6 text-blue-600" />
                </div>
                <CardTitle>Patient Reported Measures</CardTitle>
                <CardDescription>
                  Complete KOOS and other validated questionnaires for comprehensive assessment
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-white/90 backdrop-blur-sm border-2 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="h-12 w-12 rounded-full bg-purple-100 flex items-center justify-center mb-4">
                  <LineChart className="h-6 w-6 text-purple-600" />
                </div>
                <CardTitle>Real-Time Graphs</CardTitle>
                <CardDescription>
                  Live severity trends with color-coded zones and interactive tooltips
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-white/90 backdrop-blur-sm border-2 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="h-12 w-12 rounded-full bg-orange-100 flex items-center justify-center mb-4">
                  <Users className="h-6 w-6 text-orange-600" />
                </div>
                <CardTitle>Clinician Dashboard</CardTitle>
                <CardDescription>
                  Monitor patients, track progression, and export comprehensive reports
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </section>

        {/* How It Works */}
        <section className="container mx-auto px-4 py-16">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-4xl font-bold text-center mb-12">How It Works</h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center space-y-4">
                <div className="h-16 w-16 rounded-full bg-primary text-white flex items-center justify-center text-2xl font-bold mx-auto">
                  1
                </div>
                <h3 className="text-xl font-semibold">Record & Submit</h3>
                <p className="text-gray-600">
                  Patients record knee acoustic emissions and complete PRM forms via the mobile-friendly interface
                </p>
              </div>
              <div className="text-center space-y-4">
                <div className="h-16 w-16 rounded-full bg-primary text-white flex items-center justify-center text-2xl font-bold mx-auto">
                  2
                </div>
                <h3 className="text-xl font-semibold">AI Analysis</h3>
                <p className="text-gray-600">
                  CNN model processes MFCC features and PRM scores to predict OA severity with confidence levels
                </p>
              </div>
              <div className="text-center space-y-4">
                <div className="h-16 w-16 rounded-full bg-primary text-white flex items-center justify-center text-2xl font-bold mx-auto">
                  3
                </div>
                <h3 className="text-xl font-semibold">Visualize Results</h3>
                <p className="text-gray-600">
                  Real-time severity graphs update automatically with color-coded zones: Normal, Mild, Moderate, Severe
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="container mx-auto px-4 py-16 mb-16">
          <Card className="bg-gradient-to-r from-primary to-blue-600 text-white border-0 shadow-2xl">
            <CardContent className="p-12 text-center">
              <h2 className="text-4xl font-bold mb-4">Ready to Get Started?</h2>
              <p className="text-xl mb-8 text-blue-50">
                Choose your role to access the appropriate interface
              </p>
              <div className="flex gap-4 justify-center flex-wrap">
                <Link href="/patient">
                  <Button size="lg" variant="secondary" className="text-lg px-8">
                    I'm a Patient
                  </Button>
                </Link>
                <Link href="/clinician">
                  <Button size="lg" variant="outline" className="text-lg px-8 bg-white/10 hover:bg-white/20 text-white border-white">
                    I'm a Clinician
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  )
}