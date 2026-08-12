import { storageGet, storageSet } from '../lib/persistence'
import { seedContent } from './seed'
import {
  ContentItem,
  ContentPatch,
  ContentStatus,
  NewContentInput,
} from './types'

const STORAGE_KEY = 'content-items'

const now = () => new Date().toISOString()

/**
 * Content repository = single source of truth for the RAG assistant and the
 * Admin Cockpit. Persists to localStorage (swap point for a future backend).
 *
 * Workflow:  draft → pendingReview → published / archived (reject: back to draft).
 * Publishing bumps the version and appends history; rollback restores a snapshot.
 */
class ContentRepository {
  private items: ContentItem[]

  constructor() {
    const stored = storageGet<ContentItem[]>(STORAGE_KEY)
    this.items = stored && stored.length > 0 ? stored : seedContent()
  }

  private persist(): void {
    storageSet(STORAGE_KEY, this.items)
  }

  listAll(): ContentItem[] {
    return [...this.items]
  }

  listByStatus(status: ContentStatus): ContentItem[] {
    return this.items.filter((item) => item.status === status)
  }

  published(): ContentItem[] {
    return this.items.filter((item) => item.status === 'published')
  }

  get(id: string): ContentItem | undefined {
    return this.items.find((item) => item.id === id)
  }

  create(input: NewContentInput, createdBy: string): ContentItem {
    const item: ContentItem = {
      id: `${input.type}-${Date.now().toString(36)}`,
      ...input,
      status: 'draft',
      version: 1,
      history: [],
      createdBy,
      createdAt: now(),
    }
    this.items.push(item)
    this.persist()
    return item
  }

  update(id: string, patch: ContentPatch, changedBy: string): ContentItem | undefined {
    const item = this.get(id)
    if (!item) return undefined
    Object.assign(item, patch)
    item.version = (item.version ?? 1) + 1
    item.history.push({
      version: item.version,
      title: item.title,
      body: item.body,
      sourceUrl: item.sourceUrl,
      status: item.status,
      changedBy,
      changedAt: now(),
    })
    this.persist()
    return item
  }

  requestReview(id: string, by: string): ContentItem | undefined {
    const item = this.get(id)
    if (!item || item.status !== 'draft') return item
    item.status = 'pendingReview'
    item.history.push(this.snapshot(item, by, 'maker submitted for review'))
    item.version += 1
    this.persist()
    return item
  }

  approve(id: string, by: string): ContentItem | undefined {
    const item = this.get(id)
    if (!item || item.status !== 'pendingReview') return item
    item.status = 'published'
    item.history.push(this.snapshot(item, by, 'checker approved & published'))
    item.version += 1
    this.persist()
    return item
  }

  reject(id: string, by: string, note = 'checker rejected'): ContentItem | undefined {
    const item = this.get(id)
    if (!item || item.status !== 'pendingReview') return item
    item.status = 'draft'
    item.history.push(this.snapshot(item, by, note))
    item.version += 1
    this.persist()
    return item
  }

  archive(id: string, by: string): ContentItem | undefined {
    const item = this.get(id)
    if (!item || item.status !== 'published') return item
    item.status = 'archived'
    item.history.push(this.snapshot(item, by, 'archived'))
    item.version += 1
    this.persist()
    return item
  }

  rollback(id: string, version: number, by: string): ContentItem | undefined {
    const item = this.get(id)
    if (!item) return undefined
    const snapshot = [...item.history]
      .reverse()
      .find((entry) => entry.version === version)
    if (!snapshot) return undefined
    item.title = snapshot.title
    item.body = snapshot.body
    item.sourceUrl = snapshot.sourceUrl
    item.status = 'published'
    item.version = (item.version ?? 1) + 1
    item.history.push({
      version: item.version,
      title: item.title,
      body: item.body,
      sourceUrl: item.sourceUrl,
      status: 'published',
      changedBy: by,
      changedAt: now(),
      note: `rolled back to version ${version}`,
    })
    this.persist()
    return item
  }

  resetToSeed(): void {
    this.items = seedContent()
    this.persist()
  }

  private snapshot(item: ContentItem, changedBy: string, note: string): ContentItem['history'][number] {
    return {
      version: item.version,
      title: item.title,
      body: item.body,
      sourceUrl: item.sourceUrl,
      status: item.status,
      changedBy,
      changedAt: now(),
      note,
    }
  }
}

export const contentRepository = new ContentRepository()