'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { FiBookOpen, FiAlertCircle, FiRefreshCw } from 'react-icons/fi'

interface NotesData {
  title: string
  content: string
  summary: string
}

interface ContentPanelProps {
  selectedTopic: string | null
  notesData: NotesData | null
  loading: boolean
  error: string | null
  onRetry: () => void
}

export default function ContentPanel({ selectedTopic, notesData, loading, error, onRetry }: ContentPanelProps) {
  if (!selectedTopic) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
        <FiBookOpen className="h-16 w-16 mb-4 opacity-20" />
        <p className="text-lg font-serif tracking-wide mb-1">Select a topic to view its content</p>
        <p className="text-sm opacity-60">Choose from the topics on the left to begin exploring.</p>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="p-6 lg:p-8 space-y-6">
        <Skeleton className="h-8 w-3/4 bg-muted rounded-lg" />
        <Skeleton className="h-4 w-full bg-muted rounded" />
        <div className="space-y-3 pt-4">
          <Skeleton className="h-4 w-full bg-muted rounded" />
          <Skeleton className="h-4 w-5/6 bg-muted rounded" />
          <Skeleton className="h-4 w-4/5 bg-muted rounded" />
          <Skeleton className="h-4 w-full bg-muted rounded" />
          <Skeleton className="h-4 w-3/4 bg-muted rounded" />
        </div>
        <div className="space-y-3 pt-4">
          <Skeleton className="h-6 w-1/3 bg-muted rounded" />
          <Skeleton className="h-4 w-full bg-muted rounded" />
          <Skeleton className="h-4 w-5/6 bg-muted rounded" />
          <Skeleton className="h-4 w-2/3 bg-muted rounded" />
        </div>
        <div className="space-y-3 pt-4">
          <Skeleton className="h-6 w-2/5 bg-muted rounded" />
          <Skeleton className="h-4 w-full bg-muted rounded" />
          <Skeleton className="h-4 w-4/5 bg-muted rounded" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center px-6">
        <FiAlertCircle className="h-12 w-12 mb-4 text-destructive opacity-60" />
        <p className="text-base font-serif tracking-wide mb-2 text-foreground">Failed to load notes</p>
        <p className="text-sm text-muted-foreground mb-4 max-w-md">{error}</p>
        <Button
          variant="outline"
          onClick={onRetry}
          className="gap-2 border-border text-foreground hover:bg-secondary"
        >
          <FiRefreshCw className="h-4 w-4" />
          Retry
        </Button>
      </div>
    )
  }

  if (!notesData) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
        <FiBookOpen className="h-12 w-12 mb-3 opacity-20" />
        <p className="text-sm">No content available for this topic.</p>
      </div>
    )
  }

  const displayTitle = notesData.title || selectedTopic || ''
  const displayContent = notesData.content || ''

  return (
    <ScrollArea className="h-full">
      <div className="p-6 lg:p-8">
        <Card className="bg-card border-border shadow-lg">
          <CardContent className="p-6 lg:p-8">
            <div className="mb-6">
              <h1 className="font-serif text-2xl lg:text-3xl font-semibold tracking-wide text-foreground leading-relaxed mb-3">
                {displayTitle}
              </h1>
              {notesData.summary && (
                <Badge variant="secondary" className="text-xs font-mono tracking-wide bg-secondary text-muted-foreground border-border">
                  {notesData.summary}
                </Badge>
              )}
            </div>

            <div className="h-px w-full bg-border mb-6" />

            <div className="prose-content leading-relaxed tracking-wide">
              {displayContent ? renderMarkdown(displayContent) : (
                <p className="text-sm text-muted-foreground">No content returned for this topic.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </ScrollArea>
  )
}

function renderMarkdown(text: string) {
  if (!text) return null

  const lines = text.split('\n')
  const elements: React.ReactNode[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]

    // Code block: collect all lines between ``` markers
    if (line.startsWith('```')) {
      const lang = line.slice(3).trim()
      const codeLines: string[] = []
      i++
      while (i < lines.length && !lines[i].startsWith('```')) {
        codeLines.push(lines[i])
        i++
      }
      i++ // skip closing ```
      elements.push(
        <div key={elements.length} className="bg-secondary rounded-lg px-4 py-3 border border-border my-3 overflow-x-auto">
          {lang && (
            <div className="text-[10px] font-mono text-muted-foreground/60 mb-2 uppercase tracking-wider">{lang}</div>
          )}
          <pre className="text-xs font-mono text-muted-foreground whitespace-pre leading-relaxed">
            {codeLines.join('\n')}
          </pre>
        </div>
      )
      continue
    }

    if (line.startsWith('#### ')) {
      elements.push(
        <h5 key={elements.length} className="font-serif font-semibold text-sm mt-3 mb-1 text-foreground">
          {formatInline(line.slice(5))}
        </h5>
      )
    } else if (line.startsWith('### ')) {
      elements.push(
        <h4 key={elements.length} className="font-serif font-semibold text-sm mt-4 mb-1 text-foreground">
          {formatInline(line.slice(4))}
        </h4>
      )
    } else if (line.startsWith('## ')) {
      elements.push(
        <h3 key={elements.length} className="font-serif font-semibold text-base mt-5 mb-2 text-foreground border-b border-border pb-1">
          {formatInline(line.slice(3))}
        </h3>
      )
    } else if (line.startsWith('# ')) {
      elements.push(
        <h2 key={elements.length} className="font-serif font-bold text-lg mt-6 mb-2 text-foreground">
          {formatInline(line.slice(2))}
        </h2>
      )
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      elements.push(
        <li key={elements.length} className="ml-4 list-disc text-sm text-card-foreground leading-relaxed">
          {formatInline(line.slice(2))}
        </li>
      )
    } else if (/^\d+\.\s/.test(line)) {
      elements.push(
        <li key={elements.length} className="ml-4 list-decimal text-sm text-card-foreground leading-relaxed">
          {formatInline(line.replace(/^\d+\.\s/, ''))}
        </li>
      )
    } else if (!line.trim()) {
      elements.push(<div key={elements.length} className="h-2" />)
    } else {
      elements.push(
        <p key={elements.length} className="text-sm text-card-foreground leading-relaxed">
          {formatInline(line)}
        </p>
      )
    }
    i++
  }

  return <div className="space-y-1">{elements}</div>
}

