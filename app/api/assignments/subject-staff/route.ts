import { getSession, requireRole } from "@/lib/auth"
import { getDb } from "@/lib/mongo"
import { ObjectId } from "mongodb"

export async function POST(req: Request) {
  const session = await getSession()
  const unauthorized = requireRole(session, ["hod"])
  if (unauthorized) return unauthorized

  const { subjectId, staffId } = await req.json()
  const db = await getDb()
  await db
    .collection("subjects")
    .updateOne({ _id: new ObjectId(subjectId) }, { $set: { staffId: new ObjectId(staffId) } })
  return Response.json({ ok: true })
}
