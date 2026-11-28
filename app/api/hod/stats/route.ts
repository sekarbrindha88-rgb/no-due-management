import { getSession, requireRole } from "@/lib/auth"
import { getDb } from "@/lib/mongo"

export async function GET() {
  const session = await getSession()
  const unauthorized = requireRole(session, ["hod"])
  if (unauthorized) return unauthorized

  const db = await getDb()
  const activeClasses = await db.collection("classes").countDocuments()
  const clearedStudents = await db.collection("enrollments").countDocuments({ status: "approved" })
  return Response.json({ activeClasses, clearedStudents })
}
