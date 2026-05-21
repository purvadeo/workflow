import { StateCreator } from 'zustand'
import { WorkflowStore, HistoryState } from '@/src/types/workflow'

export interface HistorySlice {
    past: HistoryState[]
    future: HistoryState[]
    recordState: () => void
    undo: () => void
    redo: () => void
}

export const createHistorySlice: StateCreator<WorkflowStore, [], [], HistorySlice> = (set, get) => ({
    past: [],
    future: [],

    recordState: () => {
        const { nodes, edges, past } = get()
        const newPast = [...past, { nodes: [...nodes], edges: [...edges] }].slice(-20)
        set({ past: newPast, future: [] })
    },

    undo: () => {
        const { nodes, edges, past, future } = get()
        if (past.length === 0) return

        const previous = past[past.length - 1]
        const newPast = past.slice(0, past.length - 1)

        set({
            nodes: previous.nodes,
            edges: previous.edges,
            past: newPast,
            future: [{ nodes, edges }, ...future]
        })
    },

    redo: () => {
        const { nodes, edges, past, future } = get()
        if (future.length === 0) return

        const next = future[0]
        const newFuture = future.slice(1)

        set({
            nodes: next.nodes,
            edges: next.edges,
            past: [...past, { nodes, edges }],
            future: newFuture
        })
    },
})
