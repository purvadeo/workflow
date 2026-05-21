"use client"

import { Handle, Position } from '@xyflow/react'
import { Box, Typography, Paper } from '@mui/material'
import FlashOnIcon from '@mui/icons-material/FlashOn'
import FilterAltIcon from '@mui/icons-material/FilterAlt'
import SendIcon from '@mui/icons-material/Send'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import AltRouteIcon from '@mui/icons-material/AltRoute'
import React from 'react'
import LoginIcon from '@mui/icons-material/Login'
import LogoutIcon from '@mui/icons-material/Logout'
import ErrorIcon from '@mui/icons-material/Error'
import WarningIcon from '@mui/icons-material/Warning'
import { useWorkflowStore } from '@/src/app/store/workflowStore'

const getIcon = (type: string) => {
    if (type.startsWith('entry')) return <LoginIcon sx={{ fontSize: 16, color: '#fff' }} />
    if (type.startsWith('trigger')) return <FlashOnIcon sx={{ fontSize: 16, color: '#fff' }} />
    if (type.startsWith('filter')) return <FilterAltIcon sx={{ fontSize: 16, color: '#fff' }} />
    if (type.startsWith('action')) return <SendIcon sx={{ fontSize: 16, color: '#fff' }} />
    if (type.startsWith('flow_wait')) return <AccessTimeIcon sx={{ fontSize: 16, color: '#fff' }} />
    if (type.startsWith('flow_choice') || type.startsWith('logic') || type.startsWith('condition')) return <AltRouteIcon sx={{ fontSize: 16, color: '#fff' }} />
    if (type.startsWith('end')) return <LogoutIcon sx={{ fontSize: 16, color: '#fff' }} />
    return null
}

const getColor = (type: string) => {
    if (type.startsWith('entry')) return '#6366f1' // Indigo
    if (type.startsWith('trigger')) return '#f59e0b' // Amber
    if (type.startsWith('logic')) return '#8b5cf6' // Violet
    if (type.startsWith('condition')) return '#ec4899' // Pink
    if (type.startsWith('action')) return '#10b981' // Emerald
    if (type.startsWith('flow')) return '#f97316' // Orange
    if (type === 'end_success') return '#10b981'
    if (type.startsWith('end')) return '#ef4444' // Red
    return '#64748b'
}

export default function CustomNode({ id, data, type, selected }: any) {
    const { errors, simulation } = useWorkflowStore()
    const color = getColor(type)
    const icon = getIcon(type)
    
    const nodeErrors = errors.filter((e: any) => e.nodeId === id)
    const hasError = nodeErrors.some((e: any) => e.severity === 'error')
    const hasWarning = nodeErrors.some((e: any) => e.severity === 'warning')
    const isActive = simulation.active && simulation.nodes.includes(id)
    const isVisited = simulation.active && (simulation.path.includes(id) || simulation.edges.some(eid => eid.includes(id)))
    
    const cases = data.cases || []

    return (
        <Paper
            elevation={isActive ? 12 : (selected ? 6 : 2)}
            className={`${isActive ? 'node-active' : ''} ${hasError && selected ? 'node-error' : ''}`}
            sx={{
                minWidth: 200,
                borderRadius: '12px',
                overflow: 'visible',
                border: isActive 
                    ? `2px solid #2563eb` 
                    : (selected ? `2px solid ${color}` : (hasError ? '2px solid #ef4444' : (hasWarning ? '2px solid #f59e0b' : '1px solid rgba(0,0,0,0.08)'))),
                transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                backgroundColor: isVisited && !isActive ? 'rgba(248, 250, 252, 0.95)' : '#fff',
                position: 'relative',
                opacity: simulation.active && !isVisited && !isActive ? 0.4 : 1,
            }}
        >
            {/* Status Indicator */}
            {(hasError || hasWarning) && (
                <Box sx={{
                    position: 'absolute',
                    top: -10,
                    right: -10,
                    zIndex: 10,
                    backgroundColor: hasError ? '#ef4444' : '#f59e0b',
                    borderRadius: '50%',
                    width: 22,
                    height: 22,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '2px solid #fff',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
                }}>
                    {hasError ? <ErrorIcon sx={{ fontSize: 14, color: '#fff' }} /> : <WarningIcon sx={{ fontSize: 14, color: '#fff' }} />}
                </Box>
            )}

            <Handle type="target" position={Position.Top} style={{ background: color, width: 8, height: 8, border: '2px solid #fff' }} />

            <Box sx={{
                backgroundColor: color,
                px: 1.5,
                py: 0.8,
                borderTopLeftRadius: '10px',
                borderTopRightRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                gap: 1
            }}>
                {icon}
                <Typography variant="caption" sx={{ color: '#fff', fontWeight: 800, textTransform: 'uppercase', letterSpacing: 1, fontSize: '0.65rem' }}>
                    {type.split('_')[0]}
                </Typography>
            </Box>

            <Box sx={{ p: 2 }}>
                <Typography variant="body2" sx={{ fontWeight: 700, color: '#1e293b', mb: 0.5 }}>
                    {data.label}
                </Typography>
                {data.description && (
                    <Typography variant="caption" sx={{ color: '#64748b', display: 'block', lineHeight: 1.3 }}>
                        {data.description}
                    </Typography>
                )}
            </Box>

            {/* Specialized Branch UI */}
            {type === 'condition_if_else' ? (
                <Box sx={{ borderTop: '1px solid rgba(0,0,0,0.05)', mt: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', px: 2, py: 1 }}>
                        <Typography variant="caption" sx={{ color: '#10b981', fontWeight: 800, fontSize: '0.6rem' }}>YES</Typography>
                        <Typography variant="caption" sx={{ color: '#ef4444', fontWeight: 800, fontSize: '0.6rem' }}>NO</Typography>
                    </Box>
                    <Handle type="source" position={Position.Bottom} id="true" style={{ background: '#10b981', width: 8, height: 8, left: '25%', border: '2px solid #fff' }} />
                    <Handle type="source" position={Position.Bottom} id="false" style={{ background: '#ef4444', width: 8, height: 8, left: '75%', border: '2px solid #fff' }} />
                </Box>
            ) : type === 'condition_switch' ? (
                <Box sx={{ borderTop: '1px solid rgba(0,0,0,0.05)', mt: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-around', px: 1, py: 0.8, gap: 1 }}>
                        {cases.map((c: any) => (
                            <Typography key={c.id} variant="caption" sx={{ fontSize: '0.55rem', color: '#64748b', fontWeight: 700 }}>
                                {c.label.substring(0, 4)}
                            </Typography>
                        ))}
                    </Box>
                    {cases.map((c: any, i: number) => (
                        <Handle 
                            key={c.id}
                            type="source" 
                            position={Position.Bottom} 
                            id={c.id} 
                            style={{ 
                                background: color, 
                                width: 8, 
                                height: 8, 
                                left: `${(i + 1) * (100 / (cases.length + 1))}%`,
                                border: '2px solid #fff'
                            }} 
                        />
                    ))}
                    {cases.length === 0 && (
                         <Handle type="source" position={Position.Bottom} style={{ background: color, width: 8, height: 8, border: '2px solid #fff' }} />
                    )}
                </Box>
            ) : type.startsWith('end') ? null : (
                <Handle type="source" position={Position.Bottom} style={{ background: color, width: 8, height: 8, border: '2px solid #fff' }} />
            )}
        </Paper>
    )
}
