'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { deleteUserAction } from '@/lib/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { UserPlus, Loader2, Copy, Check, Trash2 } from 'lucide-react'
import type { User } from '@/lib/types'

interface AdminUsersClientProps {
  users: User[]
}

export function AdminUsersClient({ users }: AdminUsersClientProps) {
  const [open, setOpen] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [credentials, setCredentials] = useState<{ username: string; password: string } | null>(null)
  const [copied, setCopied] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const router = useRouter()

  const handleCreate = async () => {
    setError('')
    setLoading(true)

    try {
      const response = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })

      const result = await response.json()

      if (!result.success) {
        setError(result.error || 'Error al crear usuario')
        setLoading(false)
        return
      }

      if (result.credentials) {
        setCredentials(result.credentials)
      }

      router.refresh()
    } catch {
      setError('Error de conexion')
    }

    setLoading(false)
    setUsername('')
    setPassword('')
  }

  const handleCopy = () => {
    if (credentials) {
      navigator.clipboard.writeText(`Usuario: ${credentials.username}\nContrasena: ${credentials.password}`)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleDelete = async (userId: string) => {
    const result = await deleteUserAction(userId)
    if (result.error) {
      alert(result.error)
    }
    setDeleteId(null)
    router.refresh()
  }

  const generatePassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789'
    let pass = ''
    for (let i = 0; i < 8; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    setPassword(pass)
  }

  return (
    <div className="space-y-6">
      {/* Create User Dialog */}
      <Dialog open={open} onOpenChange={(o) => {
        setOpen(o)
        if (!o) {
          setCredentials(null)
          setError('')
        }
      }}>
        <DialogTrigger asChild>
          <Button className="bg-primary text-primary-foreground">
            <UserPlus className="mr-2 h-4 w-4" />
            Crear Usuario
          </Button>
        </DialogTrigger>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-foreground">
              {credentials ? 'Usuario Creado' : 'Crear Nuevo Usuario'}
            </DialogTitle>
            <DialogDescription>
              {credentials 
                ? 'Comparte estas credenciales con el participante'
                : 'El usuario recibira 50 puntos iniciales'}
            </DialogDescription>
          </DialogHeader>

          {credentials ? (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-muted/50 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Usuario:</span>
                  <span className="font-mono font-medium text-foreground">{credentials.username}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Contrasena:</span>
                  <span className="font-mono font-medium text-foreground">{credentials.password}</span>
                </div>
              </div>
              <Button onClick={handleCopy} className="w-full" variant="outline">
                {copied ? (
                  <>
                    <Check className="mr-2 h-4 w-4" />
                    Copiado
                  </>
                ) : (
                  <>
                    <Copy className="mr-2 h-4 w-4" />
                    Copiar Credenciales
                  </>
                )}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Nombre de usuario</label>
                <Input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Ej: Juan123"
                  className="bg-input border-border"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Contrasena</label>
                <div className="flex gap-2">
                  <Input
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Contrasena"
                    className="bg-input border-border"
                  />
                  <Button type="button" variant="outline" onClick={generatePassword}>
                    Generar
                  </Button>
                </div>
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
            </div>
          )}

          <DialogFooter>
            {credentials ? (
              <Button onClick={() => setOpen(false)}>
                Cerrar
              </Button>
            ) : (
              <>
                <Button variant="outline" onClick={() => setOpen(false)}>
                  Cancelar
                </Button>
                <Button
                  onClick={handleCreate}
                  disabled={loading || !username || !password}
                  className="bg-primary text-primary-foreground"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creando...
                    </>
                  ) : (
                    'Crear Usuario'
                  )}
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Users List */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-foreground">Usuarios Registrados</CardTitle>
          <CardDescription>
            {users.length} usuarios participando en la polla
          </CardDescription>
        </CardHeader>
        <CardContent>
          {users.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">
              No hay usuarios registrados. Crea el primero.
            </p>
          ) : (
            <div className="space-y-2">
              {users.map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between p-4 rounded-lg bg-muted/30 border border-border"
                >
                  <div>
                    <div className="font-medium text-foreground">{u.username}</div>
                    <div className="text-sm text-muted-foreground">
                      Registrado: {new Date(u.created_at).toLocaleDateString('es-ES')}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-lg font-bold text-primary">{u.points}</div>
                      <div className="text-xs text-muted-foreground">puntos</div>
                    </div>
                    <Dialog open={deleteId === u.id} onOpenChange={(o) => setDeleteId(o ? u.id : null)}>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="bg-card border-border">
                        <DialogHeader>
                          <DialogTitle className="text-foreground">Eliminar Usuario</DialogTitle>
                          <DialogDescription>
                            Esta seguro de eliminar a {u.username}? Esta accion no se puede deshacer.
                          </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                          <Button variant="outline" onClick={() => setDeleteId(null)}>
                            Cancelar
                          </Button>
                          <Button
                            variant="destructive"
                            onClick={() => handleDelete(u.id)}
                          >
                            Eliminar
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
