import { getDb } from "@/lib/mongo"
import { verifyPassword, setSession } from "@/lib/auth"

export async function POST(req: Request) {
  const body = await req.json()
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : ""
  const password = typeof body.password === "string" ? body.password : ""
  const role = body.role
  if (!email || !password || !["student", "staff", "hod"].includes(role)) {
    return new Response("Invalid login details", { status: 400 })
  }
  const db = await getDb()
  const user = await db.collection("users").findOne({ email, role })
  if (!user) return new Response("Invalid credentials", { status: 401 })
  const ok = await verifyPassword(password, (user as any).passwordHash)
  if (!ok) return new Response("Invalid credentials", { status: 401 })
  await setSession({ userId: String((user as any)._id), role })
  return Response.json({ user: { id: String((user as any)._id), name: (user as any).name, role } })
}
