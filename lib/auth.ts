"use server"

import { SignJWT, jwtVerify } from "jose"
import { cookies } from "next/headers"
import bcrypt from "bcryptjs"
import { createClient } from "@/lib/supabase/server"

const SECRET_KEY = new TextEncoder().encode(
  process.env.JWT_SECRET || "polla-mundialera-2026-secret-key-very-secure"
)

export interface SessionPayload {
  userId: string
  username: string
  isAdmin: boolean
  expiresAt: Date
}

export async function createSession(payload: Omit<SessionPayload, "expiresAt">) {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
  
  const token = await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(SECRET_KEY)
  
  const cookieStore = await cookies()
  cookieStore.set("session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    expires: expiresAt,
    path: "/",
  })
  
  return token
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get("session")?.value
  
  if (!token) return null
  
  try {
    const { payload } = await jwtVerify(token, SECRET_KEY)
    return payload as unknown as SessionPayload
  } catch {
    return null
  }
}

export async function destroySession() {
  const cookieStore = await cookies()
  cookieStore.delete("session")
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

export async function login(username: string, password: string): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()
  
  const { data: user, error } = await supabase
    .from("users")
    .select("*")
    .eq("username", username)
    .single()
  
  if (error || !user) {
    return { success: false, error: "Usuario no encontrado" }
  }
  
  if (!user.password_hash) {
    return { success: false, error: "Usuario sin contraseña configurada" }
  }
  
  const isValid = await verifyPassword(password, user.password_hash)
  
  if (!isValid) {
    return { success: false, error: "Contraseña incorrecta" }
  }
  
  await createSession({
    userId: user.id,
    username: user.username,
    isAdmin: user.is_admin,
  })
  
  return { success: true }
}

export async function logout() {
  await destroySession()
}

export async function createAdminUser() {
  const supabase = await createClient()
  
  // Check if admin already exists
  const { data: existingAdmin } = await supabase
    .from("users")
    .select("id")
    .eq("username", "Adminmundial2026")
    .single()
  
  if (existingAdmin) {
    return { success: true, message: "Admin ya existe" }
  }
  
  // Create admin user
  const passwordHash = await hashPassword("Polle5950")
  
  const { error } = await supabase.from("users").insert({
    username: "Adminmundial2026",
    password_hash: passwordHash,
    is_admin: true,
    points: 9999,
  })
  
  if (error) {
    console.error("Error creating admin:", error)
    return { success: false, error: error.message }
  }
  
  return { success: true, message: "Admin creado exitosamente" }
}

export async function createUser(username: string, password: string): Promise<{ success: boolean; error?: string }> {
  const session = await getSession()
  
  if (!session?.isAdmin) {
    return { success: false, error: "Solo el admin puede crear usuarios" }
  }
  
  const supabase = await createClient()
  
  // Check if username already exists
  const { data: existingUser } = await supabase
    .from("users")
    .select("id")
    .eq("username", username)
    .single()
  
  if (existingUser) {
    return { success: false, error: "El nombre de usuario ya existe" }
  }
  
  const passwordHash = await hashPassword(password)
  
  const { error } = await supabase.from("users").insert({
    username,
    password_hash: passwordHash,
    is_admin: false,
    points: 50,
  })
  
  if (error) {
    return { success: false, error: error.message }
  }
  
  return { success: true }
}
