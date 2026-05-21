'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Trophy, LayoutDashboard, Users, Settings, LogOut, Medal } from 'lucide-react'
import { cn } from '@/lib/utils'

interface NavbarProps {
  username: string
  points: number
  isAdmin: boolean
}

export function Navbar({ username, points, isAdmin }: NavbarProps) {
  const pathname = usePathname()
  const router = useRouter()

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/')
    router.refresh()
  }

  const navItems = isAdmin
    ? [
        { href: '/admin', label: 'Panel Admin', icon: Settings },
        { href: '/admin/users', label: 'Usuarios', icon: Users },
        { href: '/admin/matches', label: 'Partidos', icon: LayoutDashboard },
        { href: '/leaderboard', label: 'Tabla', icon: Medal },
      ]
    : [
        { href: '/dashboard', label: 'Partidos', icon: LayoutDashboard },
        { href: '/my-bets', label: 'Mis Apuestas', icon: Trophy },
        { href: '/leaderboard', label: 'Tabla', icon: Medal },
      ]

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border bg-card/80 backdrop-blur-md">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href={isAdmin ? '/admin' : '/dashboard'} className="flex items-center gap-2">
            <Trophy className="h-6 w-6 text-primary" />
            <span className="hidden font-bold text-lg sm:block gold-shimmer">
              Polla 2026
            </span>
          </Link>

          {/* Nav Items */}
          <div className="flex items-center gap-1 sm:gap-2">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <Button
                  variant={pathname === item.href ? 'default' : 'ghost'}
                  size="sm"
                  className={cn(
                    'gap-2',
                    pathname === item.href && 'bg-primary text-primary-foreground'
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{item.label}</span>
                </Button>
              </Link>
            ))}
          </div>

          {/* User Info */}
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-sm font-medium text-foreground">{username}</div>
              {!isAdmin && (
                <div className="text-xs text-primary font-bold">{points} puntos</div>
              )}
            </div>
            <div className="sm:hidden flex flex-col items-end">
              <span className="text-xs text-muted-foreground">{username}</span>
              {!isAdmin && <span className="text-xs text-primary font-bold">{points} pts</span>}
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleLogout}
              className="text-muted-foreground hover:text-destructive"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </nav>
  )
}
