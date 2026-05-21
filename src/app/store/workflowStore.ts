import { create } from "zustand"
import { WorkflowStore } from "@/src/types/workflow"
import { createAuthSlice } from "./slices/createAuthSlice"
import { createFlowSlice } from "./slices/createFlowSlice"
import { createHistorySlice } from "./slices/createHistorySlice"
import { createValidationSlice } from "./slices/createValidationSlice"
import { createSimulationSlice } from "./slices/createSimulationSlice"

export const useWorkflowStore = create<WorkflowStore>()((...a) => ({
    ...createAuthSlice(...a),
    ...createFlowSlice(...a),
    ...createHistorySlice(...a),
    ...createValidationSlice(...a),
    ...createSimulationSlice(...a),

    // Unified helper for JSON export (keeping compatibility with existing code)
    exportToJson: () => {
        const { nodes, edges } = a[1]() as WorkflowStore
        const data = {
            nodes,
            edges,
            version: '1.0.0',
            exportedAt: new Date().toISOString()
        }
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `workflow-${new Date().getTime()}.json`
        link.click()
        URL.revokeObjectURL(url)
    },
}))

// Devtools helper for console debugging
if (typeof window !== 'undefined') {
    (window as any).useWorkflowStore = useWorkflowStore
}