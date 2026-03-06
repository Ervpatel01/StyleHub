"use client"

import { Button } from "@/components/ui/button"
import { LogOut, User } from "lucide-react"

interface AdminHeaderProps {
  userEmail: string
  onLogout: () => void
}

export default function AdminHeader({ userEmail, onLogout }: AdminHeaderProps) {
  return (
    <header className="bg-card border-b border-border">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3 sm:py-4">
        <div className="flex items-center justify-between gap-2">
          <div className="font-serif text-lg sm:text-xl md:text-2xl font-semibold text-foreground">StyleHub Admin</div>
          <div className="flex items-center gap-2 sm:gap-4">
            <div className="hidden sm:flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
              <User size={14} className="sm:w-4 sm:h-4" />
              <span className="truncate max-w-[150px]">{userEmail}</span>
            </div>
            <Button onClick={onLogout} variant="outline" size="sm" className="gap-1 sm:gap-2 bg-transparent text-xs sm:text-sm px-2 sm:px-3">
              <LogOut size={14} className="sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
        {/* Mobile email display */}
        <div className="sm:hidden mt-2 pt-2 border-t border-border">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <User size={14} />
            <span className="truncate">{userEmail}</span>
          </div>
        </div>
      </div>
    </header>
  )
}
