"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, Download } from "lucide-react"
import { useState } from "react"

const mockStudents = [
  { id: 1, name: "Alex Johnson", email: "alex.j@tamu.edu", year: "Junior", major: "Computer Science", events: 5 },
  { id: 2, name: "Sarah Smith", email: "sarah.s@tamu.edu", year: "Senior", major: "Data Science", events: 8 },
  {
    id: 3,
    name: "Michael Chen",
    email: "m.chen@tamu.edu",
    year: "Sophomore",
    major: "Software Engineering",
    events: 3,
  },
  { id: 4, name: "Emily Davis", email: "e.davis@tamu.edu", year: "Junior", major: "Information Systems", events: 6 },
  { id: 5, name: "James Wilson", email: "j.wilson@tamu.edu", year: "Senior", major: "Computer Science", events: 9 },
  { id: 6, name: "Lisa Anderson", email: "l.anderson@tamu.edu", year: "Sophomore", major: "Cybersecurity", events: 2 },
]

export default function StudentsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [students] = useState(mockStudents)

  const filteredStudents = students.filter(
    (student) =>
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Students</h1>
          <p className="text-muted-foreground mt-2">Manage student participants and registrations</p>
        </div>
        <Button className="gap-2">
          <Download className="h-4 w-4" />
          Export
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search students by name or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Students Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-border">
                <tr className="bg-muted/50">
                  <th className="px-6 py-3 text-left text-sm font-semibold">Name</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Email</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Year</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Major</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Events</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((student) => (
                  <tr key={student.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                    <td className="px-6 py-3 text-sm font-medium">{student.name}</td>
                    <td className="px-6 py-3 text-sm text-muted-foreground">{student.email}</td>
                    <td className="px-6 py-3 text-sm">{student.year}</td>
                    <td className="px-6 py-3 text-sm">{student.major}</td>
                    <td className="px-6 py-3 text-sm font-semibold text-primary">{student.events}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredStudents.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">No students found matching your search</div>
          )}
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{students.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Active This Month</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.floor(students.length * 0.85)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Avg Events per Student</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {(students.reduce((sum, s) => sum + s.events, 0) / students.length).toFixed(1)}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
