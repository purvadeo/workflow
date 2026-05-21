"use client"

import { AppBar, Toolbar, Typography, Button, Box, Container, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Snackbar, Alert } from "@mui/material"
import Link from "next/link"
import { useWorkflowStore } from "@/src/app/store/workflowStore"
import { useRouter } from "next/navigation"
import { useState } from "react"

export default function Navbar() {
    const { isAuthenticated, setIsAuthenticated, saveWorkflow } = useWorkflowStore()
    const router = useRouter()

    const [openDialog, setOpenDialog] = useState(false)
    const [workflowName, setWorkflowName] = useState("My Workflow")
    const [snackbarOpen, setSnackbarOpen] = useState(false)

    const handleLogout = () => {
        setIsAuthenticated(false)
        localStorage.removeItem("isLoggedIn")
        router.push("/pages/login")
    }

    const handleConfirmSave = async () => {
        if (workflowName.trim()) {
            const data = await saveWorkflow(workflowName)
            if (data?.id) {
                router.push(`/workflows/${data.id}`)
            }
            setOpenDialog(false)
            setSnackbarOpen(true)
        }
    }

    const handleCloseSnackbar = () => {
        setSnackbarOpen(false)
    }

    return (
        <AppBar position="static" color="default" elevation={1} sx={{ backgroundColor: 'white' }}>
            <Container maxWidth="xl">
                <Toolbar disableGutters>
                    <Typography
                        variant="h4"
                        noWrap
                        component="div"
                        sx={{ flexGrow: 1, fontWeight: 700, color: 'primary.main', display: 'flex', alignItems: 'center' }}
                    >
                        WorkFlow
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 2 }}>
                        {isAuthenticated ? (
                            <>
                                <Button component={Link} href="/pages/saved-workflows" color="primary">
                                    View All Workflows
                                </Button>
                                <Button
                                    onClick={() => setOpenDialog(true)}
                                    variant="contained"
                                    color="success"
                                    sx={{ mr: 2 }}
                                >
                                    Save
                                </Button>
                                <Button onClick={handleLogout} variant="outlined" color="error">
                                    Logout
                                </Button>
                            </>
                        ) : (
                            <>
                                <Button component={Link} href="/pages/register" color="inherit">
                                    Register
                                </Button>
                                <Button component={Link} href="/pages/login" variant="outlined" color="primary">
                                    Login
                                </Button>
                            </>
                        )}
                    </Box>
                </Toolbar>
            </Container>

            {/* Save Workflow Dialog */}
            <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
                <DialogTitle>Save Workflow</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Workflow Name"
                        fullWidth
                        variant="outlined"
                        value={workflowName}
                        onChange={(e) => setWorkflowName(e.target.value)}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
                    <Button onClick={handleConfirmSave} variant="contained" color="primary">
                        Save
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Success Snackbar */}
            <Snackbar open={snackbarOpen} autoHideDuration={3000} onClose={handleCloseSnackbar}>
                <Alert onClose={handleCloseSnackbar} severity="success" variant="filled" sx={{ width: '100%' }}>
                    Workflow saved successfully!
                </Alert>
            </Snackbar>
        </AppBar>
    )
}
