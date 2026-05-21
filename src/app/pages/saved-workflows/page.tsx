"use client"
import { useEffect, useState } from "react"
import { 
    Container, Box, Typography, Paper, Grid, Card, CardContent, 
    CardActions, Button, Chip, Divider, IconButton, Tooltip, Menu, MenuItem, ListItemIcon
} from "@mui/material"
import { 
    AccountTree, Timeline, CalendarToday, ArrowForward, 
    MoreVert, Visibility, Delete, Edit, VisibilityOutlined
} from "@mui/icons-material"
import Navbar from "@/src/components/Navbar"
import { useWorkflowStore } from "@/src/app/store/workflowStore"
import { useRouter } from "next/navigation"

export default function SavedWorkflows() {
    const [workflows, setWorkflows] = useState<any[]>([])
    const { isAuthenticated, setIsAuthenticated } = useWorkflowStore()
    const router = useRouter()
    
    // Menu state
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [selectedWf, setSelectedWf] = useState<any>(null);
    const open = Boolean(anchorEl);

    useEffect(() => {
        const loggedIn = localStorage.getItem("isLoggedIn") === "true"
        if (loggedIn) {
            setIsAuthenticated(true)
            fetchWorkflows()
        } else if (!isAuthenticated) {
            router.push("/pages/login")
        }
    }, [isAuthenticated, setIsAuthenticated, router])

    const fetchWorkflows = async () => {
        try {
            const res = await fetch('/api/workflows')
            const data = await res.json()
            setWorkflows(data)
        } catch (error) {
            console.error("Failed to fetch workflows:", error)
        }
    }

    const handleMenuOpen = (event: React.MouseEvent<HTMLButtonElement>, wf: any) => {
        setAnchorEl(event.currentTarget);
        setSelectedWf(wf);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
        setSelectedWf(null);
    };

    const handleDeleteWorkflow = async (id?: string) => {
        const workflowId = id || selectedWf?.id;
        if (!workflowId) return;

        if (!confirm("Are you sure you want to delete this workflow? This action cannot be undone.")) return;

        try {
            const res = await fetch(`/api/workflows/${workflowId}`, {
                method: 'DELETE',
            })
            if (res.ok) {
                setWorkflows(workflows.filter(wf => wf.id !== workflowId))
                handleMenuClose();
            } else {
                alert("Failed to delete workflow.")
            }
        } catch (error) {
            console.error("Delete failed:", error)
        }
    }

    const loadWorkflow = (workflow: any, mode: 'preview' | 'edit' = 'edit') => {
        router.push(`/workflows/${workflow.id}?mode=${mode}`)
    }

    if (!isAuthenticated) return null

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
            <Navbar />
            <Container maxWidth="lg" sx={{ mt: 5, mb: 5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                    <Box>
                        <Typography variant="h3" fontWeight="600" sx={{ color: '#1a237e', letterSpacing: '-0.5px' }}>
                            All Workflows
                        </Typography>
                        <Typography variant="body1" color="text.secondary">
                            Manage and organize your custom-built logic structures.
                        </Typography>
                    </Box>
                    <Button 
                        variant="contained" 
                        startIcon={<AccountTree />}
                        onClick={() => router.push("/")}
                        sx={{ borderRadius: 2, px: 3, py: 1, backgroundColor: '#1a237e', '&:hover': { backgroundColor: '#283593' } }}
                    >
                        New Workflow
                    </Button>
                </Box>

                {workflows.length === 0 ? (
                    <Paper sx={{ p: 5, textAlign: 'center', backgroundColor: '#fff', borderRadius: 4, boxShadow: '0 8px 32px rgba(0,0,0,0.05)' }}>
                        <AccountTree sx={{ fontSize: 60, color: 'divider', mb: 2 }} />
                        <Typography variant="h6" color="text.secondary">No workflows found yet.</Typography>
                        <Button variant="text" sx={{ mt: 2 }} onClick={() => router.push("/")}>Start building now</Button>
                    </Paper>
                ) : (
                    <Grid container spacing={3}>
                        {workflows.map((wf: any) => (
                            <Grid key={wf.id} size={{ xs: 12, sm: 6, md: 4 }}>
                                <Card sx={{ 
                                    height: '100%', 
                                    display: 'flex', 
                                    flexDirection: 'column', 
                                    borderRadius: 4, 
                                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                                    overflow: 'hidden',
                                    border: '1px solid #edf2f7',
                                    '&:hover': {
                                        transform: 'translateY(-8px)',
                                        boxShadow: '0 12px 24px rgba(0,0,0,0.1)',
                                        borderColor: '#1a237e'
                                    }
                                }}>
                                    <Box sx={{ height: 8, backgroundColor: '#1a237e' }} />
                                    <CardContent sx={{ flexGrow: 1, p: 3 }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                                            <Typography variant="h5" component="div" fontWeight="700" sx={{ color: '#2d3748' }}>
                                                {wf.name || "Untitled"}
                                            </Typography>
                                            <IconButton size="small" onClick={(e) => handleMenuOpen(e, wf)}>
                                                <MoreVert fontSize="small" />
                                            </IconButton>
                                        </Box>
                                        
                                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1, color: 'text.secondary' }}>
                                            <CalendarToday sx={{ fontSize: 16, mr: 1 }} />
                                            <Typography variant="caption">{new Date(wf.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' })}</Typography>
                                        </Box>

                                        <Divider sx={{ my: 2 }} />
                                        
                                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                                            <Chip 
                                                icon={<AccountTree style={{ fontSize: 14 }} />} 
                                                label={`${wf.nodes?.length || 0} Nodes`} 
                                                size="small" 
                                                sx={{ backgroundColor: '#e8eaf6', color: '#3f51b5', fontWeight: 600 }}
                                            />
                                            <Chip 
                                                icon={<Timeline style={{ fontSize: 14 }} />} 
                                                label={`${wf.edges?.length || 0} Edges`} 
                                                size="small" 
                                                sx={{ backgroundColor: '#f5f5f5', color: '#616161', fontWeight: 600 }}
                                            />
                                        </Box>
                                    </CardContent>

                                    <CardActions sx={{ p: 2, pt: 0, justifyContent: 'flex-end' }}>
                                        <Button 
                                            endIcon={<ArrowForward />} 
                                            size="small" 
                                            variant="contained" 
                                            sx={{ borderRadius: 1.5, textTransform: 'none', backgroundColor: '#1a237e' }}
                                            onClick={() => loadWorkflow(wf, 'edit')}
                                        >
                                            Open Workflow
                                        </Button>
                                    </CardActions>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                )}

                {/* Actions Menu */}
                <Menu
                    anchorEl={anchorEl}
                    open={open}
                    onClose={handleMenuClose}
                    transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                    anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                    PaperProps={{
                        elevation: 3,
                        sx: { borderRadius: 2, minWidth: 150, mt: 1 }
                    }}
                >
                    <MenuItem onClick={() => { loadWorkflow(selectedWf, 'preview'); handleMenuClose(); }}>
                        <ListItemIcon><VisibilityOutlined fontSize="small" /></ListItemIcon>
                        Preview
                    </MenuItem>
                    <MenuItem onClick={() => { loadWorkflow(selectedWf, 'edit'); handleMenuClose(); }}>
                        <ListItemIcon><Edit fontSize="small" /></ListItemIcon>
                        Edit
                    </MenuItem>
                    <Divider />
                    <MenuItem onClick={() => handleDeleteWorkflow()} sx={{ color: 'error.main' }}>
                        <ListItemIcon><Delete fontSize="small" color="error" /></ListItemIcon>
                        Delete
                    </MenuItem>
                </Menu>
            </Container>
        </Box>
    )
}
