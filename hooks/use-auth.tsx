"use client"

import { useEffect, useState } from "react"

interface AuthContextType {
  userEmail: string
}

export function useAuth(): AuthContextType {
  const [userEmail, setUserEmail] = useState("")

  useEffect(() => {
    // Get email from sessionStorage (set during login)
    const sessionEmail = sessionStorage.getItem("userEmail") || ""
    setUserEmail(sessionEmail)

    // Listen for storage changes from other components
    const handleStorageChange = () => {
      const updatedEmail = sessionStorage.getItem("userEmail") || ""
      setUserEmail(updatedEmail)
    }

    window.addEventListener("storage", handleStorageChange)
    return () => window.removeEventListener("storage", handleStorageChange)
  }, [])

  return { userEmail }
}
