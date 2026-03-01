'use client'

import React, { useState, useCallback, useMemo } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Badge } from '@/components/ui/badge'
import Header from './sections/Header'
import TopicGrid from './sections/TopicGrid'
import ContentPanel from './sections/ContentPanel'

// --- Error Boundary ---
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// --- Constants ---
const AGENT_ID = '69a3ea9d919a2439884b7296'

const TOPICS = [
  'Machine Learning Basics', 'Data Structures', 'Algorithms', 'Web Development',
  'React Fundamentals', 'Python Programming', 'JavaScript ES6+', 'TypeScript',
  'Database Design', 'REST APIs', 'GraphQL', 'Docker & Containers',
  'Cloud Computing', 'Cybersecurity', 'DevOps Practices', 'Git & Version Control',
  'System Design', 'Object-Oriented Programming', 'Functional Programming',
  'Design Patterns', 'Testing Strategies', 'Agile Methodology', 'Blockchain Basics',
  'Artificial Intelligence', 'Natural Language Processing', 'Computer Networks',
  'Operating Systems', 'Microservices Architecture', 'CI/CD Pipelines',
  'Data Science', 'Deep Learning', 'Kubernetes', 'Linux Administration',
  'Mobile App Development', 'UI/UX Design Principles',
]

const SAMPLE_NOTES = {
  title: 'Machine Learning Basics',
  content: `# Machine Learning Basics

## What is Machine Learning?

Machine Learning (ML) is a subset of **Artificial Intelligence** that enables systems to learn and improve from experience without being explicitly programmed.

## Types of Machine Learning

### 1. Supervised Learning
- Uses labeled training data
- Examples: classification, regression
- Common algorithms: *Linear Regression*, *Decision Trees*, *Random Forests*

### 2. Unsupervised Learning
- Works with unlabeled data
- Discovers hidden patterns
- Examples: clustering, dimensionality reduction
- Common algorithms: *K-Means*, *PCA*, *DBSCAN*

### 3. Reinforcement Learning
- Learns through trial and error
- Agent interacts with environment
- Uses reward/penalty signals

## Key Concepts

- **Features**: Input variables used for prediction
- **Labels**: Output variable being predicted
- **Training**: Process of learning from data
- **Overfitting**: Model performs well on training data but poorly on new data
- **Underfitting**: Model is too simple to capture patterns

## Common Applications

1. Image recognition and computer vision
2. Natural language processing
3. Recommendation systems
4. Fraud detection
5. Autonomous vehicles

## Getting Started

To begin your ML journey, start with \`Python\` and libraries like \`scikit-learn\`, \`TensorFlow\`, or \`PyTorch\`.`,
  summary: 'An introduction to machine learning concepts, types, and applications.',
}

// --- Response Parser ---
interface NotesData {
  title: string
  content: string
  summary: string
}

function parseAgentResponse(response: any): NotesData | null {
  try {
    if (!response) return null

    console.log('[TopicVault] Raw agent response:', JSON.stringify(response, null, 2))

    // Path 1: response.response.result (standard normalized path)
    let result = response?.response?.result
    if (result) {
      // If result is a string, try to parse as JSON
      if (typeof result === 'string') {
        try {
          result = JSON.parse(result)
        } catch {
          return { title: '', content: result, summary: '' }
        }
      }
      // If result has our expected fields
      if (typeof result === 'object' && (result.title || result.content || result.summary)) {
        return {
          title: result.title ?? '',
          content: result.content ?? '',
          summary: result.summary ?? '',
        }
      }
      // If result has a text field (normalizeResponse may wrap strings)
      if (typeof result === 'object' && result.text) {
        try {
          const innerParsed = JSON.parse(result.text)
          if (innerParsed && typeof innerParsed === 'object') {
            return {
              title: innerParsed.title ?? '',
              content: innerParsed.content ?? '',
              summary: innerParsed.summary ?? '',
            }
          }
        } catch {
          return { title: '', content: result.text, summary: '' }
        }
      }
    }

    // Path 2: response.response.message as fallback content
    if (response?.response?.message) {
      const msg = response.response.message
      try {
        const parsed = JSON.parse(msg)
        if (parsed && typeof parsed === 'object' && (parsed.title || parsed.content)) {
          return {
            title: parsed.title ?? '',
            content: parsed.content ?? '',
            summary: parsed.summary ?? '',
          }
        }
      } catch {
        // Not JSON, use as raw content
      }
      return { title: '', content: msg, summary: '' }
    }

    // Path 3: raw_response fallback
    if (response?.raw_response) {
      try {
        const raw = typeof response.raw_response === 'string'
          ? JSON.parse(response.raw_response)
          : response.raw_response
        if (raw?.title || raw?.content) {
          return {
            title: raw.title ?? '',
            content: raw.content ?? '',
            summary: raw.summary ?? '',
          }
        }
      } catch {
        // ignore
      }
    }

    // Path 4: check if response itself has the fields directly
    if (response?.title || response?.content) {
      return {
        title: response.title ?? '',
        content: response.content ?? '',
        summary: response.summary ?? '',
      }
    }

    console.warn('[TopicVault] Could not parse agent response into notes data')
    return null
  } catch (e) {
    console.error('[TopicVault] Parse error:', e)
    return null
  }
}

