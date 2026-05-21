import { StateCreator } from 'zustand'
import { WorkflowStore, SimulationState, SimulationLog } from '@/src/types/workflow'
import { Edge } from '@xyflow/react'

export interface SimulationSlice {
    simulation: SimulationState
    startSimulation: (initialData?: any) => void
    stopSimulation: () => void
    stepSimulation: () => void
}

export const createSimulationSlice: StateCreator<WorkflowStore, [], [], SimulationSlice> = (set, get) => ({
    simulation: {
        active: false,
        isPaused: false,
        nodes: [],
        edges: [],
        data: {},
        logs: [],
        path: []
    },

    startSimulation: (initialData = {}) => {
        const { nodes, edges, addError } = get()
        const entryNodes = nodes.filter((n: any) => {
            const isEntryType = n.type?.startsWith('entry') || n.type?.startsWith('trigger')
            const hasIncoming = edges.some((e: any) => e.target === n.id)
            return isEntryType && !hasIncoming
        })
        
        if (entryNodes.length === 0) {
            addError({ type: 'SimulationError', message: 'No entry node found to start simulation.', severity: 'error' })
            return
        }

        set({
            simulation: {
                active: true,
                isPaused: false,
                nodes: entryNodes.map((n: any) => n.id),
                edges: [],
                data: initialData,
                logs: [{ 
                    id: Date.now(), 
                    message: 'Simulation started', 
                    data: { ...initialData }, 
                    type: 'system',
                    timestamp: new Date().toLocaleTimeString()
                }],
                path: entryNodes.map((n: any) => n.id)
            }
        })
    },

    stopSimulation: () => {
        set({
            simulation: {
                active: false,
                isPaused: false,
                nodes: [],
                edges: [],
                data: {},
                logs: [],
                path: []
            }
        })
    },

    stepSimulation: () => {
        const { nodes, edges, simulation } = get()
        if (!simulation.active) return
        
        if (simulation.nodes.length === 0) {
            set({ 
                simulation: { 
                    ...simulation, 
                    active: false, 
                    logs: [
                        ...simulation.logs, 
                        { 
                            id: Date.now(), 
                            message: 'Workflow execution completed.', 
                            type: 'success',
                            timestamp: new Date().toLocaleTimeString()
                        }
                    ] 
                } 
            })
            return
        }

        let nextActiveNodes: string[] = []
        let newVisitedEdges: string[] = [...simulation.edges]
        let currentData = { ...simulation.data }
        let newLogs: SimulationLog[] = [...simulation.logs]
        let newPath = [...simulation.path]

        simulation.nodes.forEach((nodeId: string) => {
            const node = nodes.find((n: any) => n.id === nodeId)
            if (!node) return

            // Node Execution Logic
            if (node.type === 'action_update_score') {
                const scoreChange = Number((node.data as any).scoreChange) || 0
                currentData.score = (currentData.score || 0) + scoreChange
                newLogs.push({ 
                    id: Date.now() + Math.random(),
                    message: `Action: [${node.data.label}] - Updated score by ${scoreChange}. Current score: ${currentData.score}`, 
                    nodeId, 
                    data: { ...currentData },
                    type: 'action',
                    timestamp: new Date().toLocaleTimeString()
                })
            } else if (node.type === 'action_send_email') {
                newLogs.push({ 
                    id: Date.now() + Math.random(),
                    message: `Action: [${node.data.label}] - Email sent to ${currentData.email || 'user@example.com'}`, 
                    nodeId, 
                    type: 'action',
                    timestamp: new Date().toLocaleTimeString()
                })
            } else if (node.type?.startsWith('trigger')) {
                newLogs.push({ 
                    id: Date.now() + Math.random(),
                    message: `Trigger activated: ${node.data.label}`, 
                    nodeId, 
                    type: 'system',
                    timestamp: new Date().toLocaleTimeString()
                })
            } else if (node.type === 'flow_wait') {
                const waitTime = (node.data as any).waitTime || '1 day'
                newLogs.push({ 
                    id: Date.now() + Math.random(),
                    message: `Flow: [${node.data.label}] - Waiting for ${waitTime}...`, 
                    nodeId, 
                    type: 'system',
                    timestamp: new Date().toLocaleTimeString()
                })
            } else if (node.type?.startsWith('action')) {
                 newLogs.push({ 
                    id: Date.now() + Math.random(),
                    message: `Executed action: ${node.data.label}`, 
                    nodeId, 
                    type: 'action',
                    timestamp: new Date().toLocaleTimeString()
                })
            }

            // Branching Logic
            const outgoingEdges = edges.filter((e: Edge) => e.source === nodeId)
            
            if (node.type === 'condition_if_else') {
                const nodeData = node.data as any
                const variable = nodeData.variable || 'score'
                const expectedValue = nodeData.value
                const actualValue = currentData[variable]
                
                const result = String(actualValue) === String(expectedValue)
                const handle = result ? 'true' : 'false'
                const edge = outgoingEdges.find((e: Edge) => e.sourceHandle === handle)
                
                newLogs.push({ 
                    id: Date.now() + Math.random(),
                    message: `Logic: [${node.data.label}] - Condition "${variable} == ${expectedValue}" is ${result}`, 
                    nodeId, 
                    type: 'logic',
                    timestamp: new Date().toLocaleTimeString()
                })

                if (edge) {
                    nextActiveNodes.push(edge.target)
                    newVisitedEdges.push(edge.id)
                }
            } else if (node.type === 'condition_switch') {
                const nodeData = node.data as any
                const variable = nodeData.variable || 'score'
                const actualValue = String(currentData[variable])
                const cases = nodeData.cases || []
                
                const matchingCase = cases.find((c: any) => String(c.value) === actualValue)
                const edge = outgoingEdges.find((e: Edge) => e.sourceHandle === (matchingCase?.id || 'default'))
                
                newLogs.push({ 
                    id: Date.now() + Math.random(),
                    message: `Logic: [${node.data.label}] - Switch matched "${matchingCase?.label || 'default'}" (Value: ${actualValue})`, 
                    nodeId, 
                    type: 'logic',
                    timestamp: new Date().toLocaleTimeString()
                })

                if (edge) {
                    nextActiveNodes.push(edge.target)
                    newVisitedEdges.push(edge.id)
                }
            } else {
                outgoingEdges.forEach((edge: any) => {
                    nextActiveNodes.push(edge.target)
                    newVisitedEdges.push(edge.id)
                })
            }
        })

        nextActiveNodes = Array.from(new Set(nextActiveNodes))
        newPath = [...newPath, ...nextActiveNodes]

        set({
            simulation: {
                ...simulation,
                nodes: nextActiveNodes,
                edges: newVisitedEdges,
                data: currentData,
                logs: newLogs,
                path: newPath
            }
        })
    },
})
