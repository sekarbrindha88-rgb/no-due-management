"use client"

import useSWR from "swr"
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "@/components/ui/card"
import Link from "next/link"

const fetcher = (u: string) => fetch(u).then((r) => r.json())

export default function StaffDashboard() {
  const { data } = useSWR("/api/staff/overview", fetcher)

  return (
    <main className="p-6 max-w-7xl mx-auto grid gap-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Staff Dashboard</h1>
      </header>

      <section className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">
        <Metric title="My Subjects" value={data?.subjects ?? 0} />
        <Metric title="My Students" value={data?.students ?? 0} />
        <Metric title="Pending Approvals" value={data?.pending ?? 0} />
        <Metric title="Cleared Students" value={data?.cleared ?? 0} />
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Student List & Marks Entry</CardTitle>
          <CardDescription>Enter and manage student marks</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr className="text-left">
                  <th className="p-2">Roll Number</th>
                  <th className="p-2">Student Name</th>
                  <th className="p-2">Test Avg (60)</th>
                  <th className="p-2">Assignment (40)</th>
                  <th className="p-2">Total</th>
                  <th className="p-2">Attendance</th>
                  <th className="p-2">Status</th>
                  <th className="p-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(data?.rows ?? []).map((row: any) => (
                  <tr key={row._id} className="border-t">
                    <td className="p-2">{row.rollNumber}</td>
                    <td className="p-2">{row.name}</td>
                    <td className="p-2">{row.testAvg}</td>
                    <td className="p-2">{row.assignment}</td>
                    <td className="p-2">{row.total}</td>
                    <td className="p-2">{row.attendance}%</td>
                    <td className="p-2">{row.status}</td>
                    <td className="p-2">
                      <Link href={`/staff/student/${row.studentId}`} className="underline text-primary">
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </main>
  )
}

function Metric({ title, value }: { title: string; value: number }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardDescription>{title}</CardDescription>
        <CardTitle className="text-2xl">{value}</CardTitle>
      </CardHeader>
    </Card>
  )
}
