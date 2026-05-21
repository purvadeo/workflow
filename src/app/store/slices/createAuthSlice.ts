import { StateCreator } from 'zustand'
import { WorkflowStore } from '@/src/types/workflow'

export interface AuthSlice {
    isAuthenticated: boolean
    setIsAuthenticated: (val: boolean) => void
}

export const createAuthSlice: StateCreator<WorkflowStore, [], [], AuthSlice> = (set) => ({
    isAuthenticated: false,
    setIsAuthenticated: (val) => set({ isAuthenticated: val }),
})
