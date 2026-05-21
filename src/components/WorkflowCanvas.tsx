"use client"
import { ReactFlow, Background, Controls, Panel, ReactFlowProvider, BackgroundVariant } from "@xyflow/react"
import "@xyflow/react/dist/style.css"
import FlowMiniMap from "./FlowMiniMap"
import { useCallback, useRef, DragEvent, useState, useEffect, useMemo } from "react"
import { useWorkflowStore } from "@/src/app/store/workflowStore"
import { Box, Typography, Paper, IconButton, Divider, Tooltip } from "@mui/material"
import { Delete, Error as ErrorIcon, Close } from "@mui/icons-material"
import CustomNode from "./CustomNode"
import AnnotationNode from "./AnnotationNode"
import PropertiesPanel from "./PropertiesPanel"
import { templates } from '../data/templates'

const nodeTypes = {
    entry_trigger: CustomNode,
    entry_manual: CustomNode,
    entry_scheduled: CustomNode,
    entry_event: CustomNode,
    trigger_page_visit: CustomNode,
    trigger_link_click: CustomNode,
    trigger_form_fill: CustomNode,
    trigger_email_open: CustomNode,
    trigger_email_click: CustomNode,
    trigger_purchase_made: CustomNode,
    trigger_abandoned_cart: CustomNode,
    logic_and_or: CustomNode,
    condition_if_else: CustomNode,
    condition_switch: CustomNode,
    sticky_note: AnnotationNode,
    action_send_email: CustomNode,
    action_update_score: CustomNode,
    action_add_to_list: CustomNode,
    flow_wait: CustomNode,
    flow_choice: CustomNode,
    end_terminate: CustomNode,
    end_success: CustomNode,
    end_fail: CustomNode,
};

const nodeTypeLabels: Record<string, string> = {
    entry_trigger: 'Entry Trigger',
    entry_manual: 'Manual / API Start',
    entry_scheduled: 'Scheduled Start',
    entry_event: 'Event-based Start',
    trigger_page_visit: 'Page Visit',
    trigger_link_click: 'Link Click',
    trigger_form_fill: 'Form Fill',
    trigger_email_open: 'Email Open',
    trigger_email_click: 'Email Clicked',
    trigger_purchase_made: 'Purchase Made',
    trigger_abandoned_cart: 'Abandoned Cart',
    logic_and_or: 'AND / OR Logic',
    condition_if_else: 'If / Else',
    condition_switch: 'Switch Case',
    sticky_note: 'Sticky Note',
    action_send_email: 'Send Email',
    action_update_score: 'Update Score',
    action_add_to_list: 'Add to List',
    flow_wait: 'Wait Step',
    flow_choice: 'Choice (Branch)',
    end_terminate: 'Terminate Flow',
    end_success: 'Goal Reached',
    end_fail: 'Failure / Exit',
};