// --- Main Page ---
export default function Page() {
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null)
  const [loadingTopic, setLoadingTopic] = useState<string | null>(null)
  const [notesData, setNotesData] = useState<NotesData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [sampleMode, setSampleMode] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  const filteredTopics = useMemo(() => {
    if (!searchQuery.trim()) return TOPICS
    const q = searchQuery.toLowerCase()
    return TOPICS.filter((topic) => topic.toLowerCase().includes(q))
  }, [searchQuery])

  const handleSelectTopic = useCallback(async (topic: string) => {
    setSelectedTopic(topic)
    setError(null)

    if (sampleMode) {
      setNotesData({
        ...SAMPLE_NOTES,
        title: topic,
        summary: `A comprehensive overview of ${topic}.`,
      })
      return
    }

    setLoadingTopic(topic)
    setNotesData(null)
    setActiveAgentId(AGENT_ID)

    try {
      console.log('[TopicVault] Calling agent for topic:', topic)
      const result = await callAIAgent(
        `Generate comprehensive educational notes about: ${topic}. Return a JSON object with fields: title (string), content (string with full markdown), and summary (string with a one-line summary).`,
        AGENT_ID
      )
      console.log('[TopicVault] Agent call result success:', result?.success)

      if (result && result.success) {
        const parsed = parseAgentResponse(result)
        if (parsed && (parsed.content || parsed.title)) {
          setNotesData(parsed)
        } else {
          setError('The agent returned an empty response. Please try again or use Sample Data mode.')
        }
      } else {
        const errorMsg = result?.error
          || result?.response?.message
          || result?.details
          || 'An unknown error occurred while fetching notes.'
        console.error('[TopicVault] Agent call failed:', errorMsg)
        setError(errorMsg)
      }
    } catch (err) {
      console.error('[TopicVault] Agent call exception:', err)
      setError(err instanceof Error ? err.message : 'Network error. Please check your connection and try again.')
    } finally {
      setLoadingTopic(null)
      setActiveAgentId(null)
    }
  }, [sampleMode])

  const handleRetry = useCallback(() => {
    if (selectedTopic) {
      handleSelectTopic(selectedTopic)
    }
  }, [selectedTopic, handleSelectTopic])

  const handleSampleModeChange = useCallback((value: boolean) => {
    setSampleMode(value)
    if (value && selectedTopic) {
      setError(null)
      setNotesData({
        ...SAMPLE_NOTES,
        title: selectedTopic,
        summary: `A comprehensive overview of ${selectedTopic}.`,
      })
    } else if (!value) {
      setNotesData(null)
      setSelectedTopic(null)
    }
  }, [selectedTopic])

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground flex flex-col">
        <Header
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          sampleMode={sampleMode}
          onSampleModeChange={handleSampleModeChange}
        />

        {/* Main content area */}
        <div className="flex-1 flex flex-col lg:flex-row min-h-0">
          {/* Topic Grid Panel - Left (30%) on desktop, top strip on mobile */}
          <div className="lg:hidden w-full border-b border-border bg-card/50 flex-shrink-0 overflow-auto" style={{ maxHeight: '35vh', minHeight: '120px' }}>
            <TopicGrid
              topics={TOPICS}
              filteredTopics={filteredTopics}
              selectedTopic={selectedTopic}
              loadingTopic={loadingTopic}
              onSelectTopic={handleSelectTopic}
            />
          </div>
          <div className="hidden lg:flex lg:w-[30%] border-r border-border bg-card/50 flex-col min-h-0">
            <TopicGrid
              topics={TOPICS}
              filteredTopics={filteredTopics}
              selectedTopic={selectedTopic}
              loadingTopic={loadingTopic}
              onSelectTopic={handleSelectTopic}
            />
          </div>

          {/* Content Panel - Right (70%) */}
          <div className="flex-1 min-h-0 overflow-auto">
            <ContentPanel
              selectedTopic={selectedTopic}
              notesData={notesData}
              loading={loadingTopic !== null}
              error={error}
              onRetry={handleRetry}
            />
          </div>
        </div>

        {/* Agent Status Footer */}
        <footer className="border-t border-border bg-card/50 px-6 py-2.5 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className={`h-2 w-2 rounded-full ${activeAgentId ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/30'}`} />
              <span className="text-xs font-mono tracking-wide text-muted-foreground">
                Notes Display Agent
              </span>
            </div>
            {activeAgentId && (
              <Badge variant="secondary" className="text-[10px] font-mono bg-secondary text-accent border-border">
                Processing
              </Badge>
            )}
          </div>
          <span className="text-[10px] font-mono tracking-wide text-muted-foreground/50">
            TopicVault
          </span>
        </footer>
      </div>
    </ErrorBoundary>
  )
}
