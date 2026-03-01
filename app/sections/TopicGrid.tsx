'use client'

import React from 'react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { FiBook } from 'react-icons/fi'

interface TopicGridProps {
  topics: string[]
  filteredTopics: string[]
  selectedTopic: string | null
  loadingTopic: string | null
  onSelectTopic: (topic: string) => void
}

export default function TopicGrid({ topics, filteredTopics, selectedTopic, loadingTopic, onSelectTopic }: TopicGridProps) {
  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-border">
        <p className="text-xs font-mono tracking-wide text-muted-foreground uppercase">
          {filteredTopics.length} of {topics.length} Topics
        </p>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4">
          {/* Desktop: 3-column grid */}
          <div className="hidden lg:grid grid-cols-3 gap-3">
            {filteredTopics.map((topic) => (
              <TopicTile
                key={topic}
                topic={topic}
                isSelected={selectedTopic === topic}
                isLoading={loadingTopic === topic}
                onClick={() => onSelectTopic(topic)}
              />
            ))}
          </div>

          {/* Tablet: 2-column grid */}
          <div className="hidden md:grid lg:hidden grid-cols-2 gap-3">
            {filteredTopics.map((topic) => (
              <TopicTile
                key={topic}
                topic={topic}
                isSelected={selectedTopic === topic}
                isLoading={loadingTopic === topic}
                onClick={() => onSelectTopic(topic)}
              />
            ))}
          </div>

          {/* Mobile: horizontal scroll row */}
          <div className="flex md:hidden gap-3 overflow-x-auto pb-2">
            {filteredTopics.map((topic) => (
              <div key={topic} className="flex-shrink-0 w-40">
                <TopicTile
                  topic={topic}
                  isSelected={selectedTopic === topic}
                  isLoading={loadingTopic === topic}
                  onClick={() => onSelectTopic(topic)}
                />
              </div>
            ))}
          </div>

          {filteredTopics.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <FiBook className="h-8 w-8 mb-3 opacity-40" />
              <p className="text-sm">No topics match your search.</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}

function TopicTile({ topic, isSelected, isLoading, onClick }: {
  topic: string
  isSelected: boolean
  isLoading: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left p-3 rounded-lg border transition-all duration-200 ${
        isSelected
          ? 'border-l-2 border-l-accent border-t-border border-r-border border-b-border bg-secondary shadow-md shadow-accent/10'
          : 'border-border bg-card hover:bg-secondary hover:shadow-sm hover:-translate-y-0.5'
      }`}
    >
      <div className="flex items-start gap-2">
        <FiBook className={`h-3.5 w-3.5 mt-0.5 flex-shrink-0 ${isSelected ? 'text-accent' : 'text-muted-foreground'}`} />
        <span className={`text-xs font-medium leading-relaxed tracking-wide ${isSelected ? 'text-foreground' : 'text-card-foreground'}`}>
          {topic}
        </span>
      </div>
      {isLoading && (
        <div className="mt-2 flex gap-1">
          <div className="h-1 w-4 rounded-full bg-accent/40 animate-pulse" />
          <div className="h-1 w-6 rounded-full bg-accent/30 animate-pulse" style={{ animationDelay: '150ms' }} />
          <div className="h-1 w-3 rounded-full bg-accent/20 animate-pulse" style={{ animationDelay: '300ms' }} />
        </div>
      )}
    </button>
  )
}
