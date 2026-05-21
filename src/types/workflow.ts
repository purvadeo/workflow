import { Node, Edge, NodeChange, EdgeChange, Connection } from "@xyflow/react"

export interface HistoryState {
    nodes: Node[]
    edges: Edge[]
}

export interface SimulationLog {
    id: number
    message: string
    nodeId?: string
    data?: any
    type: 'system' | 'action' | 'logic' | 'success' | 'error'
    timestamp: string
}

export interface SimulationState {
    active: boolean
    isPaused: boolean
    nodes: string[]
    edges: string[]
    data: any
    logs: SimulationLog[]
    path: string[]
}

export interface ValidationError {
    id: number
    type: string
    nodeId?: string
    message: string
    severity: 'error' | 'warning'
}

export interface WorkflowStore {
    // Auth
    isAuthenticated: boolean
    setIsAuthenticated: (val: boolean) => void

    // Flow
    nodes: Node[]
    edges: Edge[]
    currentWorkflowId: string | null
    setNodes: (nodes: Node[]) => void
    setEdges: (edges: Edge[]) => void
    onNodesChange: (changes: NodeChange[]) => void
    onEdgesChange: (changes: EdgeChange[]) => void
    onConnect: (connection: Connection) => void
    addNode: (node: Node) => void
    updateNodeData: (nodeId: string, data: any) => void
    resetWorkflow: () => void
    setCurrentWorkflowId: (id: string | null) => void
    autoLayout: (direction?: 'TB' | 'LR') => void
    saveWorkflow: (name: string) => Promise<any>
    exportToJson: () => void

    // History
    past: HistoryState[]
    future: HistoryState[]
    recordState: () => void
    undo: () => void
    redo: () => void

    // Validation
    errors: ValidationError[]
    addError: (error: Omit<ValidationError, 'id'>) => void
    removeError: (errorId: number) => void
    clearErrors: () => void
    validateWorkflow: () => boolean

    // Simulation
    simulation: SimulationState
    startSimulation: (initialData?: any) => void
    stopSimulation: () => void
    stepSimulation: () => void

    // Templates
    addTemplate: (templateNodes: Node[], templateEdges: Edge[], position: { x: number, y: number }) => void
}
