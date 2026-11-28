import { getSession, requireRole } from "@/lib/auth"
import { getDb } from "@/lib/mongo"
import { ObjectId } from "mongodb"

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const session = await getSession()
  const unauthorized = requireRole(session, ["hod"])
  if (unauthorized) return unauthorized
  const { action } = await req.json()
  const db = await getDb()
  await db
    .collection("leaves")
    .updateOne(
      { _id: new ObjectId(params.id) },
      { $set: { status: action === "approve" ? "hod-approved" : "rejected" } },
    )
  return Response.json({ ok: true })
}
