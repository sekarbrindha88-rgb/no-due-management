import { getSession, requireRole } from "@/lib/auth"
import { getDb } from "@/lib/mongo"
import { ObjectId } from "mongodb"

export async function GET() {
  const session = await getSession()
  const unauthorized = requireRole(session, ["hod", "staff"])
  if (unauthorized) return unauthorized
  const db = await getDb()
  const subjects = await db
    .collection("subjects")
    .aggregate([
      { $lookup: { from: "classes", localField: "classId", foreignField: "_id", as: "class" } },
      { $unwind: { path: "$class", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "users", localField: "staffId", foreignField: "_id", as: "staff" } },
      { $unwind: { path: "$staff", preserveNullAndEmptyArrays: true } },
      { $addFields: { className: "$class.name", staffName: "$staff.name" } },
      { $project: { class: 0, staff: 0 } },
    ])
    .toArray()
  return Response.json({ items: subjects })
}

export async function POST(req: Request) {
  const session = await getSession()
  const unauthorized = requireRole(session, ["hod"])
  if (unauthorized) return unauthorized
  const body = await req.json()
  const db = await getDb()
  const doc = { code: body.code, name: body.name, classId: new ObjectId(body.classId) }
  const { insertedId } = await db.collection("subjects").insertOne(doc)
  return Response.json({ _id: insertedId })
}
