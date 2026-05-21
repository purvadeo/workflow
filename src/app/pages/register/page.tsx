"use client"

import { useState } from "react"
import Navbar from "@/src/components/Navbar"
import { Button, TextField, Box, Container, Typography, Paper } from "@mui/material"
import { useRouter } from "next/navigation"
import Link from "next/link"

export default function Register() {
    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const router = useRouter()

    const handleRegister = async () => {
        if (!email || !password || !name) {
            alert("Please fill in all fields")
            return
        }

        if (password !== confirmPassword) {
            alert("Passwords do not match")
            return
        }

        try {
            const response = await fetch("/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, password })
            })

            if (response.ok) {
                alert("Registration successful! Please login.")
                router.push("/pages/login")
            } else {
                const error = await response.json()
                alert(error.message || "Registration failed")
            }
        } catch (error) {
            console.error("Registration error:", error)
            alert("Something went wrong")
        }
    }

    return (
        <Box>
            <Navbar />
            <Container maxWidth="xs">
                <Paper elevation={3} sx={{ p: 4, mt: 8 }}>
                    <Typography variant="h5" sx={{ mb: 3, textAlign: 'center' }}>
                        Create Account
                    </Typography>
                    
                    <TextField
                        label="Full Name"
                        fullWidth
                        onChange={(e) => setName(e.target.value)}
                        sx={{ mb: 2 }}
                    />

                    <TextField
                        label="Email Address"
                        fullWidth
                        onChange={(e) => setEmail(e.target.value)}
                        sx={{ mb: 2 }}
                    />

                    <TextField
                        label="Password"
                        type="password"
                        fullWidth
                        onChange={(e) => setPassword(e.target.value)}
                        sx={{ mb: 2 }}
                    />

                    <TextField
                        label="Confirm Password"
                        type="password"
                        fullWidth
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        sx={{ mb: 3 }}
                    />

                    <Button
                        variant="contained"
                        fullWidth
                        size="large"
                        onClick={handleRegister}
                        sx={{ mb: 2 }}
                    >
                        Register
                    </Button>

                    <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="body2">
                            Already have an account?{" "}
                            <Link href="/pages/login" style={{ color: '#1976d2', textDecoration: 'none' }}>
                                Login here
                            </Link>
                        </Typography>
                    </Box>
                </Paper>
            </Container>
        </Box>
    )
}
