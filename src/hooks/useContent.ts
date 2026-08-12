import { useCallback, useState } from 'react'
import { contentRepository } from '../services/content/ContentRepository'
import {
  ContentItem,
  ContentPatch,
  NewContentInput,
} from '../services/content/types'

export const useContent = () => {
  const [items, setItems] = useState<ContentItem[]>(() => contentRepository.listAll())

  const refresh = useCallback(() => {
    setItems(contentRepository.listAll())
  }, [])

  const create = useCallback((input: NewContentInput, by: string) => {
    contentRepository.create(input, by)
    refresh()
  }, [refresh])

  const update = useCallback((id: string, patch: ContentPatch, by: string) => {
    contentRepository.update(id, patch, by)
    refresh()
  }, [refresh])

  const requestReview = useCallback((id: string, by: string) => {
    contentRepository.requestReview(id, by)
    refresh()
  }, [refresh])

  const approve = useCallback((id: string, by: string) => {
    contentRepository.approve(id, by)
    refresh()
  }, [refresh])

  const reject = useCallback((id: string, by: string, note?: string) => {
    contentRepository.reject(id, by, note)
    refresh()
  }, [refresh])

  const archive = useCallback((id: string, by: string) => {
    contentRepository.archive(id, by)
    refresh()
  }, [refresh])

  const rollback = useCallback((id: string, version: number, by: string) => {
    contentRepository.rollback(id, version, by)
    refresh()
  }, [refresh])

  const reset = useCallback(() => {
    contentRepository.resetToSeed()
    refresh()
  }, [refresh])

  return {
    items,
    refresh,
    create,
    update,
    requestReview,
    approve,
    reject,
    archive,
    rollback,
    reset,
  }
}

export type UseContent = ReturnType<typeof useContent>