import { getSession, requireRole } from "@/lib/auth"
import { getDb } from "@/lib/mongo"

export async function GET() {
  const session = await getSession()
  const unauthorized = requireRole(session, ["hod"])
  if (unauthorized) return unauthorized
  const db = await getDb()
  const items = await db.collection("classes").find().sort({ name: 1 }).toArray()
  return Response.json({ items })
}

export async function POST(req: Request) {
  const session = await getSession()
  const unauthorized = requireRole(session, ["hod"])
  if (unauthorized) return unauthorized
  const body = await req.json()
  const db = await getDb()
  const doc = { ...body, stats: { students: 0, cleared: 0, pending: 0 } }
  const { insertedId } = await db.collection("classes").insertOne(doc)
  return Response.json({ _id: insertedId })
}
