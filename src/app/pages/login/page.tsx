"use client"

import { useState } from "react"
import Navbar from "@/src/components/Navbar"
import { Button, TextField, Box, Container, Typography, Paper } from "@mui/material"
import { useWorkflowStore } from "@/src/app/store/workflowStore"
import { useRouter } from "next/navigation"
import Link from "next/link"

export default function Login() {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const { setIsAuthenticated } = useWorkflowStore()
    const router = useRouter()

    const handleLogin = async () => {
        if (!email || !password) {
            alert("Please enter email and password")
            return
        }

        try {
            const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
            })

            const data = await response.json()

            if (response.ok) {
                console.log("Login successful")
                setIsAuthenticated(true)
                localStorage.setItem("isLoggedIn", "true")
                localStorage.setItem("user", JSON.stringify(data.user))
                router.push("/")
            } else {
                alert(data.message || "Login failed")
            }
        } catch (error) {
            console.error("Login error:", error)
            alert("Something went wrong")
        }
    }

    return (
        <Box>
            <Navbar />
            <Container maxWidth="xs">
                <Paper elevation={3} sx={{ p: 4, mt: 10 }}>
                    <Typography variant="h5" sx={{ mb: 3, textAlign: 'center' }}>
                        Login
                    </Typography>
                    <TextField
                        label="Email"
                        fullWidth
                        onChange={(e) => setEmail(e.target.value)}
                        sx={{ mb: 2 }}
                    />

                    <TextField
                        label="Password"
                        type="password"
                        fullWidth
                        onChange={(e) => setPassword(e.target.value)}
                        sx={{ mb: 3 }}
                    />

                    <Button
                        variant="contained"
                        fullWidth
                        size="large"
                        onClick={handleLogin}
                        sx={{ mb: 2 }}
                    >
                        Login
                    </Button>

                    <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="body2">
                            Don't have an account?{" "}
                            <Link href="/pages/register" style={{ color: '#1976d2', textDecoration: 'none' }}>
                                Register here
                            </Link>
                        </Typography>
                    </Box>
                </Paper>
            </Container>
        </Box>
    )
}