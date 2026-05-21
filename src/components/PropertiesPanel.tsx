"use client"

import { Box, Typography, TextField, IconButton, Divider, Paper, Button, FormControl, InputLabel, Select, MenuItem } from "@mui/material"
import { Delete, Close, Save, Add } from "@mui/icons-material"
import { useState, useEffect } from "react"

interface PropertiesPanelProps {
    node: any
    onUpdate: (id: string, data: any) => void
    onDelete: (id: string) => void
    onClose: () => void
    readOnly?: boolean
}

export default function PropertiesPanel({ node, onUpdate, onDelete, onClose, readOnly = false }: PropertiesPanelProps) {
    const [label, setLabel] = useState(node.data.label || "")
    const [description, setDescription] = useState(node.data.description || "")
    const [waitValue, setWaitValue] = useState(node.data.waitValue || "1")
    const [waitUnit, setWaitUnit] = useState(node.data.waitUnit || "days")
    const [variable, setVariable] = useState(node.data.variable || "")
    const [operator, setOperator] = useState(node.data.operator || "==")
    const [value, setValue] = useState(node.data.value || "")
    const [logicType, setLogicType] = useState(node.data.logicType || "AND")
    const [cases, setCases] = useState(node.data.cases || [])
    const [color, setColor] = useState(node.data.color || "#fff9c4")

    useEffect(() => {
        setLabel(node.data.label || "")
        setDescription(node.data.description || "")
        setWaitValue(node.data.waitValue || "1")
        setWaitUnit(node.data.waitUnit || "days")
        setVariable(node.data.variable || "")
        setOperator(node.data.operator || "==")
        setValue(node.data.value || "")
        setLogicType(node.data.logicType || "AND")
        setCases(node.data.cases || [])
        setColor(node.data.color || "#fff9c4")
    }, [node])

    const handleSave = () => {
        onUpdate(node.id, { label, description, waitValue, waitUnit, variable, operator, value, logicType, cases, color })
    }

    const addCase = () => {
        const newCase = { id: `case_${Date.now()}`, label: `Case ${cases.length + 1}`, value: "" }
        setCases([...cases, newCase])
    }

    const removeCase = (id: string) => {
        setCases(cases.filter((c: any) => c.id !== id))
    }

    const updateCase = (id: string, field: string, val: string) => {
        setCases(cases.map((c: any) => c.id === id ? { ...c, [field]: val } : c))
    }

    return (
        <Paper
            elevation={0}
            className="glass-panel"
            sx={{
                width: 340,
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                borderRadius: 4,
                borderLeft: '1px solid rgba(255, 255, 255, 0.4)',
                backgroundColor: 'rgba(255, 255, 255, 0.6) !important',
                overflow: 'hidden',
                transition: 'all 0.3s ease'
            }}
        >
            <Box sx={{ p: 2.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: 'rgba(255,255,255,0.4)' }}>
                <Box>
                    <Typography variant="h6" sx={{ fontWeight: 800, fontSize: '1rem' }}>Configuration</Typography>
                    <Typography variant="caption" sx={{ color: 'rgba(0,0,0,0.5)', display: 'block' }}>
                        {node.type.replace('_', ' ').toUpperCase()}
                    </Typography>
                </Box>
                <IconButton size="small" onClick={onClose} sx={{ backgroundColor: 'rgba(0,0,0,0.05)' }}>
                    <Close sx={{ fontSize: 18 }} />
                </IconButton>
            </Box>

            <Divider sx={{ opacity: 0.1 }} />

            <Box sx={{ p: 3, flexGrow: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 3.5 }}>
                <Box>
                    <Typography variant="caption" sx={{ color: 'rgba(0,0,0,0.4)', fontWeight: 800, mb: 1.5, display: 'block', letterSpacing: 1 }}>
                        GENERAL SETTINGS
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField
                            fullWidth
                            variant="outlined"
                            label="Node Label"
                            size="small"
                            disabled={readOnly}
                            value={label}
                            onChange={(e) => setLabel(e.target.value)}
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                        />
                        <TextField
                            fullWidth
                            multiline
                            rows={2}
                            variant="outlined"
                            label="Brief Description"
                            size="small"
                            disabled={readOnly}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                        />
                    </Box>
                </Box>

                {node.type === 'flow_wait' && (
                    <Box>
                        <Typography variant="caption" sx={{ color: 'rgba(0,0,0,0.4)', fontWeight: 800, mb: 1.5, display: 'block', letterSpacing: 1 }}>
                            WAIT DURATION
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1.5 }}>
                            <TextField
                                type="number"
                                variant="outlined"
                                size="small"
                                label="Time"
                                disabled={readOnly}
                                value={waitValue}
                                onChange={(e) => setWaitValue(e.target.value)}
                                sx={{ flex: 1, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                            />
                            <Select
                                size="small"
                                disabled={readOnly}
                                value={waitUnit}
                                onChange={(e) => setWaitUnit(e.target.value)}
                                sx={{ flex: 1, borderRadius: 2 }}
                            >
                                <MenuItem value="minutes">Minutes</MenuItem>
                                <MenuItem value="hours">Hours</MenuItem>
                                <MenuItem value="days">Days</MenuItem>
                            </Select>
                        </Box>
                    </Box>
                )}

                {node.type === 'condition_if_else' && (
                    <Box>
                        <Typography variant="caption" sx={{ color: 'rgba(0,0,0,0.4)', fontWeight: 800, mb: 1.5, display: 'block', letterSpacing: 1 }}>
                            LOGIC CONFIGURATION
                        </Typography>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                             <TextField fullWidth size="small" label="Variable Path" placeholder="e.g. user.score" value={variable} onChange={(e) => setVariable(e.target.value)} sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }} />
                             <Select fullWidth size="small" value={operator} onChange={(e) => setOperator(e.target.value)} sx={{ borderRadius: 2 }}>
                                 <MenuItem value="==">Equals</MenuItem>
                                 <MenuItem value="!=">Not Equals</MenuItem>
                                 <MenuItem value=">">Greater Than</MenuItem>
                                 <MenuItem value="<">Less Than</MenuItem>
                             </Select>
                             <TextField fullWidth size="small" label="Value to Match" value={value} onChange={(e) => setValue(e.target.value)} sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }} />
                        </Box>
                    </Box>
                )}

                {node.type === 'condition_switch' && (
                    <Box>
                         <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                            <Typography variant="caption" sx={{ color: 'rgba(0,0,0,0.4)', fontWeight: 800, letterSpacing: 1 }}>
                                BRANCHES
                            </Typography>
                            <Button size="small" startIcon={<Add />} onClick={addCase} sx={{ borderRadius: 2, textTransform: 'none' }}>Add</Button>
                        </Box>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                            {cases.map((c: any) => (
                                <Paper key={c.id} elevation={0} sx={{ p: 2, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.4)', border: '1px solid rgba(0,0,0,0.05)', position: 'relative' }}>
                                    <IconButton size="small" sx={{ position: 'absolute', right: 8, top: 8, color: '#ef4444' }} onClick={() => removeCase(c.id)}>
                                        <Delete fontSize="small" />
                                    </IconButton>
                                    <TextField label="Label" size="small" fullWidth value={c.label} onChange={(e) => updateCase(c.id, 'label', e.target.value)} sx={{ mb: 1.5, '& .MuiOutlinedInput-root': { borderRadius: 2 } }} />
                                    <TextField label="Value" size="small" fullWidth value={c.value} onChange={(e) => updateCase(c.id, 'value', e.target.value)} sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }} />
                                </Paper>
                            ))}
                        </Box>
                    </Box>
                )}
            </Box>

            {!readOnly && (
                <Box sx={{ p: 2.5, backgroundColor: 'rgba(255,255,255,0.4)', borderTop: '1px solid rgba(0,0,0,0.05)' }}>
                    <Box sx={{ display: 'flex', gap: 1.5 }}>
                        <Button
                            fullWidth
                            variant="contained"
                            disableElevation
                            startIcon={<Save />}
                            onClick={handleSave}
                            sx={{ borderRadius: 2.5, py: 1.2, textTransform: 'none', fontWeight: 700, backgroundColor: '#2563eb' }}
                        >
                            Apply Changes
                        </Button>
                        <IconButton 
                            onClick={() => onDelete(node.id)} 
                            sx={{ 
                                borderRadius: 2.5, 
                                border: '1px solid #fee2e2', 
                                color: '#ef4444',
                                backgroundColor: '#fef2f2',
                                '&:hover': { backgroundColor: '#fee2e2' }
                            }}
                        >
                            <Delete />
                        </IconButton>
                    </Box>
                </Box>
            )}
        </Paper>
    )
}
