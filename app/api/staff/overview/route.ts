import { getSession, requireRole } from "@/lib/auth"
import { getDb } from "@/lib/mongo"

export async function GET() {
  const session = await getSession()
  const unauthorized = requireRole(session, ["staff"])
  if (unauthorized) return unauthorized

  const db = await getDb()
  const subjects = await db.collection("subjects").countDocuments({ staffId: (session as any).userId })
  // Sample data rows joined
  const rows = await db
    .collection("marks")
    .aggregate([
      { $lookup: { from: "users", localField: "studentId", foreignField: "_id", as: "stu" } },
      { $unwind: "$stu" },
      {
        $project: {
          studentId: "$studentId",
          _id: 1,
          rollNumber: "$stu.rollNumber",
          name: "$stu.name",
          testAvg: { $ifNull: ["$testAvg", 0] },
          assignment: { $ifNull: ["$assignments", 0] },
          total: { $ifNull: ["$total", 0] },
          attendance: { $ifNull: ["$attendance", 0] },
          status: 1,
        },
      },
    ])
    .toArray()

  return Response.json({
    subjects,
    students: rows.length,
    pending: rows.filter((r: any) => r.status === "pending").length,
    cleared: rows.filter((r: any) => r.status === "approved").length,
    rows,
  })
}
