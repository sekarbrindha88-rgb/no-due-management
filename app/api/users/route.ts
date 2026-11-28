import { getSession, requireRole } from "@/lib/auth"
import { getDb } from "@/lib/mongo"

export async function GET(req: Request) {
  const session = await getSession()
  const unauthorized = requireRole(session, ["hod"])
  if (unauthorized) return unauthorized
  const { searchParams } = new URL(req.url)
  const role = searchParams.get("role")
  const db = await getDb()
  const items = await db
    .collection("users")
    .find(role ? { role } : {})
    .project({ passwordHash: 0 })
    .toArray()
  return Response.json({ items })
}
