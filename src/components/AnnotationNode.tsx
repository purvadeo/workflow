"use client"
 
import { Box, Typography, Paper, TextField } from '@mui/material'
import React, { useState } from 'react'
import { NodeResizer } from '@xyflow/react'
import { useWorkflowStore } from '@/src/app/store/workflowStore'
 
export default function AnnotationNode({ id, data, selected }: any) {
    const { updateNodeData } = useWorkflowStore()
    const [text, setText] = useState(data.label || "Write a note...")
 
    const handleBlur = () => {
        updateNodeData(id, { label: text })
    }
 
    const bgColor = data.color || '#fff9c4' // Default yellow
 
    return (
        <Box sx={{ width: '100%', height: '100%', position: 'relative' }}>
            <NodeResizer 
                isVisible={selected} 
                minWidth={150} 
                minHeight={150} 
                handleStyle={{ width: 8, height: 8, background: '#fbc02d', borderRadius: '2px', border: '1px solid #fff' }}
                lineStyle={{ border: '1px solid #fbc02d' }}
            />
            <Paper
                elevation={selected ? 6 : 2}
                sx={{
                    width: '100%',
                    height: '100%',
                    borderRadius: '2px',
                    p: 2,
                    backgroundColor: bgColor,
                    border: selected ? '2px solid #fbc02d' : '1px solid rgba(0,0,0,0.1)',
                    boxShadow: '2px 2px 10px rgba(0,0,0,0.1)',
                    transition: 'all 0.2s ease',
                    display: 'flex',
                    flexDirection: 'column',
                    cursor: 'text',
                    boxSizing: 'border-box',
                    overflow: 'hidden'
                }}
            >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography 
                    variant="caption" 
                    fontWeight="bold" 
                    sx={{ 
                        color: 'rgba(0,0,0,0.5)', 
                        textTransform: 'uppercase', 
                        fontSize: '0.6rem',
                        letterSpacing: 1
                    }}
                >
                    Annotation
                </Typography>
                
                {selected && (
                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                        {[
                            { name: 'Yellow', value: '#fff9c4' },
                            { name: 'Pink', value: '#ffd1dc' },
                            { name: 'Blue', value: '#e3f2fd' }
                        ].map((c) => (
                            <Box
                                key={c.value}
                                onClick={() => updateNodeData(id, { color: c.value })}
                                sx={{
                                    width: 12,
                                    height: 12,
                                    borderRadius: '50%',
                                    backgroundColor: c.value,
                                    cursor: 'pointer',
                                    border: bgColor === c.value ? '1px solid #000' : '1px solid rgba(0,0,0,0.1)',
                                    '&:hover': { transform: 'scale(1.2)' }
                                }}
                            />
                        ))}
                    </Box>
                )}
            </Box>
            
            <TextField
                fullWidth
                multiline
                variant="standard"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onBlur={handleBlur}
                placeholder="Note content..."
                InputProps={{
                    disableUnderline: true,
                    sx: { 
                        fontSize: '0.9rem', 
                        lineHeight: 1.4,
                        fontFamily: '"Comic Sans MS", "Comic Sans", cursive',
                        color: '#424242',
                        flexGrow: 1,
                        alignItems: 'flex-start',
                        height: '100%',
                        '& textarea': {
                             height: '100% !important',
                             overflow: 'auto !important'
                        }
                    }
                }}
                sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}
            />
            
            <Box sx={{ mt: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                 <Typography variant="caption" sx={{ color: 'rgba(0,0,0,0.3)', fontSize: '0.6rem' }}>
                    {selected ? 'Drag to move • Resize' : 'Click to edit'}
                 </Typography>
                 {selected && (
                     <Box sx={{ 
                         cursor: 'pointer', 
                         color: '#f44336', 
                         display: 'flex', 
                         alignItems: 'center',
                         '&:hover': { opacity: 0.8 }
                     }} onClick={() => {
                        const store = (window as any).useWorkflowStore.getState()
                        store.setNodes(store.nodes.filter((n: any) => n.id !== id))
                        store.setEdges(store.edges.filter((e: any) => e.source !== id && e.target !== id))
                     }}>
                         <Typography variant="caption" sx={{ fontWeight: 'bold' }}>Delete</Typography>
                     </Box>
                 )}
            </Box>
        </Paper>
        </Box>
    )
}
