"use client"
import Sidebar from "@/src/components/Sidebar"
import WorkflowCanvas from "@/src/components/WorkflowCanvas"
import Navbar from "@/src/components/Navbar"
import { Container, Box, Paper } from "@mui/material"
import { useWorkflowStore } from "@/src/app/store/workflowStore"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

export default function Workflows() {
    const { isAuthenticated, setIsAuthenticated } = useWorkflowStore()
    const router = useRouter()
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const loggedIn = localStorage.getItem("isLoggedIn") === "true"
        if (loggedIn) {
            setIsAuthenticated(true)
        } else if (!isAuthenticated) {
            router.push("/pages/login")
        }
        setLoading(false)
    }, [isAuthenticated, setIsAuthenticated, router])

    if (loading) return null
    if (!isAuthenticated) return null

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
            <Navbar />
            <Box sx={{ display: 'flex', flexGrow: 1, p: 2, gap: 2, backgroundColor: '#f0f2f5' }}>
                <Sidebar />
                <Paper elevation={0} sx={{ flexGrow: 1, p: 1, display: 'flex', flexDirection: 'column', borderRadius: 2, boxShadow: '5' }}>
                    <WorkflowCanvas />
                </Paper>
            </Box>
        </Box>
    )
}