import { getSession, requireRole } from "@/lib/auth"
import { getDb } from "@/lib/mongo"
import { ObjectId } from "mongodb"

export async function POST() {
  const session = await getSession()
  const unauthorized = requireRole(session, ["student"])
  if (unauthorized) return unauthorized
  const db = await getDb()
  const studentId = new ObjectId((session as any).userId)
  await db
    .collection("approvals")
    .updateOne(
      { studentId, type: "final" },
      { $setOnInsert: { status: "pending", createdAt: new Date() } },
      { upsert: true },
    )
  return Response.json({ ok: true })
}