function formatInline(text: string) {
  // Handle `code`, **bold**, and *italic*
  const parts: React.ReactNode[] = []
  let remaining = text
  let keyIdx = 0

  while (remaining.length > 0) {
    // Check for inline code
    const codeMatch = remaining.match(/^(.*?)`([^`]+)`(.*)$/)
    if (codeMatch) {
      if (codeMatch[1]) parts.push(<React.Fragment key={keyIdx++}>{processBoldItalic(codeMatch[1])}</React.Fragment>)
      parts.push(
        <code key={keyIdx++} className="px-1.5 py-0.5 rounded bg-secondary text-accent text-xs font-mono border border-border">
          {codeMatch[2]}
        </code>
      )
      remaining = codeMatch[3]
      continue
    }
    parts.push(<React.Fragment key={keyIdx++}>{processBoldItalic(remaining)}</React.Fragment>)
    break
  }

  return <>{parts}</>
}

function processBoldItalic(text: string): React.ReactNode {
  // Handle **bold**
  const boldParts = text.split(/\*\*(.*?)\*\*/g)
  if (boldParts.length === 1) {
    // Handle *italic*
    return processItalic(text)
  }
  return (
    <>
      {boldParts.map((part, i) =>
        i % 2 === 1 ? (
          <strong key={i} className="font-semibold text-foreground">{part}</strong>
        ) : (
          <React.Fragment key={i}>{processItalic(part)}</React.Fragment>
        )
      )}
    </>
  )
}

function processItalic(text: string): React.ReactNode {
  const italicParts = text.split(/\*(.*?)\*/g)
  if (italicParts.length === 1) return text
  return (
    <>
      {italicParts.map((part, i) =>
        i % 2 === 1 ? (
          <em key={i} className="italic text-muted-foreground">{part}</em>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        )
      )}
    </>
  )
}