export default function WorkflowCanvas({ readOnly = false }: { readOnly?: boolean }) {
    const {
        nodes,
        edges,
        errors,
        simulation,
        onNodesChange,
        onEdgesChange,
        onConnect,
        addNode,
        updateNodeData,
        addTemplate,
        setNodes,
        setEdges,
        validateWorkflow,
    } = useWorkflowStore()

    const reactFlowWrapper = useRef<HTMLDivElement>(null)
    const [reactFlowInstance, setReactFlowInstance] = useState<any>(null)
    const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)
    const [showLogs, setShowLogs] = useState(true)

    const displayEdges = useMemo(() => {
        return edges.map((edge: any) => {
            const isVisited = simulation.edges.includes(edge.id)
            const isActive = simulation.active && simulation.nodes.some((nid: string) => edges.find((e: any) => e.id === edge.id)?.source === nid)
            
            return {
                ...edge,
                animated: edge.animated || isVisited || isActive,
                style: {
                    ...edge.style,
                    stroke: isVisited ? '#2563eb' : (isActive ? '#3b82f6' : (edge.style?.stroke || '#cbd5e1')),
                    strokeWidth: isVisited ? 4 : (isActive ? 3 : (edge.style?.strokeWidth || 2)),
                    opacity: simulation.active && !isVisited && !isActive ? 0.2 : 1,
                    transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)'
                }
            }
        })
    }, [edges, simulation.edges, simulation.active, simulation.nodes])

    const selectedNode = useMemo(() =>
        nodes.find((n: any) => n.id === selectedNodeId),
        [nodes, selectedNodeId])

    const onDragOver = useCallback((event: DragEvent) => {
        event.preventDefault()
        event.dataTransfer.dropEffect = 'move'
    }, [])

    const onDrop = useCallback(
        (event: DragEvent) => {
            event.preventDefault()
            if (!reactFlowWrapper.current || !reactFlowInstance || readOnly || simulation.active) return

            const type = event.dataTransfer.getData('application/reactflow')
            const templateId = event.dataTransfer.getData('application/reactflow-template')
            const position = reactFlowInstance.screenToFlowPosition({ x: event.clientX, y: event.clientY })

            if (templateId) {
                const template = templates.find(t => t.id === templateId)
                if (template) addTemplate(template.nodes, template.edges, position)
                return
            }

            if (!type) return

            const newNode = {
                id: `node_${Date.now()}`,
                type,
                position,
                data: {
                    label: nodeTypeLabels[type] || `${type} node`,
                    description: `New ${type.split('_')[0]} step`
                },
                ...(type === 'sticky_note' ? { width: 220, height: 220 } : {})
            }
            addNode(newNode)
        },
        [reactFlowInstance, addNode, addTemplate, readOnly, simulation.active]
    )

    return (
        <ReactFlowProvider>
            <Box sx={{ display: 'flex', flexGrow: 1, height: '100%', overflow: 'hidden', position: 'relative', borderRadius: 4 }}>
                <div
                    id="react-flow-wrapper"
                    ref={reactFlowWrapper}
                    style={{ flexGrow: 1, height: '100%', position: 'relative' }}
                >
                    {simulation.active && <Box className="simulation-mode-overlay" />}
                    
                    <ReactFlow
                        nodes={nodes}
                        edges={displayEdges}
                        onNodesChange={readOnly || simulation.active ? undefined : onNodesChange}
                        onEdgesChange={readOnly || simulation.active ? undefined : onEdgesChange}
                        onConnect={readOnly || simulation.active ? undefined : onConnect}
                        onInit={setReactFlowInstance}
                        onDrop={onDrop}
                        onDragOver={onDragOver}
                        onNodeClick={(_: any, node: any) => setSelectedNodeId(node.id)}
                        onPaneClick={() => setSelectedNodeId(null)}
                        nodeTypes={nodeTypes}
                        nodesDraggable={!readOnly && !simulation.active}
                        nodesConnectable={!readOnly && !simulation.active}
                        elementsSelectable={true}
                        fitView
                        colorMode="light"
                    >
                        <Background color="#cbd5e1" variant={BackgroundVariant.Dots} gap={24} size={1} />
                        <Controls style={{ margin: 16, borderRadius: 8, overflow: 'hidden', border: '1px solid rgba(0,0,0,0.08)' }} />
                        <FlowMiniMap />
                        
                        {simulation.active && showLogs && (
                            <Panel position="top-left">
                                <Paper elevation={0} className="glass-panel-dark" sx={{ p: 0, width: 340, maxHeight: '80vh', display: 'flex', flexDirection: 'column', borderRadius: 5, overflow: 'hidden' }}>
                                    <Box sx={{ p: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                        <Box>
                                            <Typography variant="subtitle2" sx={{ fontWeight: 800, letterSpacing: 0.5 }}>RUN-TIME CONSOLE</Typography>
                                            <Typography variant="caption" sx={{ opacity: 0.6 }}>Logic Execution Stream</Typography>
                                        </Box>
                                        <IconButton size="small" sx={{ color: 'white', opacity: 0.6 }} onClick={() => setShowLogs(false)}><Close sx={{ fontSize: 18 }} /></IconButton>
                                    </Box>
                                    
                                    <Box sx={{ p: 2.5, overflowY: 'auto' }}>
                                        <Typography variant="overline" sx={{ opacity: 0.5, fontWeight: 800, mb: 1.5, display: 'block' }}>DATA PAYLOAD</Typography>
                                        <Box sx={{ mb: 4, p: 2, backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 3, border: '1px solid rgba(255,255,255,0.05)' }}>
                                            <pre style={{ margin: 0, fontSize: '0.75rem', color: '#94a3b8', fontFamily: '"JetBrains Mono", monospace' }}>
                                                {JSON.stringify(simulation.data, null, 2)}
                                            </pre>
                                        </Box>
                                        
                                        <Typography variant="overline" sx={{ opacity: 0.5, fontWeight: 800, mb: 1.5, display: 'block' }}>ACTIVITY LOG</Typography>
                                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                                            {[...simulation.logs].reverse().map((log: any) => (
                                                <Box key={log.id} sx={{ 
                                                    p: 2, 
                                                    borderRadius: 3, 
                                                    borderLeft: `4px solid ${log.type === 'action' ? '#10b981' : log.type === 'logic' ? '#8b5cf6' : '#3b82f6'}`,
                                                    backgroundColor: 'rgba(255,255,255,0.03)',
                                                    transition: 'all 0.3s ease'
                                                }}>
                                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                                        <Typography variant="caption" sx={{ fontWeight: 800, fontSize: '0.6rem', color: log.type === 'action' ? '#10b981' : log.type === 'logic' ? '#8b5cf6' : '#3b82f6', textTransform: 'uppercase' }}>
                                                            {log.type}
                                                        </Typography>
                                                        <Typography variant="caption" sx={{ opacity: 0.4, fontSize: '0.6rem' }}>
                                                            {log.timestamp}
                                                        </Typography>
                                                    </Box>
                                                    <Typography variant="body2" sx={{ fontSize: '0.85rem', lineHeight: 1.5, fontWeight: 500 }}>
                                                        {log.message}
                                                    </Typography>
                                                </Box>
                                            ))}
                                        </Box>
                                    </Box>
                                </Paper>
                            </Panel>
                        )}

                        <Panel position="top-right">
                           {errors.length > 0 && (
                                <Paper elevation={0} className="glass-panel" sx={{ p: 2, maxWidth: 320, borderRadius: 4 }}>
                                    <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1.5, display: 'flex', alignItems: 'center', gap: 1, color: '#ef4444' }}>
                                        <ErrorIcon sx={{ fontSize: 18 }} /> 
                                        Issues Detected ({errors.length})
                                    </Typography>
                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                        {errors.map((error: any, idx: number) => (
                                            <Box 
                                                key={idx} 
                                                sx={{ 
                                                    p: 1.5, 
                                                    borderRadius: 2, 
                                                    backgroundColor: error.severity === 'error' ? 'rgba(239, 68, 68, 0.05)' : 'rgba(245, 158, 11, 0.05)',
                                                    border: `1px solid ${error.severity === 'error' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)'}`,
                                                    cursor: error.nodeId ? 'pointer' : 'default',
                                                    '&:hover': { transform: error.nodeId ? 'translateX(-4px)' : 'none' },
                                                    transition: 'all 0.2s'
                                                }}
                                                onClick={() => {
                                                    if (error.nodeId && reactFlowInstance) {
                                                        const node = nodes.find((n: any) => n.id === error.nodeId)
                                                        if (node) {
                                                            reactFlowInstance.setCenter(node.position.x + 100, node.position.y, { zoom: 1.2, duration: 800 })
                                                            setSelectedNodeId(node.id)
                                                        }
                                                    }
                                                }}
                                            >
                                                <Typography variant="body2" sx={{ fontSize: '0.8rem', fontWeight: 600 }}>
                                                    {error.message}
                                                </Typography>
                                            </Box>
                                        ))}
                                    </Box>
                                </Paper>
                           )}
                        </Panel>
                    </ReactFlow>
                </div>

                {selectedNode && selectedNode.type !== 'sticky_note' && !simulation.active && (
                    <PropertiesPanel
                        node={selectedNode}
                        onUpdate={(id, data) => updateNodeData(id, data)}
                        onDelete={(id) => {
                            setNodes(nodes.filter((n: any) => n.id !== id))
                            setEdges(edges.filter((e: any) => e.source !== id && e.target !== id))
                            setSelectedNodeId(null)
                        }}
                        onClose={() => setSelectedNodeId(null)}
                        readOnly={readOnly}
                    />
                )}
            </Box>
        </ReactFlowProvider>
    )
}