"use client"

import useSWR from "swr"
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

const fetcher = (u: string) => fetch(u).then((r) => r.json())

export default function StudentDashboard() {
  const { data, mutate } = useSWR("/api/student/overview", fetcher)

  async function requestPreApproval() {
    await fetch("/api/student/request-pre-approval", { method: "POST" })
    mutate()
  }

  async function requestFinalApproval() {
    await fetch("/api/student/request-final-approval", { method: "POST" })
    mutate()
  }

  return (
    <main className="p-6 max-w-7xl mx-auto grid gap-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Student Dashboard</h1>
      </header>

      <section className="grid md:grid-cols-4 gap-4">
        <Metric title="Total Subjects" value={data?.totalSubjects ?? 0} />
        <Metric title="Completed" value={data?.completed ?? 0} />
        <Metric title="Pending" value={data?.pending ?? 0} />
        <Metric title="Final Status" value={data?.finalStatus ?? "Pending"} />
      </section>

      <Card>
        <CardHeader>
          <CardTitle>My Academic Progress</CardTitle>
          <CardDescription>Subject-wise performance and approvals</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr className="text-left">
                  <th className="p-2">Code</th>
                  <th className="p-2">Subject</th>
                  <th className="p-2">Marks</th>
                  <th className="p-2">Attendance</th>
                  <th className="p-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {(data?.subjects ?? []).map((s: any) => (
                  <tr key={s.subjectId} className="border-t">
                    <td className="p-2">{s.code}</td>
                    <td className="p-2">{s.name}</td>
                    <td className="p-2">{s.marks}/100</td>
                    <td className="p-2">{s.attendance}%</td>
                    <td className="p-2">{s.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex gap-2 mt-4">
            <Button onClick={requestPreApproval} disabled={!data?.canRequestPre}>
              Request Pre-Approval
            </Button>
            <Button onClick={requestFinalApproval} variant="secondary" disabled={!data?.canRequestFinal}>
              Request Final Approval
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  )
}

function Metric({ title, value }: { title: string; value: number | string }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardDescription>{title}</CardDescription>
        <CardTitle className="text-2xl">{value}</CardTitle>
      </CardHeader>
    </Card>
  )
}
