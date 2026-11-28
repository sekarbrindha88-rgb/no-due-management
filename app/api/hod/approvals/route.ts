import { getSession, requireRole } from "@/lib/auth"
import { getDb } from "@/lib/mongo"

export async function GET() {
  const session = await getSession()
  const unauthorized = requireRole(session, ["hod"])
  if (unauthorized) return unauthorized
  const db = await getDb()
  const pendingStaff = await db.collection("marks").countDocuments({ status: "pending" })
  const finalApprovals = await db.collection("approvals").countDocuments({ type: "final", status: "pending" })
  const leaves = await db
    .collection("leaves")
    .aggregate([
      { $match: { status: "advisor-approved" } },
      { $lookup: { from: "users", localField: "studentId", foreignField: "_id", as: "stu" } },
      { $unwind: "$stu" },
      { $project: { studentName: "$stu.name", reason: 1, startDate: 1, endDate: 1 } },
    ])
    .toArray()
  return Response.json({ pendingStaff, finalApprovals, leaveRequests: leaves.length, leaves })
}
