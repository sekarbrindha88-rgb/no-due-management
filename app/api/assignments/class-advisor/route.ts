import { getSession, requireRole } from "@/lib/auth"
import { getDb } from "@/lib/mongo"
import { ObjectId } from "mongodb"

export async function POST(req: Request) {
  const session = await getSession()
  const unauthorized = requireRole(session, ["hod"])
  if (unauthorized) return unauthorized
  const { classId, advisorId } = await req.json()
  const db = await getDb()
  await db
    .collection("classes")
    .updateOne({ _id: new ObjectId(classId) }, { $set: { advisorId: new ObjectId(advisorId) } })
  return Response.json({ ok: true })
}
