import { useId } from 'react'
import type { FieldIds } from './FormField'

/** Stable ids linking label ↔ control ↔ error text. Pass `id` to override. */
export function useFieldIds(id?: string): FieldIds {
  const generated = useId()
  const controlId = id ?? generated
  return { controlId, errorId: `${controlId}-error` }
}
