'use client'

import React from 'react'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { FiSearch } from 'react-icons/fi'

interface HeaderProps {
  searchQuery: string
  onSearchChange: (value: string) => void
  sampleMode: boolean
  onSampleModeChange: (value: boolean) => void
}

export default function Header({ searchQuery, onSearchChange, sampleMode, onSampleModeChange }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 w-full border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="flex items-center justify-between px-6 py-4 lg:px-8">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="font-serif text-2xl font-semibold tracking-wide text-foreground leading-relaxed">
              TopicVault
            </h1>
            <div className="mt-0.5 h-0.5 w-16 rounded-full bg-accent" />
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="relative hidden sm:block">
            <FiSearch className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Filter topics..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-56 pl-9 bg-secondary border-border text-foreground placeholder:text-muted-foreground focus:ring-accent"
            />
          </div>

          <div className="flex items-center gap-2">
            <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground font-mono tracking-wide">
              Sample Data
            </Label>
            <Switch
              id="sample-toggle"
              checked={sampleMode}
              onCheckedChange={onSampleModeChange}
            />
          </div>
        </div>
      </div>

      <div className="block sm:hidden px-6 pb-3">
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Filter topics..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-9 bg-secondary border-border text-foreground placeholder:text-muted-foreground focus:ring-accent"
          />
        </div>
      </div>
    </header>
  )
}
