"use client"
import Sidebar from "@/src/components/Sidebar"
import WorkflowCanvas from "@/src/components/WorkflowCanvas"
import Navbar from "@/src/components/Navbar"
import { Box, Paper, CircularProgress, Typography } from "@mui/material"
import { useWorkflowStore } from "@/src/app/store/workflowStore"
import { useRouter, useParams } from "next/navigation"
import { useEffect, useState } from "react"

export default function WorkflowEditor() {
    const { isAuthenticated, setIsAuthenticated, setNodes, setEdges } = useWorkflowStore() as any
    const router = useRouter()
    const params = useParams()
    const id = params?.id
    
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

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
            
            // Map the database structure back to React Flow format
            const mappedNodes = data.nodes.map((n: any) => ({
                id: n.id,
                type: n.type,
                position: { x: n.positionX, y: n.positionY },
                data: n.data
            }))
            const mappedEdges = data.edges.map((e: any) => ({
                id: e.id,
                source: e.source,
                target: e.target,
                type: e.type
            }))

            setNodes(mappedNodes)
            setEdges(mappedEdges)
        } catch (err: any) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
                <CircularProgress />
            </Box>
        )
    }

    if (error) {
        return (
            <Box sx={{ p: 4, textAlign: 'center' }}>
                <Typography color="error">{error}</Typography>
                <Navbar />
            </Box>
        )
    }

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
            <Navbar />
            <Box sx={{ display: 'flex', flexGrow: 1, p: 2, gap: 2, backgroundColor: '#f0f2f5' }}>
                <Sidebar />
                <Paper elevation={0} sx={{ flexGrow: 1, p: 2, display: 'flex', flexDirection: 'column', borderRadius: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                    <WorkflowCanvas />
                </Paper>
            </Box>
        </Box>
    )
}
