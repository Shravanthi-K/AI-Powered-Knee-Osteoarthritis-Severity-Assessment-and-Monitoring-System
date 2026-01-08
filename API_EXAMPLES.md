# 📡 API Usage Examples

This document provides practical examples of how to use the OA Assessment API endpoints.

---

## Table of Contents

- [Complete Patient Assessment Flow](#complete-patient-assessment-flow)
- [Fetching Patient Data for Dashboard](#fetching-patient-data-for-dashboard)
- [Retrieving Graph Data](#retrieving-graph-data)
- [Error Handling](#error-handling)

---

## Complete Patient Assessment Flow

### Step 1: Upload Audio File

```typescript
const uploadAudio = async (audioBlob: Blob, patientId: string) => {
  const formData = new FormData()
  formData.append('audio', audioBlob, 'recording.webm')
  formData.append('patientId', patientId)

  const response = await fetch('/api/upload/audio', {
    method: 'POST',
    body: formData,
  })

  const data = await response.json()
  return data.fileId
}

// Usage
const audioFileId = await uploadAudio(recordedBlob, 'P001')
```

---

### Step 2: Submit PRM Data

```typescript
const submitPRM = async (patientId: string, scores: {
  pain: number
  stiffness: number
  function: number
  quality: number
  notes?: string
}) => {
  const response = await fetch('/api/submit/prm', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      patientId,
      ...scores,
    }),
  })

  const data = await response.json()
  return data.submissionId
}

// Usage
const prmId = await submitPRM('P001', {
  pain: 6,
  stiffness: 5,
  function: 7,
  quality: 4,
  notes: 'Morning stiffness improved'
})
```

---

### Step 3: Get CNN Prediction

```typescript
const getPrediction = async (
  patientId: string,
  audioFileId: string,
  prmData: {
    pain: number
    stiffness: number
    function: number
    quality: number
  }
) => {
  const response = await fetch('/api/predict', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      patientId,
      audioFileId,
      prmData,
    }),
  })

  const data = await response.json()
  return data
}

// Usage
const prediction = await getPrediction('P001', audioFileId, {
  pain: 6,
  stiffness: 5,
  function: 7,
  quality: 4,
})

console.log(`Severity: ${prediction.prediction}`)
console.log(`Confidence: ${(prediction.confidence * 100).toFixed(0)}%`)
console.log(`Recommendations:`, prediction.recommendations)
```

---

### Complete Flow Example

```typescript
const performAssessment = async (
  patientId: string,
  audioBlob: Blob,
  prmScores: {
    pain: number
    stiffness: number
    function: number
    quality: number
    notes?: string
  }
) => {
  try {
    // Step 1: Upload audio
    console.log('Uploading audio...')
    const audioFileId = await uploadAudio(audioBlob, patientId)

    // Step 2: Submit PRM
    console.log('Submitting PRM data...')
    await submitPRM(patientId, prmScores)

    // Step 3: Get prediction
    console.log('Getting CNN prediction...')
    const prediction = await getPrediction(patientId, audioFileId, {
      pain: prmScores.pain,
      stiffness: prmScores.stiffness,
      function: prmScores.function,
      quality: prmScores.quality,
    })

    return {
      success: true,
      prediction: prediction.prediction,
      confidence: prediction.confidence,
      sessionId: prediction.sessionId,
      recommendations: prediction.recommendations,
    }
  } catch (error) {
    console.error('Assessment failed:', error)
    return {
      success: false,
      error: error.message,
    }
  }
}

// Usage in component
const handleSubmit = async () => {
  setIsLoading(true)
  
  const result = await performAssessment('P001', audioBlob, {
    pain: 6,
    stiffness: 5,
    function: 7,
    quality: 4,
    notes: 'Feeling better today'
  })

  if (result.success) {
    setPrediction(result.prediction)
    setConfidence(result.confidence)
    // Update UI with results
  } else {
    showError(result.error)
  }

  setIsLoading(false)
}
```

---

## Fetching Patient Data for Dashboard

### Get All Patients

```typescript
const fetchPatients = async (filters?: {
  severity?: string
  trend?: string
  search?: string
}) => {
  const params = new URLSearchParams()
  
  if (filters?.severity) params.append('severity', filters.severity)
  if (filters?.trend) params.append('trend', filters.trend)
  if (filters?.search) params.append('search', filters.search)

  const response = await fetch(`/api/patients?${params.toString()}`)
  const data = await response.json()
  
  return data.patients
}

// Usage examples
const allPatients = await fetchPatients()
const severePatients = await fetchPatients({ severity: 'Severe' })
const searchResults = await fetchPatients({ search: 'John' })
const worseningPatients = await fetchPatients({ trend: 'worsening' })
```

---

### React Hook Example

```typescript
import { useState, useEffect } from 'react'

const usePatients = (filters?: {
  severity?: string
  trend?: string
  search?: string
}) => {
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const data = await fetchPatients(filters)
        setPatients(data)
        setError(null)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [filters?.severity, filters?.trend, filters?.search])

  return { patients, loading, error }
}

// Usage in component
const Dashboard = () => {
  const [severityFilter, setSeverityFilter] = useState('all')
  const { patients, loading, error } = usePatients({ 
    severity: severityFilter 
  })

  if (loading) return <Spinner />
  if (error) return <Error message={error} />

  return (
    <div>
      <select onChange={(e) => setSeverityFilter(e.target.value)}>
        <option value="all">All Severities</option>
        <option value="Normal">Normal</option>
        <option value="Mild">Mild</option>
        <option value="Moderate">Moderate</option>
        <option value="Severe">Severe</option>
      </select>
      <PatientList patients={patients} />
    </div>
  )
}
```

---

## Retrieving Graph Data

### Basic Graph Data Fetch

```typescript
const fetchGraphData = async (
  userId: string,
  period: number = 30,
  limit: number = 50
) => {
  const response = await fetch(
    `/api/severity-graph-data?user_id=${userId}&period=${period}&limit=${limit}`
  )
  const data = await response.json()
  return data
}

// Usage
const graphData = await fetchGraphData('P001', 30, 50)
console.log('Total assessments:', graphData.stats.totalAssessments)
console.log('Average severity:', graphData.stats.averageSeverity)
console.log('Trend:', graphData.stats.trend)
```

---

### Real-Time Graph Update Hook

```typescript
import { useState, useEffect } from 'react'

const useSeverityGraph = (
  patientId: string,
  period: number = 30,
  refreshInterval?: number
) => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadData = async () => {
    try {
      const result = await fetchGraphData(patientId, period)
      setData(result)
    } catch (error) {
      console.error('Failed to load graph data:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()

    // Optional: Auto-refresh
    if (refreshInterval) {
      const interval = setInterval(loadData, refreshInterval)
      return () => clearInterval(interval)
    }
  }, [patientId, period, refreshInterval])

  return { data, loading, refresh: loadData }
}

// Usage with auto-refresh every 30 seconds
const SeverityChart = ({ patientId }) => {
  const { data, loading, refresh } = useSeverityGraph(
    patientId,
    30,
    30000 // 30 seconds
  )

  if (loading) return <Skeleton />

  return (
    <div>
      <button onClick={refresh}>Refresh</button>
      <LineChart data={data.dataPoints}>
        {/* Chart components */}
      </LineChart>
    </div>
  )
}
```

---

## Error Handling

### Comprehensive Error Handler

```typescript
class APIError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public endpoint: string
  ) {
    super(message)
    this.name = 'APIError'
  }
}

const apiRequest = async <T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> => {
  try {
    const response = await fetch(endpoint, options)

    if (!response.ok) {
      const error = await response.json()
      throw new APIError(
        error.error || 'Request failed',
        response.status,
        endpoint
      )
    }

    return await response.json()
  } catch (error) {
    if (error instanceof APIError) {
      throw error
    }
    throw new APIError(
      'Network error occurred',
      0,
      endpoint
    )
  }
}

// Usage with error handling
const SafeAssessment = async () => {
  try {
    const result = await apiRequest('/api/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ /* data */ }),
    })
    
    return { success: true, data: result }
  } catch (error) {
    if (error instanceof APIError) {
      console.error(`API Error (${error.statusCode}):`, error.message)
      
      switch (error.statusCode) {
        case 400:
          return { success: false, error: 'Invalid data provided' }
        case 500:
          return { success: false, error: 'Server error, please try again' }
        default:
          return { success: false, error: error.message }
      }
    }
    
    return { success: false, error: 'Unknown error occurred' }
  }
}
```

---

### React Error Boundary Example

```typescript
import { Component, ReactNode } from 'react'

interface Props {
  children: ReactNode
  fallback: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

class APIErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback
    }

    return this.props.children
  }
}

// Usage
<APIErrorBoundary
  fallback={
    <div>
      <h2>Something went wrong</h2>
      <button onClick={() => window.location.reload()}>
        Retry
      </button>
    </div>
  }
>
  <PatientDashboard />
</APIErrorBoundary>
```

---

## Testing API Endpoints

### Using curl

```bash
# Test audio upload
curl -X POST http://localhost:3000/api/upload/audio \
  -F "audio=@recording.webm" \
  -F "patientId=P001"

# Test PRM submission
curl -X POST http://localhost:3000/api/submit/prm \
  -H "Content-Type: application/json" \
  -d '{
    "patientId": "P001",
    "pain": 6,
    "stiffness": 5,
    "function": 7,
    "quality": 4
  }'

# Test prediction
curl -X POST http://localhost:3000/api/predict \
  -H "Content-Type: application/json" \
  -d '{
    "patientId": "P001",
    "audioFileId": "audio_P001_123",
    "prmData": {
      "pain": 6,
      "stiffness": 5,
      "function": 7,
      "quality": 4
    }
  }'

# Test graph data
curl "http://localhost:3000/api/severity-graph-data?user_id=P001&period=30&limit=50"

# Test patient list
curl "http://localhost:3000/api/patients?severity=Moderate&search=John"
```

---

## Best Practices

### 1. Always Handle Loading States

```typescript
const [isLoading, setIsLoading] = useState(false)

const handleSubmit = async () => {
  setIsLoading(true)
  try {
    await performAssessment(/* ... */)
  } finally {
    setIsLoading(false)
  }
}
```

### 2. Implement Retry Logic

```typescript
const retryRequest = async <T>(
  fn: () => Promise<T>,
  maxRetries: number = 3
): Promise<T> => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn()
    } catch (error) {
      if (i === maxRetries - 1) throw error
      await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)))
    }
  }
  throw new Error('Max retries reached')
}
```

### 3. Cache Responses

```typescript
const cache = new Map()

const fetchWithCache = async (key: string, fetcher: () => Promise<any>) => {
  if (cache.has(key)) {
    return cache.get(key)
  }
  
  const data = await fetcher()
  cache.set(key, data)
  return data
}
```

### 4. Debounce Search Queries

```typescript
import { useDebouncedCallback } from 'use-debounce'

const SearchPatients = () => {
  const [results, setResults] = useState([])
  
  const debouncedSearch = useDebouncedCallback(async (query: string) => {
    const patients = await fetchPatients({ search: query })
    setResults(patients)
  }, 500)

  return (
    <input
      onChange={(e) => debouncedSearch(e.target.value)}
      placeholder="Search patients..."
    />
  )
}
```

---

**For more information, see the main [README.md](./README.md)**
