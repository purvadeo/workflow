import { StateCreator } from 'zustand'
import { WorkflowStore } from '@/src/types/workflow'
import { addEdge, applyNodeChanges, applyEdgeChanges, Node, Edge, NodeChange, EdgeChange, Connection } from '@xyflow/react'
import dagre from 'dagre'

export interface FlowSlice {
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
    addTemplate: (templateNodes: Node[], templateEdges: Edge[], position: { x: number, y: number }) => void
}

export const createFlowSlice: StateCreator<WorkflowStore, [], [], FlowSlice> = (set, get) => ({
    nodes: [],
    edges: [],
    currentWorkflowId: null,

    setNodes: (nodes) => set({ nodes }),
    setEdges: (edges) => set({ edges }),
    setCurrentWorkflowId: (id) => set({ currentWorkflowId: id }),

    onNodesChange: (changes) => {
        set({
            nodes: applyNodeChanges(changes, get().nodes),
        })
    },
    
    onEdgesChange: (changes) => {
        set({
            edges: applyEdgeChanges(changes, get().edges),
        })
    },

    onConnect: (connection) => {
        get().recordState()
        set({
            edges: addEdge(connection, get().edges),
        })
    },

    addNode: (node) => {
        get().recordState()
        set({
            nodes: [...get().nodes, node]
        })
    },

    updateNodeData: (nodeId, data) => {
        get().recordState()
        set({
            nodes: get().nodes.map((node) => {
                if (node.id === nodeId) {
                    return { ...node, data: { ...node.data, ...data } }
                }
                return node
            })
        })
    },

    resetWorkflow: () => set({ 
        nodes: [], 
        edges: [], 
        errors: [],
        past: [], 
        future: [], 
        currentWorkflowId: null 
    }),

    autoLayout: (direction = 'TB') => {
        let { nodes, edges, recordState } = get()
        recordState()

        // Smart Connect Logic
        const categories = {
            entry: nodes.filter((n: Node) => n.type?.startsWith('entry')),
            trigger: nodes.filter((n: Node) => n.type?.startsWith('trigger')),
            logic: nodes.filter((n: Node) => n.type?.startsWith('logic') || n.type?.startsWith('condition')),
            action: nodes.filter((n: Node) => n.type?.startsWith('action')),
            flow: nodes.filter((n: Node) => n.type?.startsWith('flow')),
        }

        const categoryOrder = ['entry', 'trigger', 'logic', 'action', 'flow']
        const newEdges = [...edges]

        for (let i = 0; i < categoryOrder.length - 1; i++) {
            const currentNodes = (categories as any)[categoryOrder[i]]
            const nextNodes = (categories as any)[categoryOrder[i + 1]]

            if (currentNodes?.length > 0 && nextNodes?.length > 0) {
                currentNodes.forEach((sourceNode: Node) => {
                    const hasOutgoing = newEdges.some((e: Edge) => e.source === sourceNode.id)
                    if (!hasOutgoing) {
                        const targetNode = nextNodes.find((n: Node) => !newEdges.some((e: Edge) => e.target === n.id)) || nextNodes[0]
                        if (targetNode && sourceNode.id !== targetNode.id) {
                            newEdges.push({
                                id: `e-${sourceNode.id}-${targetNode.id}`,
                                source: sourceNode.id,
                                target: targetNode.id,
                                animated: true,
                                style: { strokeWidth: 2 }
                            })
                        }
                    }
                })
            }
        }

        // Dagre Layout
        const dagreGraph = new dagre.graphlib.Graph()
        dagreGraph.setDefaultEdgeLabel(() => ({}))
        const nodeWidth = 180
        const nodeHeight = 80
        dagreGraph.setGraph({ rankdir: direction, nodesep: 70, ranksep: 100 })

        nodes.forEach((node: Node) => {
            dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight })
        })

        newEdges.forEach((edge: Edge) => {
            dagreGraph.setEdge(edge.source, edge.target)
        })

        dagre.layout(dagreGraph)

        const laidOutNodes = nodes.map((node: Node) => {
            const nodeWithPosition = dagreGraph.node(node.id)
            return {
                ...node,
                position: {
                    x: nodeWithPosition.x - nodeWidth / 2,
                    y: nodeWithPosition.y - nodeHeight / 2,
                },
            }
        })

        set({ nodes: laidOutNodes, edges: newEdges })
    },

    addTemplate: (templateNodes, templateEdges, position) => {
        get().recordState()
        const timestamp = Date.now()
        const idMap: Record<string, string> = {}
        
        const newNodes = templateNodes.map(node => {
            const newId = `${node.id}_${timestamp}`
            idMap[node.id] = newId
            return {
                ...node,
                id: newId,
                position: {
                    x: node.position.x + position.x,
                    y: node.position.y + position.y
                }
            }
        })

        const newEdges = templateEdges.map(edge => ({
            ...edge,
            id: `e_${idMap[edge.source]}_${idMap[edge.target]}_${timestamp}`,
            source: idMap[edge.source],
            target: idMap[edge.target]
        }))

        set({
            nodes: [...get().nodes, ...newNodes],
            edges: [...get().edges, ...newEdges]
        })
    },

    saveWorkflow: async (name) => {
        const { nodes, edges, currentWorkflowId } = get()
        const userStr = localStorage.getItem("user")
        const user = userStr ? JSON.parse(userStr) : null
        const userId = user?.id || 1 

        const method = currentWorkflowId ? 'PUT' : 'POST'
        const url = currentWorkflowId ? `/api/workflows/${currentWorkflowId}` : '/api/workflows'

        try {
            const res = await fetch(url, {
                method: method,
                body: JSON.stringify({ name, userId, nodes, edges }),
                headers: { 'Content-Type': 'application/json' }
            })
            const data = await res.json()
            if (data.id) {
                set({ currentWorkflowId: data.id })
            }
            return data
        } catch (error) {
            console.error("Save workflow failed:", error)
            return null
        }
    }
})
