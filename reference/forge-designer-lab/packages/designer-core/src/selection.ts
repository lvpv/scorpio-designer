export interface SelectionState {
  selectedId: string
  selectedIds: string[]
  selectedEdgeId: string
}

export function createSelectionState(): SelectionState {
  return {
    selectedId: '',
    selectedIds: [],
    selectedEdgeId: '',
  }
}

export type DesignerMode = 'design' | 'preview'
