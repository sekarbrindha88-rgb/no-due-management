import { MongoClient, type Db } from "mongodb"

let client: MongoClient | null = null
let db: Db | null = null

export async function getDb(): Promise<Db> {
  if (db) return db
  const uri = process.env.MONGODB_URI
  if (!uri) {
    throw new Error("MONGODB_URI is not configured")
  }
  client = new MongoClient(uri)
  await client.connect()
  db = client.db(process.env.MONGODB_DB || "no_due_db")
  return db
}
