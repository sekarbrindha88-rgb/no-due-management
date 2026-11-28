import { getSession, requireRole } from "@/lib/auth"
import { getDb } from "@/lib/mongo"
import { ObjectId } from "mongodb"

export async function GET() {
  const session = await getSession()
  const unauthorized = requireRole(session, ["student"])
  if (unauthorized) return unauthorized
  const db = await getDb()

  const studentId = new ObjectId((session as any).userId)
  const subs = await db
    .collection("subjects")
    .aggregate([
      {
        $lookup: {
          from: "marks",
          let: { sid: "$_id" },
          pipeline: [
            { $match: { $expr: { $and: [{ $eq: ["$subjectId", "$$sid"] }, { $eq: ["$studentId", studentId] }] } } },
          ],
          as: "m",
        },
      },
      { $addFields: { m: { $first: "$m" } } },
      {
        $project: {
          code: 1,
          name: 1,
          marks: "$m.total",
          attendance: "$m.attendance",
          status: "$m.status",
          subjectId: "$_id",
        },
      },
    ])
    .toArray()

  const totalSubjects = subs.length
  const completed = subs.filter((s: any) => s.status === "approved").length
  const pending = totalSubjects - completed
  const canRequestPre = completed === totalSubjects && totalSubjects > 0
  // For demo: allow final request if a pre approval doc exists
  const pre = await db.collection("approvals").findOne({ studentId, type: "pre" })
  const canRequestFinal = !!pre && pre.status === "approved"
  const finalStatus = (await db.collection("approvals").findOne({ studentId, type: "final" }))?.status || "Pending"

  return Response.json({
    totalSubjects,
    completed,
    pending,
    subjects: subs,
    canRequestPre,
    canRequestFinal,
    finalStatus,
  })
}
