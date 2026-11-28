"use client"

import type React from "react"

import useSWR from "swr"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useState } from "react"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export default function HODDashboard() {
  const { data: classes, mutate: refreshClasses } = useSWR("/api/classes", fetcher)
  const { data: subjects, mutate: refreshSubjects } = useSWR("/api/subjects", fetcher)
  const { data: stats } = useSWR("/api/hod/stats", fetcher)

  const [creatingClass, setCreatingClass] = useState({ name: "", department: "", batch: "", year: 1, sem: 1 })
  const [creatingSubject, setCreatingSubject] = useState({ code: "", name: "", classId: "" })

  async function createClass(e: React.FormEvent) {
    e.preventDefault()
    await fetch("/api/classes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(creatingClass),
    })
    setCreatingClass({ name: "", department: "", batch: "", year: 1, sem: 1 })
    refreshClasses()
  }

  async function createSubject(e: React.FormEvent) {
    e.preventDefault()
    await fetch("/api/subjects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(creatingSubject),
    })
    setCreatingSubject({ code: "", name: "", classId: "" })
    refreshSubjects()
  }

  return (
    <main className="p-6 max-w-7xl mx-auto grid gap-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-balance">No Due Management System — HOD Dashboard</h1>
        <div className="text-sm text-muted-foreground">
          Active classes: {stats?.activeClasses ?? 0} • Students cleared: {stats?.clearedStudents ?? 0}
        </div>
      </header>

      <Tabs defaultValue="classes">
        <TabsList className="grid grid-cols-4 w-full md:w-auto">
          <TabsTrigger value="classes">Classes</TabsTrigger>
          <TabsTrigger value="subjects">Subjects</TabsTrigger>
          <TabsTrigger value="assignments">Assignments</TabsTrigger>
          <TabsTrigger value="approvals">Approvals</TabsTrigger>
        </TabsList>

        <TabsContent value="classes" className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Create Class</CardTitle>
              <CardDescription>Create a class with year/sem details</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={createClass} className="grid gap-3 md:grid-cols-5">
                <div className="grid gap-1">
                  <Label>Name</Label>
                  <Input
                    value={creatingClass.name}
                    onChange={(e) => setCreatingClass((v) => ({ ...v, name: e.target.value }))}
                    required
                  />
                </div>
                <div className="grid gap-1">
                  <Label>Department</Label>
                  <Input
                    value={creatingClass.department}
                    onChange={(e) => setCreatingClass((v) => ({ ...v, department: e.target.value }))}
                    required
                  />
                </div>
                <div className="grid gap-1">
                  <Label>Batch</Label>
                  <Input
                    placeholder="2022-2026"
                    value={creatingClass.batch}
                    onChange={(e) => setCreatingClass((v) => ({ ...v, batch: e.target.value }))}
                    required
                  />
                </div>
                <div className="grid gap-1">
                  <Label>Year</Label>
                  <Input
                    type="number"
                    min={1}
                    max={4}
                    value={creatingClass.year}
                    onChange={(e) => setCreatingClass((v) => ({ ...v, year: Number(e.target.value) }))}
                    required
                  />
                </div>
                <div className="grid gap-1">
                  <Label>Semester</Label>
                  <Input
                    type="number"
                    min={1}
                    max={8}
                    value={creatingClass.sem}
                    onChange={(e) => setCreatingClass((v) => ({ ...v, sem: Number(e.target.value) }))}
                    required
                  />
                </div>
                <div className="md:col-span-5">
                  <Button type="submit">Create</Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(classes?.items ?? []).map((c: any) => (
              <Card key={c._id}>
                <CardHeader>
                  <CardTitle>{c.name}</CardTitle>
                  <CardDescription>
                    {c.department} • Batch: {c.batch} • Sem: {c.sem}
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-sm">
                  <div className="flex items-center justify-between">
                    <div>Students: {c.stats?.students ?? 0}</div>
                    <div className="text-green-600">Cleared: {c.stats?.cleared ?? 0}</div>
                    <div className="text-orange-600">Pending: {c.stats?.pending ?? 0}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </section>
        </TabsContent>

        <TabsContent value="subjects" className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Create Subject</CardTitle>
              <CardDescription>Create a subject for a class</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={createSubject} className="grid gap-3 md:grid-cols-4">
                <div className="grid gap-1">
                  <Label>Code</Label>
                  <Input
                    value={creatingSubject.code}
                    onChange={(e) => setCreatingSubject((v) => ({ ...v, code: e.target.value }))}
                    required
                  />
                </div>
                <div className="grid gap-1">
                  <Label>Name</Label>
                  <Input
                    value={creatingSubject.name}
                    onChange={(e) => setCreatingSubject((v) => ({ ...v, name: e.target.value }))}
                    required
                  />
                </div>
                <div className="grid gap-1 md:col-span-2">
                  <Label>Class</Label>
                  <select
                    className="border rounded-md h-9 px-2"
                    value={creatingSubject.classId}
                    onChange={(e) => setCreatingSubject((v) => ({ ...v, classId: e.target.value }))}
                    required
                  >
                    <option value="">Select class</option>
                    {(classes?.items ?? []).map((c: any) => (
                      <option key={c._id} value={c._id}>
                        {c.name} • {c.sem}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-4">
                  <Button type="submit">Create</Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(subjects?.items ?? []).map((s: any) => (
              <Card key={s._id}>
                <CardHeader>
                  <CardTitle>
                    {s.code} — {s.name}
                  </CardTitle>
                  <CardDescription>Class: {s.className}</CardDescription>
                </CardHeader>
                <CardContent className="text-sm">
                  <div>Staff: {s.staffName ?? "Unassigned"}</div>
                  <div>
                    Completed: {s.stats?.completed ?? 0} • Pending: {s.stats?.pending ?? 0}
                  </div>
                </CardContent>
              </Card>
            ))}
          </section>
        </TabsContent>

        <TabsContent value="assignments">
          <Card>
            <CardHeader>
              <CardTitle>Assignments Management</CardTitle>
              <CardDescription>Assign staff to subjects and designate class advisors</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6 md:grid-cols-2">
              <AssignStaffCard />
              <AssignAdvisorCard />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="approvals">
          <HODApprovals />
        </TabsContent>
      </Tabs>
    </main>
  )
}

function AssignStaffCard() {
  const { data: subjects, mutate } = useSWR("/api/subjects", (u) => fetch(u).then((r) => r.json()))
  const { data: staff } = useSWR("/api/users?role=staff", (u) => fetch(u).then((r) => r.json()))
  const [sel, setSel] = useState({ subjectId: "", staffId: "" })

  async function assign() {
    await fetch("/api/assignments/subject-staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sel),
    })
    setSel({ subjectId: "", staffId: "" })
    mutate()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Assign Staff to Subject</CardTitle>
        <CardDescription>Link faculty to specific subjects</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-2">
        <Label>Subject</Label>
        <select
          className="border rounded-md h-9 px-2"
          value={sel.subjectId}
          onChange={(e) => setSel((v) => ({ ...v, subjectId: e.target.value }))}
        >
          <option value="">Select subject</option>
          {(subjects?.items ?? []).map((s: any) => (
            <option key={s._id} value={s._id}>
              {s.code} — {s.name}
            </option>
          ))}
        </select>
        <Label>Staff</Label>
        <select
          className="border rounded-md h-9 px-2"
          value={sel.staffId}
          onChange={(e) => setSel((v) => ({ ...v, staffId: e.target.value }))}
        >
          <option value="">Select staff</option>
          {(staff?.items ?? []).map((u: any) => (
            <option key={u._id} value={u._id}>
              {u.name} ({u.email})
            </option>
          ))}
        </select>
        <Button onClick={assign} disabled={!sel.subjectId || !sel.staffId}>
          Create Assignment
        </Button>
      </CardContent>
    </Card>
  )
}

function AssignAdvisorCard() {
  const { data: classes, mutate } = useSWR("/api/classes", (u) => fetch(u).then((r) => r.json()))
  const { data: staff } = useSWR("/api/users?role=staff", (u) => fetch(u).then((r) => r.json()))
  const [sel, setSel] = useState({ classId: "", advisorId: "" })

  async function assign() {
    await fetch("/api/assignments/class-advisor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sel),
    })
    setSel({ classId: "", advisorId: "" })
    mutate()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Assign Class Advisor</CardTitle>
        <CardDescription>Designate faculty as class advisors</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-2">
        <Label>Class</Label>
        <select
          className="border rounded-md h-9 px-2"
          value={sel.classId}
          onChange={(e) => setSel((v) => ({ ...v, classId: e.target.value }))}
        >
          <option value="">Select class</option>
          {(classes?.items ?? []).map((c: any) => (
            <option key={c._id} value={c._id}>
              {c.name} • Sem {c.sem}
            </option>
          ))}
        </select>
        <Label>Advisor</Label>
        <select
          className="border rounded-md h-9 px-2"
          value={sel.advisorId}
          onChange={(e) => setSel((v) => ({ ...v, advisorId: e.target.value }))}
        >
          <option value="">Select staff</option>
          {(staff?.items ?? []).map((u: any) => (
            <option key={u._id} value={u._id}>
              {u.name} ({u.email})
            </option>
          ))}
        </select>
        <Button onClick={assign} disabled={!sel.classId || !sel.advisorId}>
          Assign Advisor
        </Button>
      </CardContent>
    </Card>
  )
}

function HODApprovals() {
  const { data, mutate } = useSWR("/api/hod/approvals", (u) => fetch(u).then((r) => r.json()))
  async function act(type: "approve" | "reject", id: string) {
    await fetch(`/api/hod/approvals/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: type }),
    })
    mutate()
  }
  return (
    <section className="grid gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Approvals Management</CardTitle>
          <CardDescription>Review pending final approvals and leave requests</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid md:grid-cols-3 gap-3">
            <Stat title="Pending Staff" value={data?.pendingStaff ?? 0} />
            <Stat title="Final Approvals" value={data?.finalApprovals ?? 0} />
            <Stat title="Leave Requests" value={data?.leaveRequests ?? 0} />
          </div>
          <div className="grid gap-2">
            <h3 className="font-medium">Leave Requests</h3>
            <div className="rounded-md border divide-y">
              {(data?.leaves ?? []).map((l: any) => (
                <div key={l._id} className="flex items-center justify-between p-3 text-sm">
                  <div>
                    <div className="font-medium">{l.studentName}</div>
                    <div className="text-muted-foreground">
                      {l.reason} • {l.startDate?.slice(0, 10)} to {l.endDate?.slice(0, 10)}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="secondary" onClick={() => act("approve", l._id)}>
                      Approve
                    </Button>
                    <Button variant="destructive" onClick={() => act("reject", l._id)}>
                      Reject
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  )
}

function Stat({ title, value }: { title: string; value: number }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardDescription>{title}</CardDescription>
        <CardTitle className="text-2xl">{value}</CardTitle>
      </CardHeader>
    </Card>
  )
}
