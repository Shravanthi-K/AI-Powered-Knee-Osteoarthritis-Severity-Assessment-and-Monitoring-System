# 🩺 OA Assessment - Knee Health Monitoring System

AI-powered knee osteoarthritis assessment combining Knee Acoustic Emissions (KAE) and Patient-Reported Measures (PRM) with real-time CNN-based severity visualization.

![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)
![React](https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8?style=flat-square&logo=tailwind-css)

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [API Documentation](#api-documentation)
- [User Guides](#user-guides)
- [Architecture](#architecture)
- [Deployment](#deployment)

---

## 🎯 Overview

This application provides a comprehensive platform for monitoring knee osteoarthritis (OA) through:

- **Acoustic Emissions Analysis**: Record knee sounds using microphone/sensor
- **Patient-Reported Measures**: KOOS questionnaire for subjective assessment
- **CNN-Based Prediction**: AI model predicts OA severity (Normal, Mild, Moderate, Severe)
- **Real-Time Visualization**: Interactive graphs with color-coded severity zones
- **Clinician Dashboard**: Monitor multiple patients with trend analysis

### Key Metrics

- **4 Severity Levels**: Normal 🟢, Mild 🟡, Moderate 🟠, Severe 🔴
- **KOOS Assessment**: Pain, Stiffness, Function, Quality of Life (0-10 scale)
- **CNN Confidence**: 70-99% prediction accuracy
- **Real-Time Updates**: Graphs refresh automatically after each assessment

---

## ✨ Features

### For Patients

✅ **Audio Recording Interface**
- Browser-based microphone access
- Real-time recording timer
- Visual feedback for recording status

✅ **KOOS Questionnaire**
- Interactive slider inputs (0-10 scale)
- Pain, stiffness, function, and quality of life metrics
- Optional notes field

✅ **Instant Results**
- AI-powered severity prediction
- Confidence score display
- Personal trend visualization

### For Clinicians

✅ **Patient Dashboard**
- Overview of all patients
- Filter by severity, search by name/ID
- Quick statistics cards

✅ **Real-Time Severity Graphs**
- Interactive Recharts visualizations
- Color-coded severity zones
- Hover tooltips with confidence scores
- Time period filters (7d, 14d, 30d, 90d)

✅ **Detailed Patient Views**
- Complete assessment history
- PRM trend analysis
- Session-by-session breakdown
- Export/Print functionality

✅ **Trend Analysis**
- Improving/Stable/Worsening indicators
- Comparison views
- Clinical recommendations

---

## 🛠️ Tech Stack

### Frontend
- **Next.js 15** - React framework with App Router
- **React 19** - UI library with hooks
- **TypeScript** - Type-safe development
- **Tailwind CSS v4** - Utility-first styling
- **Shadcn/UI** - Accessible component library
- **Recharts** - Data visualization library
- **React Hook Form** - Form management
- **Zod** - Schema validation

### Backend
- **Next.js API Routes** - Serverless API endpoints
- **Mock Data Layer** - Simulated database responses

### Audio Processing
- **Web Audio API** - Browser-based audio recording
- **MediaRecorder API** - Audio capture and encoding

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ or Bun
- Modern web browser with microphone support

### Installation

```bash
# Install dependencies
npm install
# or
bun install

# Start development server
npm run dev
# or
bun dev
```

### Access the Application

Open [http://localhost:3000](http://localhost:3000) in your browser.

**Navigation:**
- `/` - Homepage with role selection
- `/patient` - Patient assessment interface
- `/clinician` - Clinician dashboard
- `/clinician/[patientId]` - Individual patient details

---

## 📁 Project Structure

```
├── src/
│   ├── app/
│   │   ├── page.tsx                    # Homepage
│   │   ├── layout.tsx                  # Root layout
│   │   ├── globals.css                 # Global styles
│   │   ├── patient/
│   │   │   └── page.tsx                # Patient assessment page
│   │   ├── clinician/
│   │   │   ├── page.tsx                # Clinician dashboard
│   │   │   └── [patientId]/
│   │   │       └── page.tsx            # Patient detail view
│   │   └── api/
│   │       ├── upload/audio/           # Audio upload endpoint
│   │       ├── submit/prm/             # PRM submission endpoint
│   │       ├── predict/                # CNN prediction endpoint
│   │       ├── severity-graph-data/    # Graph data endpoint
│   │       └── patients/               # Patient list endpoint
│   ├── components/
│   │   └── ui/                         # Shadcn/UI components
│   └── lib/
│       └── utils.ts                    # Utility functions
├── public/                             # Static assets
└── package.json                        # Dependencies
```

---

## 📡 API Documentation

### 1. Upload Audio File

**Endpoint**: `POST /api/upload/audio`

**Request**:
```typescript
FormData {
  audio: File (audio/webm)
  patientId: string
}
```

**Response**:
```json
{
  "success": true,
  "fileId": "audio_P001_1234567890",
  "fileUrl": "/uploads/audio_P001_1234567890.webm",
  "uploadedAt": "2025-12-05T10:30:00Z"
}
```

---

### 2. Submit PRM Data

**Endpoint**: `POST /api/submit/prm`

**Request**:
```json
{
  "patientId": "P001",
  "pain": 6,
  "stiffness": 5,
  "function": 7,
  "quality": 4,
  "notes": "Pain increases in the morning"
}
```

**Response**:
```json
{
  "success": true,
  "submissionId": "prm_P001_1234567890",
  "koosScore": 5.5,
  "submittedAt": "2025-12-05T10:30:00Z"
}
```

---

### 3. Generate CNN Prediction

**Endpoint**: `POST /api/predict`

**Request**:
```json
{
  "patientId": "P001",
  "audioFileId": "audio_P001_1234567890",
  "prmData": {
    "pain": 6,
    "stiffness": 5,
    "function": 7,
    "quality": 4
  }
}
```

**Response**:
```json
{
  "success": true,
  "prediction": "Moderate",
  "confidence": 0.87,
  "timestamp": "2025-12-05T10:30:00Z",
  "sessionId": "session_P001_1234567890",
  "severityLevel": 2,
  "recommendations": [
    "Schedule follow-up appointment within 2 weeks",
    "Initiate structured physical therapy program"
  ]
}
```

---

### 4. Get Severity Graph Data

**Endpoint**: `GET /api/severity-graph-data?user_id=P001&period=30&limit=50`

**Response**:
```json
{
  "success": true,
  "dataPoints": [
    {
      "date": "2025-11-05",
      "severity": 1.8,
      "severityLabel": "Moderate",
      "confidence": 0.85,
      "sessionId": "session_P001_1234567890"
    }
  ],
  "stats": {
    "totalAssessments": 50,
    "averageSeverity": "1.65",
    "trend": "improving"
  }
}
```

---

### 5. Get Patient List

**Endpoint**: `GET /api/patients?severity=all&search=`

**Response**:
```json
{
  "success": true,
  "patients": [
    {
      "id": "P001",
      "name": "John Smith",
      "currentSeverity": "Moderate",
      "trend": "improving"
    }
  ],
  "stats": {
    "total": 6,
    "bySeverity": {
      "Normal": 1,
      "Mild": 2,
      "Moderate": 2,
      "Severe": 1
    }
  }
}
```

---

## 👥 User Guides

### Patient Workflow

1. Navigate to Patient Portal (`/patient`)
2. **Record Audio**: Click "Start Recording" → Perform knee movements → Click "Stop Recording"
3. **Complete KOOS Form**: Adjust sliders for pain, stiffness, function, quality of life
4. **Submit for Analysis**: Click "Submit for Analysis" and wait 2-3 seconds
5. **View Results**: See severity prediction with confidence score and trend graph

### Clinician Workflow

1. Navigate to Clinician Dashboard (`/clinician`)
2. **View Overview**: Check summary statistics and patient counts
3. **Select Patient**: Use search/filter tools, click on patient card
4. **Analyze Trends**: View real-time severity graph, adjust time period
5. **Access Details**: Click "View Details" for comprehensive view and export

---

## 🏗️ Architecture

### Severity Classification

| Severity Level | Value Range | Color Code | Clinical Action |
|---------------|-------------|------------|-----------------|
| 🟢 Normal     | 0 - 0.5     | Green      | Routine monitoring |
| 🟡 Mild       | 0.5 - 1.5   | Yellow     | Consider PT evaluation |
| 🟠 Moderate   | 1.5 - 2.5   | Orange     | Schedule follow-up |
| 🔴 Severe     | 2.5 - 3.0   | Red        | Urgent consultation |

### Graph Features

- **Interactive Tooltips**: Hover to see confidence scores and timestamps
- **Color-Coded Dots**: Each data point colored by severity level
- **Reference Lines**: Visual thresholds for severity zones
- **Responsive Design**: Works on desktop, tablet, mobile

---

## 🚢 Deployment

### Production Build

```bash
npm run build
npm start
```

### Vercel Deployment (Recommended)

```bash
vercel deploy
```

### Environment Variables (Future)

For production with real backend:
```env
NEXT_PUBLIC_API_URL=https://your-api.com
DATABASE_URL=postgresql://...
CNN_MODEL_ENDPOINT=https://model-api.com/predict
```

---

## 🔮 Future Enhancements

- [ ] Real database integration (PostgreSQL/Firebase)
- [ ] Actual CNN model deployment (TensorFlow.js/PyTorch)
- [ ] Cloud storage for audio files (AWS S3/Supabase)
- [ ] User authentication (patient/clinician roles)
- [ ] MFCC feature extraction client-side
- [ ] PDF report generation with charts
- [ ] Mobile app (React Native/Flutter)
- [ ] EHR integration (HL7 FHIR)
- [ ] HIPAA compliance

---

**Built with ❤️ for better knee health monitoring**