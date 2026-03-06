"use client"

import { useState } from "react"
import LoginPage from "@/components/login-page"
import AdminDashboard from "@/components/admin-dashboard"
import CustomerDashboard from "@/components/customer-dashboard"

type UserRole = "admin" | "customer" | null

export default function Home() {
  const [userRole, setUserRole] = useState<UserRole>(null)
  const [userEmail, setUserEmail] = useState("")

  const handleLogin = (email: string, role: UserRole) => {
    setUserEmail(email)
    setUserRole(role)
    sessionStorage.setItem("userEmail", email)
  }

  const handleLogout = () => {
    setUserRole(null)
    setUserEmail("")
    sessionStorage.removeItem("userEmail")
  }

  if (userRole === "admin") {
    return <AdminDashboard userEmail={userEmail} onLogout={handleLogout} />
  }

  if (userRole === "customer") {
    return <CustomerDashboard userEmail={userEmail} onLogout={handleLogout} />
  }

  return <LoginPage onLogin={handleLogin} />
}
