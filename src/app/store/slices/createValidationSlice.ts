import { StateCreator } from 'zustand'
import { WorkflowStore, ValidationError } from '@/src/types/workflow'

export interface ValidationSlice {
    errors: ValidationError[]
    addError: (error: Omit<ValidationError, 'id'>) => void
    removeError: (errorId: number) => void
    clearErrors: () => void
    validateWorkflow: () => boolean
}

export const createValidationSlice: StateCreator<WorkflowStore, [], [], ValidationSlice> = (set, get) => ({
    errors: [],
    
    addError: (error) => set({ 
        errors: [...get().errors, { id: Date.now(), ...error }] 
    }),
    
    removeError: (errorId) => set({ 
        errors: get().errors.filter((e) => e.id !== errorId) 
    }),
    
    clearErrors: () => set({ errors: [] }),

    validateWorkflow: () => {
        const { nodes, edges } = get()
        const newErrors: ValidationError[] = []

        // 1. Validation: At least one entry or trigger node at the start
        const entryNodes = nodes.filter((n: any) => {
            const isEntryType = n.type?.startsWith('entry') || n.type?.startsWith('trigger')
            const hasIncoming = edges.some((e: any) => e.target === n.id)
            return isEntryType && !hasIncoming
        })
        
        if (entryNodes.length === 0) {
            newErrors.push({ 
                id: Date.now() + 1,
                type: 'ValidationError', 
                message: 'Workflow must have at least one Entry node.', 
                severity: 'error' 
            })
        }

        // 2. Validation: Every path must reach an End node
        nodes.forEach((node: any) => {
            if (node.type === 'sticky_note') return

            const hasOutgoing = edges.some((edge: any) => edge.source === node.id)
            if (!hasOutgoing && !node.type?.startsWith('end')) {
                newErrors.push({ 
                    id: Date.now() + Math.random(),
                    type: 'ValidationError', 
                    nodeId: node.id, 
                    message: `Workflow ends abruptly at "${node.data.label}". Please connect it to an End node.`, 
                    severity: 'error' 
                })
            }
        })

        // 3. Validation: Every node should be connected
        nodes.forEach((node: any) => {
            if (node.type === 'sticky_note') return
            if (!node.type?.startsWith('entry')) {
                const isConnected = edges.some((edge: any) => edge.target === node.id)
                if (!isConnected) {
                    newErrors.push({ 
                        id: Date.now() + Math.random(),
                        type: 'ValidationError', 
                        nodeId: node.id, 
                        message: `Node "${node.data.label}" is disconnected.`, 
                        severity: 'warning' 
                    })
                }
            }
        })

        // 4. Specific Config Check
        nodes.forEach((node: any) => {
            if (node.type === 'condition_if_else' && !node.data.variable) {
                newErrors.push({ 
                    id: Date.now() + Math.random(),
                    type: 'ValidationError', 
                    nodeId: node.id, 
                    message: `Conditions not set for "${node.data.label}".`, 
                    severity: 'error' 
                })
            }
        })

        set({ errors: newErrors })
        return newErrors.length === 0
    },
})
