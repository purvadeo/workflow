"use client"
import { MiniMap } from "@xyflow/react"

export default function FlowMiniMap() {
    const nodeColor = (node: any) => {
        const { type } = node
        if (type?.startsWith('trigger')) return '#fbc02d'
        if (type?.startsWith('filter')) return '#2196f3'
        if (type?.startsWith('action')) return '#4caf50'
        if (type?.startsWith('flow_wait')) return '#ff7043'
        if (type?.startsWith('flow_choice')) return '#9c27b0'
        return '#a1a1a1'
    };

    const nodeStrokeColor = (node: any) => {
        const { type } = node
        if (type?.startsWith('trigger')) return '#f9a825'
        if (type?.startsWith('filter')) return '#1976d2'
        if (type?.startsWith('action')) return '#388e3c'
        if (type?.startsWith('flow_wait')) return '#e64a19'
        if (type?.startsWith('flow_choice')) return '#7b1fa2'
        return '#757575'
    };

    return (
        <MiniMap
            nodeColor={nodeColor}
            nodeStrokeColor={nodeStrokeColor}
            nodeStrokeWidth={3}
            zoomable
            pannable
            maskColor="rgba(240, 242, 245, 0.7)"
            style={{
                backgroundColor: '#ffffff',
                border: '1px solid #000000',
                borderRadius: '1px',
                width: 250,
                height: 180,
                boxShadow: '5',
                margin: '10px'
            }}
        />
    )
}
