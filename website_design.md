<user_request>🧾 Updated Full-Stack AI App Development Prompt with Severity Graph Visualization
🩺 Title: Low-Cost OA Assessment: CNN-Based Integration of Knee Acoustic Emissions and Patient-Reported Measures
📌 Objective
Develop a visually-rich, full-stack application for real-time assessment of knee osteoarthritis (OA) using Knee Acoustic Emissions (KAE) and Patient-Reported Measures (PRM). The system should use a Convolutional Neural Network (CNN) to predict OA severity and must visualize the severity level dynamically using real-time graphs.

This app will serve patients and clinicians by combining objective (sensor) and subjective (survey) data with AI-driven insights and visually engaging UI, including an anatomical knee image background and interactive charts.

✅ Instructions
🔧 1. Frontend (Mobile + Web)
🔹 For Patients (Mobile App - Flutter or React Native)
Record KAE using connected sensor/mic.

Submit PRM forms (KOOS, etc.).

Display prediction result in a live-updating graph:

Use line or bar charts to show progression over time.
Use color codes: 🟢 Normal, 🟡 Mild, 🟠 Moderate, 🔴 Severe
Daily/weekly symptom tracking with pain sliders and notes.

🔹 For Clinicians (Web Dashboard - React + Tailwind/Material UI)
View per-patient real-time OA severity graphs.
Filter data by time period (e.g., past 7 days, 1 month).
Overlay PRM score trends, symptom trends on same graph.
Export or print visual reports.
📊 2. Severity Visualization (Critical Requirement)
📈 Graph Functionality (Required):
Graph Type: Line chart with time on X-axis, severity level on Y-axis.

Real-Time Update: Graph must auto-refresh after each prediction.

User Interaction:

Hover for session timestamp, prediction confidence.
Click to view full session details (audio + PRM).
Tech Options:

Web: Recharts, Chart.js, or D3.js
Mobile: Victory Native, fl_chart (Flutter), or React Native SVG Charts
🖼 Graph Styling:
Color-coded severity zones.
Tooltip for confidence (e.g., "Moderate – 87% confidence").
Smoothing (optional): Use interpolation to create fluid lines.
🧠 3. AI Model: CNN for OA Severity
Input: MFCC/spectrogram features from KAE + normalized PRM scores.

Output: 4-Class classification: Normal, Mild, Moderate, Severe

API Response: Should return:

{
  "prediction": "Moderate",
  "confidence": 0.87,
  "timestamp": "2025-10-03T10:22:15Z"
}
The frontend must use this data to update the severity graph in real time.

⚙ 4. Backend API Features
POST /upload/audio → Receive and store KAE recording.
POST /submit/prm → Store questionnaire results.
POST /predict → Accept audio + PRM, return model prediction.
GET /severity-graph-data?user_id=xyz → Return time-series data for chart rendering.
🎨 5. UI Design Guidelines
Anatomical knee image as semi-transparent background.
Clean, white/blue themed interface (medical style).
Animated loading while model processes prediction.
Dashboard widgets: latest score, trend, symptom alert.
📦 6. Deployment
Model Hosting: Flask/FastAPI + TensorFlow/PyTorch model on AWS/GCP.
Frontend Hosting: Vercel / Netlify (web), Play Store / App Store (mobile).
Database: Firebase / PostgreSQL for time-series & form data.
Authentication: Firebase Auth / Auth0 with patient/clinician roles.
🧪 7. Validation & Testing
Use real patient data or published OA datasets.

Confirm that graph:

Updates automatically after each prediction.
Accurately displays severity trends.
Is visually clear for both medical and non-medical users.
📝 Final Deliverables Must Include:
Mobile App (patient use):

KAE capture, PRM submission, and real-time graph.
Web Dashboard (clinician use):

Patient list, severity graph viewer, and PDF export.
CNN Model:

Trained, deployed, and connected to backend.
Real-Time Graphing Module:

Fully integrated and functional in all interfaces.
Complete Documentation:

Codebase README
API Docs (Swagger / Postman)
Deployment & User Guides
</user_request>

<todo_list>
1. Create homepage with medical-themed hero section featuring anatomical knee background, app overview (KAE + PRM integration for OA assessment), and role-based navigation for patients/clinicians
2. Build patient assessment page with audio recording interface, KOOS PRM form with pain sliders, and submission functionality with simulated CNN prediction response
3. Create clinician dashboard with patient list, real-time severity graph using Recharts (line chart with color-coded zones: green/yellow/orange/red), time period filters, and interactive tooltips showing confidence scores
4. Add individual patient detail view with historical severity trends, session details (audio + PRM data), and export/print report functionality
5. Implement mock API endpoints with Next.js API routes for audio upload, PRM submission, severity prediction, and time-series graph data retrieval
</todo_list>