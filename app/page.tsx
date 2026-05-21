import { LoginForm } from '@/components/login-form'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function HomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    const { data: profile } = await supabase
      .from('users')
      .select('is_admin')
      .eq('id', user.id)
      .single()

    if (profile?.is_admin) {
      redirect('/admin')
    } else {
      redirect('/dashboard')
    }
  }

  return (
    <main className="relative min-h-screen flex flex-col items-center justify-center p-4 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-field-green-dark via-background to-background" />
      <div className="absolute inset-0 field-pattern opacity-20" />
      
      {/* Decorative elements */}
      <div className="absolute top-10 left-10 w-32 h-32 rounded-full bg-primary/10 blur-3xl" />
      <div className="absolute bottom-10 right-10 w-40 h-40 rounded-full bg-secondary/10 blur-3xl" />
      
      {/* Content */}
      <div className="relative z-10 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">
            <span className="gold-shimmer">COPA DEL MUNDO</span>
          </h1>
          <h2 className="text-3xl font-bold text-secondary mb-4">
            POLLA MUNDIALERA 2026
          </h2>
          <p className="text-muted-foreground">
            Haz tus predicciones y compite por ser el mejor
          </p>
        </div>
        
        <LoginForm />
        
        <div className="mt-8 text-center">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-4 rounded-lg bg-card/50 backdrop-blur-sm border border-border">
              <div className="text-2xl font-bold text-primary">48</div>
              <div className="text-xs text-muted-foreground">Partidos</div>
            </div>
            <div className="p-4 rounded-lg bg-card/50 backdrop-blur-sm border border-border">
              <div className="text-2xl font-bold text-primary">32</div>
              <div className="text-xs text-muted-foreground">Selecciones</div>
            </div>
            <div className="p-4 rounded-lg bg-card/50 backdrop-blur-sm border border-border">
              <div className="text-2xl font-bold text-primary">1</div>
              <div className="text-xs text-muted-foreground">Campeon</div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
