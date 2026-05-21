"use client"
import Sidebar from "@/src/components/Sidebar"
import WorkflowCanvas from "@/src/components/WorkflowCanvas"
import Navbar from "@/src/components/Navbar"
import { Box, Paper, CircularProgress, Typography, Button, IconButton, Tooltip, Menu, MenuItem, Badge } from "@mui/material"
import { useWorkflowStore } from "@/src/app/store/workflowStore"
import { useRouter, useParams, useSearchParams } from "next/navigation"
import { useEffect, useState, Suspense } from "react"
import UndoIcon from '@mui/icons-material/Undo'
import RedoIcon from '@mui/icons-material/Redo'
import DownloadIcon from '@mui/icons-material/Download'
import ErrorIcon from '@mui/icons-material/Error'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import { toPng, toJpeg, toSvg } from 'html-to-image'

function WorkflowEditorContent() {
    const { 
        isAuthenticated, 
        setIsAuthenticated, 
        setNodes, 
        setEdges, 
        setCurrentWorkflowId,
        undo,
        redo,
        past,
        future,
        validateWorkflow,
        errors
    } = useWorkflowStore()
    const router = useRouter()
    const params = useParams()
    const searchParams = useSearchParams()
    const id = params?.id
    const mode = searchParams.get('mode') || 'edit'
    const isReadOnly = mode === 'preview'
    
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [exportAnchorEl, setExportAnchorEl] = useState<null | HTMLElement>(null)
    const exportOpen = Boolean(exportAnchorEl)

    const handleExportClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setExportAnchorEl(event.currentTarget)
    }

    const handleExportClose = () => {
        setExportAnchorEl(null)
    }

    useEffect(() => {
        const loggedIn = localStorage.getItem("isLoggedIn") === "true"
        if (loggedIn) {
            setIsAuthenticated(true)
            if (id) {
                fetchWorkflow(id as string)
            }
        } else if (!isAuthenticated) {
            router.push("/pages/login")
        }
    }, [isAuthenticated, setIsAuthenticated, router, id])

    const fetchWorkflow = async (workflowId: string) => {
        try {
            setLoading(true)
            const res = await fetch(`/api/workflows/${workflowId}`)
            if (!res.ok) throw new Error("Failed to fetch workflow")
            const data = await res.json()
            
            // Set current workflow ID in store
            setCurrentWorkflowId(data.id)
            
            // Map the database structure back to React Flow format
            const mappedNodes = data.nodes.map((n: any) => ({
                id: n.id,
                type: n.type,
                position: { x: parseFloat(n.positionX), y: parseFloat(n.positionY) },
                data: typeof n.data === 'string' ? JSON.parse(n.data) : n.data
            }))
            
            const mappedEdges = data.edges.map((e: any) => ({
                id: e.id,
                source: e.source,
                target: e.target,
                type: e.type,
                data: typeof e.data === 'string' ? JSON.parse(e.data) : e.data
            }))

            setNodes(mappedNodes)
            setEdges(mappedEdges)
        } catch (err: any) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    // Keyboard shortcuts for Undo/Redo (Only if not read-only)
    useEffect(() => {
        if (isReadOnly) return

        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
                if (e.shiftKey) {
                    redo()
                } else {
                    undo()
                }
            } else if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
                redo()
            }
        }
        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [undo, redo, isReadOnly])

    const handleExport = (format: 'png' | 'jpeg' | 'svg') => {
        handleExportClose()
        const wrapper = document.getElementById('react-flow-wrapper')
        if (!wrapper) return

        const filter = (node: HTMLElement) => {
            if (
                node?.classList?.contains('react-flow__minimap') ||
                node?.classList?.contains('react-flow__controls') ||
                node?.classList?.contains('react-flow__panel') ||
                node?.classList?.contains('react-flow__background')
            ) {
                return false
            }
            return true
        }

        let exportPromise
        if (format === 'png') {
            exportPromise = toPng(wrapper, { filter, backgroundColor: undefined })
        } else if (format === 'jpeg') {
            exportPromise = toJpeg(wrapper, { filter, quality: 0.95, backgroundColor: '#ffffff' })
        } else if (format === 'svg') {
            exportPromise = toSvg(wrapper, { filter, backgroundColor: undefined })
        }

        exportPromise?.then((dataUrl) => {
            const link = document.createElement('a')
            link.download = `workflow-diagram.${format === 'jpeg' ? 'jpg' : format}`
            link.href = dataUrl
            link.click()
        })
        .catch((err) => {
            console.error('Failed to export image', err)
        })
    }

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f0f2f5' }}>
                <CircularProgress />
            </Box>
        )
    }

    if (error) {
        return (
            <Box sx={{ p: 4, textAlign: 'center', mt: 10 }}>
                <Typography color="error" variant="h6">{error}</Typography>
                <Button onClick={() => router.push("/pages/saved-workflows")} sx={{ mt: 2 }}>Back to list</Button>
                <Navbar />
            </Box>
        )
    }

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
            <Navbar />
            <Box sx={{ display: 'flex', flexGrow: 1, p: 1, gap: 2, backgroundColor: '#f0f2f5', minHeight: 0 }}>
                {!isReadOnly && <Sidebar />}
                
                <Paper elevation={0} sx={{ flexGrow: 1, p: 2, display: 'flex', flexDirection: 'column', borderRadius: 2, overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                    <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Box>
                            <Typography variant="h5" fontWeight="bold">
                                {isReadOnly ? "Journey Preview" : "Edit Journey"}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                {isReadOnly ? "View-only mode. All elements are locked." : "Modify your existing workflow structure and logic."}
                            </Typography>
                        </Box>

                        <Box sx={{ display: 'flex', gap: 1 }}>
                            <>
                                <Tooltip title="Export Diagram">
                                    <IconButton 
                                        onClick={handleExportClick}
                                        sx={{ backgroundColor: '#fff', boxShadow: 1, border: '1px solid #e0e0e0', '&:hover': { backgroundColor: '#f8f9fa' } }}
                                    >
                                        <DownloadIcon color="secondary" />
                                    </IconButton>
                                </Tooltip>
                                <Menu
                                    anchorEl={exportAnchorEl}
                                    open={exportOpen}
                                    onClose={handleExportClose}
                                    anchorOrigin={{
                                        vertical: 'bottom',
                                        horizontal: 'right',
                                    }}
                                    transformOrigin={{
                                        vertical: 'top',
                                        horizontal: 'right',
                                    }}
                                >
                                    <MenuItem onClick={() => handleExport('png')}>Export as PNG</MenuItem>
                                    <MenuItem onClick={() => handleExport('jpeg')}>Export as JPG</MenuItem>
                                    <MenuItem onClick={() => handleExport('svg')}>Export as SVG</MenuItem>
                                </Menu>
                            </>
                            {isReadOnly ? (
                                <Button 
                                    variant="outlined" 
                                    size="small" 
                                    onClick={() => router.push(`/workflows/${id}?mode=edit`)}
                                    sx={{ borderRadius: 2 }}
                                >
                                    Switch to Edit
                                </Button>
                            ) : (
                                <>
                                    <Tooltip title={`Check for errors ${errors.length > 0 ? `(${errors.length} found)` : ''}`}>
                                        <IconButton 
                                            onClick={validateWorkflow}
                                            sx={{ 
                                                backgroundColor: '#fff', 
                                                boxShadow: 1, 
                                                border: '1px solid #e0e0e0', 
                                                color: errors.length > 0 ? '#f44336' : '#4caf50',
                                                '&:hover': { backgroundColor: '#f8f9fa' } 
                                            }}
                                        >
                                            <Badge badgeContent={errors.length} color="error" overlap="circular" invisible={errors.length === 0}>
                                                {errors.length > 0 ? <ErrorIcon /> : <CheckCircleIcon />}
                                            </Badge>
                                        </IconButton>
                                    </Tooltip>

                                    <Tooltip title="Undo (Ctrl+Z)">
                                        <span>
                                            <IconButton 
                                                onClick={undo} 
                                                disabled={past.length === 0}
                                                sx={{ backgroundColor: '#fff', boxShadow: 1, border: '1px solid #e0e0e0', '&:hover': { backgroundColor: '#f8f9fa' } }}
                                            >
                                                <UndoIcon />
                                            </IconButton>
                                        </span>
                                    </Tooltip>
                                    <Tooltip title="Redo (Ctrl+Y)">
                                        <span>
                                            <IconButton 
                                                onClick={redo} 
                                                disabled={future.length === 0}
                                                sx={{ backgroundColor: '#fff', boxShadow: 1, border: '1px solid #e0e0e0', '&:hover': { backgroundColor: '#f8f9fa' } }}
                                            >
                                                <RedoIcon />
                                            </IconButton>
                                        </span>
                                    </Tooltip>
                                </>
                            )}
                        </Box>
                    </Box>

                    <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                        <WorkflowCanvas readOnly={isReadOnly} />
                    </Box>
                </Paper>
            </Box>
        </Box>
    )
}

export default function WorkflowEditor() {
    return (
        <Suspense fallback={<Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}><CircularProgress /></Box>}>
            <WorkflowEditorContent />
        </Suspense>
    )
}
