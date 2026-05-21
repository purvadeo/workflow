"use client"

import Sidebar from "@/src/components/Sidebar"
import WorkflowCanvas from "@/src/components/WorkflowCanvas"
import Navbar from "@/src/components/Navbar"
import { Box, Paper, Typography, IconButton, Tooltip, Menu, MenuItem, Button, Badge, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Drawer } from "@mui/material"
import { useWorkflowStore } from "@/src/app/store/workflowStore"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import UndoIcon from '@mui/icons-material/Undo'
import RedoIcon from '@mui/icons-material/Redo'
import DownloadIcon from '@mui/icons-material/Download'
import ErrorIcon from '@mui/icons-material/Error'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh'
import AutoStoriesIcon from '@mui/icons-material/AutoStories'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import StopIcon from '@mui/icons-material/Stop'
import SkipNextIcon from '@mui/icons-material/SkipNext'
import Close from '@mui/icons-material/Close'
import { toPng, toJpeg, toSvg } from 'html-to-image'
import { templates } from '../data/templates'

export default function Home() {
    const {
        isAuthenticated,
        setIsAuthenticated,
        resetWorkflow,
        undo,
        redo,
        past,
        future,
        validateWorkflow,
        autoLayout,
        errors,
        exportToJson,
        addTemplate,
        simulation,
        startSimulation,
        stopSimulation,
        stepSimulation
    } = useWorkflowStore()
    
    const router = useRouter()
    const [loading, setLoading] = useState(true)
    const [exportAnchorEl, setExportAnchorEl] = useState<null | HTMLElement>(null)
    const exportOpen = Boolean(exportAnchorEl)
    const [isDataDialogOpen, setIsDataDialogOpen] = useState(false)
    const [isTemplateGalleryOpen, setIsTemplateGalleryOpen] = useState(false)
    const [testData, setTestData] = useState('{\n  "score": 0,\n  "username": "test_user",\n  "tier": "gold"\n}')
    const [isAutoPlaying, setIsAutoPlaying] = useState(false)

    useEffect(() => {
        let interval: any
        if (isAutoPlaying && simulation.active && simulation.nodes.length > 0) {
            interval = setInterval(() => {
                stepSimulation()
            }, 1000)
        } else if (simulation.nodes.length === 0 || !simulation.active) {
            setIsAutoPlaying(false)
        }
        return () => clearInterval(interval)
    }, [isAutoPlaying, simulation.active, simulation.nodes.length, stepSimulation])

    const handleStartSimulation = () => {
        try {
            const data = JSON.parse(testData)
            startSimulation(data)
            setIsDataDialogOpen(false)
        } catch (e) {
            alert("Invalid JSON data")
        }
    }

    useEffect(() => {
        const loggedIn = localStorage.getItem("isLoggedIn") === "true"
        if (loggedIn) {
            setIsAuthenticated(true)
            // resetWorkflow() // Removing this to prevent losing unsaved work on refresh
        } else if (!isAuthenticated) {
            router.push("/pages/login")
        }
        setLoading(false)
    }, [isAuthenticated, setIsAuthenticated, router])

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
                if (e.shiftKey) redo(); else undo();
            } else if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
                redo()
            }
        }
        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [undo, redo])

    const handleExport = (format: 'png' | 'jpeg' | 'svg' | 'json') => {
        setExportAnchorEl(null)
        if (format === 'json') { exportToJson(); return; }
        const wrapper = document.getElementById('react-flow-wrapper')
        if (!wrapper) return
        const filter = (node: HTMLElement) => !['react-flow__minimap', 'react-flow__controls', 'react-flow__panel', 'react-flow__background'].some(c => node?.classList?.contains(c))
        
        let exportPromise
        if (format === 'png') exportPromise = toPng(wrapper, { filter })
        else if (format === 'jpeg') exportPromise = toJpeg(wrapper, { filter, quality: 0.95, backgroundColor: '#ffffff' })
        else if (format === 'svg') exportPromise = toSvg(wrapper, { filter })

        exportPromise?.then((dataUrl) => {
            const link = document.createElement('a')
            link.download = `workflow.${format === 'jpeg' ? 'jpg' : format}`
            link.href = dataUrl
            link.click()
        }).catch(err => console.error('Export failed', err))
    }

    if (loading || !isAuthenticated) return null

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden', backgroundColor: '#f4f7fa' }}>
            <Navbar />
            <Box sx={{ display: 'flex', flexGrow: 1, p: 1, gap: 2, minHeight: 0 }}>
                {/* Sidebar */}
                <Sidebar />

                {/* Main Canvas Area */}
                <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Paper elevation={0} sx={{ p: 1, borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: 'rgba(255,255,255,0.8)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.3)' }}>
                        <Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                <Typography variant="h5" sx={{ fontWeight: 900, letterSpacing: -1 }}>Workflow Studio</Typography>
                                <Box sx={{ px: 1.5, py: 0.5, borderRadius: 2, backgroundColor: simulation.active ? 'rgba(37, 99, 235, 0.1)' : 'rgba(0,0,0,0.05)', border: `1px solid ${simulation.active ? 'rgba(37, 99, 235, 0.2)' : 'rgba(0,0,0,0.05)'}` }}>
                                    <Typography variant="caption" sx={{ fontWeight: 800, color: simulation.active ? '#2563eb' : '#64748b', fontSize: '0.65rem' }}>
                                        {simulation.active ? 'SIMULATION MODE' : 'DESIGN MODE'}
                                    </Typography>
                                </Box>
                            </Box>
                        </Box>

                        <Box sx={{ display: 'flex', gap: 1 }}>
                            {/* Undo/Redo Group */}
                            <Box sx={{ display: 'flex', gap: 0.5, mr: 1 }}>
                                <Tooltip title="Undo (Ctrl+Z)">
                                    <span>
                                        <IconButton onClick={undo} disabled={past.length === 0 || simulation.active} sx={{ borderRadius: 2.5, backgroundColor: '#fff', border: '1px solid rgba(0,0,0,0.05)' }}>
                                            <UndoIcon fontSize="small" />
                                        </IconButton>
                                    </span>
                                </Tooltip>
                                <Tooltip title="Redo (Ctrl+Y)">
                                    <span>
                                        <IconButton onClick={redo} disabled={future.length === 0 || simulation.active} sx={{ borderRadius: 2.5, backgroundColor: '#fff', border: '1px solid rgba(0,0,0,0.05)' }}>
                                            <RedoIcon fontSize="small" />
                                        </IconButton>
                                    </span>
                                </Tooltip>
                            </Box>

                            {/* Tools Group */}
                            <Box sx={{ display: 'flex', gap: 1, borderLeft: '1px solid rgba(0,0,0,0.05)', pl: 2, mr: 1 }}>
                                <Tooltip title="Export Diagram">
                                    <IconButton onClick={(e) => setExportAnchorEl(e.currentTarget)} sx={{ borderRadius: 2.5, backgroundColor: '#fff', border: '1px solid rgba(0,0,0,0.05)' }}>
                                        <DownloadIcon fontSize="small" sx={{ color: '#8b5cf6' }} />
                                    </IconButton>
                                </Tooltip>
                                <Menu anchorEl={exportAnchorEl} open={exportOpen} onClose={() => setExportAnchorEl(null)} PaperProps={{ sx: { borderRadius: 3, mt: 1, boxShadow: '0 10px 40px rgba(0,0,0,0.1)' } }}>
                                    <MenuItem onClick={() => handleExport('png')}>Export PNG</MenuItem>
                                    <MenuItem onClick={() => handleExport('svg')}>Export SVG</MenuItem>
                                    <MenuItem onClick={() => handleExport('json')}>Export JSON</MenuItem>
                                </Menu>

                                <Tooltip title="Template Gallery">
                                    <IconButton onClick={() => setIsTemplateGalleryOpen(true)} disabled={simulation.active} sx={{ borderRadius: 2.5, backgroundColor: '#fff', border: '1px solid rgba(0,0,0,0.05)' }}>
                                        <AutoStoriesIcon fontSize="small" sx={{ color: '#6366f1' }} />
                                    </IconButton>
                                </Tooltip>

                                <Tooltip title="Auto Layout">
                                    <IconButton onClick={() => autoLayout('TB')} disabled={simulation.active} sx={{ borderRadius: 2.5, backgroundColor: '#fff', border: '1px solid rgba(0,0,0,0.05)' }}>
                                        <AutoFixHighIcon fontSize="small" sx={{ color: '#2563eb' }} />
                                    </IconButton>
                                </Tooltip>

                                <Tooltip title="Check Validation">
                                    <IconButton onClick={validateWorkflow} sx={{ borderRadius: 2.5, backgroundColor: '#fff', border: '1px solid rgba(0,0,0,0.05)' }}>
                                        <Badge badgeContent={errors.length} color="error" overlap="circular">
                                            {errors.length > 0 ? <ErrorIcon sx={{ color: '#ef4444' }} /> : <CheckCircleIcon sx={{ color: '#10b981' }} />}
                                        </Badge>
                                    </IconButton>
                                </Tooltip>
                            </Box>

                            {/* Simulation Group */}
                            <Box sx={{ display: 'flex', gap: 1, pl: 2, borderLeft: '1px solid rgba(0,0,0,0.05)' }}>
                                {!simulation.active ? (
                                    <Button
                                        variant="contained"
                                        disableElevation
                                        startIcon={<PlayArrowIcon />}
                                        onClick={() => setIsDataDialogOpen(true)}
                                        sx={{ borderRadius: 3, textTransform: 'none', fontWeight: 800, backgroundColor: '#2563eb', px: 3 }}
                                    >
                                        Run Simulation
                                    </Button>
                                ) : (
                                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', bgcolor: 'rgba(37, 99, 235, 0.08)', p: 0.8, borderRadius: 3, border: '1px solid rgba(37, 99, 235, 0.2)' }}>
                                        <IconButton size="small" color="error" onClick={stopSimulation} sx={{ backgroundColor: '#fff' }}>
                                            <StopIcon fontSize="small" />
                                        </IconButton>
                                        <IconButton size="small" color="primary" onClick={() => setIsAutoPlaying(!isAutoPlaying)} sx={{ backgroundColor: '#fff' }}>
                                            {isAutoPlaying ? <StopIcon sx={{ transform: 'rotate(90deg)', fontSize: 16 }} /> : <PlayArrowIcon sx={{ fontSize: 16 }} />}
                                        </IconButton>
                                        <IconButton size="small" color="primary" onClick={stepSimulation} disabled={isAutoPlaying} sx={{ backgroundColor: '#fff' }}>
                                            <SkipNextIcon fontSize="small" />
                                        </IconButton>
                                        <Typography variant="caption" sx={{ fontWeight: 900, color: '#2563eb', px: 1 }}>SIMULATING</Typography>
                                    </Box>
                                )}
                            </Box>
                        </Box>
                    </Paper>

                    <Paper elevation={0} sx={{ flexGrow: 1, borderRadius: 5, overflow: 'hidden', border: '1px solid rgba(0,0,0,0.05)', backgroundColor: '#fff' }}>
                        <WorkflowCanvas />
                    </Paper>
                </Box>
            </Box>

            {/* Dialogs & Drawers */}
            <Dialog open={isDataDialogOpen} onClose={() => setIsDataDialogOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 5, p: 1 } }}>
                <DialogTitle>
                    <Typography variant="h6" sx={{ fontWeight: 900 }}>Simulate with Data</Typography>
                    <Typography variant="caption" sx={{ color: 'rgba(0,0,0,0.5)' }}>Initialize your workflow execution with JSON payload</Typography>
                </DialogTitle>
                <DialogContent>
                    <TextField
                        fullWidth
                        multiline
                        rows={6}
                        variant="outlined"
                        value={testData}
                        onChange={(e) => setTestData(e.target.value)}
                        sx={{ mt: 2, '& .MuiOutlinedInput-root': { borderRadius: 3, backgroundColor: '#f8fafc', fontFamily: 'monospace', fontSize: '0.85rem' } }}
                    />
                </DialogContent>
                <DialogActions sx={{ p: 3 }}>
                    <Button onClick={() => setIsDataDialogOpen(false)} sx={{ textTransform: 'none', color: '#64748b', fontWeight: 700 }}>Cancel</Button>
                    <Button variant="contained" disableElevation onClick={handleStartSimulation} sx={{ textTransform: 'none', px: 4, borderRadius: 2.5, fontWeight: 800 }}>Start Run</Button>
                </DialogActions>
            </Dialog>

            <Drawer anchor="right" open={isTemplateGalleryOpen} onClose={() => setIsTemplateGalleryOpen(false)} PaperProps={{ sx: { width: 440, borderRadius: '32px 0 0 32px', border: 'none', boxShadow: '-20px 0 60px rgba(0,0,0,0.05)' } }}>
                <Box sx={{ p: 4 }}>
                    <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Box>
                            <Typography variant="h5" sx={{ fontWeight: 900, letterSpacing: -0.5 }}>Blueprint Gallery</Typography>
                            <Typography variant="body2" sx={{ opacity: 0.5 }}>Inject pre-built logic into your canvas</Typography>
                        </Box>
                        <IconButton onClick={() => setIsTemplateGalleryOpen(false)} sx={{ backgroundColor: '#f1f5f9' }}><Close /></IconButton>
                    </Box>

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                        {templates.map((t) => (
                            <Paper key={t.id} elevation={0} onClick={() => { addTemplate(t.nodes, t.edges, { x: 100, y: 100 }); setIsTemplateGalleryOpen(false); }} sx={{ p: 3, borderRadius: 4, border: '1px solid rgba(0,0,0,0.05)', cursor: 'pointer', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', position: 'relative', '&:hover': { transform: 'translateY(-5px)', borderColor: t.color, boxShadow: `0 10px 30px ${t.color}15` } }}>
                                <Box sx={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 8, backgroundColor: t.color, borderRadius: '0 4px 4px 0' }} />
                                <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 0.5 }}>{t.label}</Typography>
                                <Typography variant="body2" sx={{ opacity: 0.6, fontSize: '0.85rem', mb: 2 }}>{t.description}</Typography>
                                <Box sx={{ display: 'flex', gap: 1 }}>
                                    <Box sx={{ px: 1.5, py: 0.5, borderRadius: 2, backgroundColor: '#f1f5f9' }}><Typography variant="caption" sx={{ fontWeight: 800 }}>{t.nodes.length} Nodes</Typography></Box>
                                    <Box sx={{ px: 1.5, py: 0.5, borderRadius: 2, backgroundColor: '#f1f5f9' }}><Typography variant="caption" sx={{ fontWeight: 800 }}>{t.edges.length} Links</Typography></Box>
                                </Box>
                            </Paper>
                        ))}
                    </Box>
                </Box>
            </Drawer>
        </Box>
    )
}
