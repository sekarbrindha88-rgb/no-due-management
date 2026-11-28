"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"

type Role = "student" | "staff" | "hod"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export default function LoginPage() {
  const [role, setRole] = useState<Role>("student")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

  async function onSignIn(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, role }),
      })
      if (!res.ok) throw new Error(await res.text())
      const data = await res.json()
      if (data.user?.role === "hod") router.push("/hod")
      else if (data.user?.role === "staff") router.push("/staff")
      else router.push("/student")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-[100svh] grid place-items-center bg-[linear-gradient(115deg,rgba(255,255,255,0.9),rgba(255,255,255,0.8))]">
      <Card className="w-full max-w-md border-0 shadow-xl">
        <CardHeader className="text-center">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-primary grid place-items-center text-primary-foreground text-2xl font-bold">
            🎓
          </div>
          <CardTitle className="text-balance">No Due Management System</CardTitle>
          <CardDescription>Sign in to your account</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={role} onValueChange={(v) => setRole(v as Role)} className="w-full">
            <TabsList className="grid grid-cols-3">
              <TabsTrigger value="student">Student</TabsTrigger>
              <TabsTrigger value="staff">Staff</TabsTrigger>
              <TabsTrigger value="hod">HOD</TabsTrigger>
            </TabsList>
            <TabsContent value={role} className="mt-4">
              <form onSubmit={onSignIn} className="grid gap-3">
                {error ? <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p> : null}
                <div className="grid gap-1">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="name@college.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="grid gap-1">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                <Button type="submit" disabled={loading} className="mt-2">
                  {loading ? "Signing in..." : "Sign In"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          <div className="mt-6 rounded-lg border bg-secondary/30 p-3 text-sm">
            <div className="font-medium mb-1">Demo credentials:</div>
            <ul className="space-y-1">
              <li>HOD: admin@college.edu / pass123</li>
              <li>Staff: rajesh@college.edu / pass123</li>
              <li>Student: aarav@student.edu / pass123</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </main>
  )
}
