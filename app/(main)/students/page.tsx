"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Search, Download, Eye, User, Building2 } from "lucide-react";
import React, { useState } from "react";
import Link from "next/link";

interface Mentor {
  id: number;
  name: string;
  company: string;
  matchScore: number;
}

interface Student {
  id: number;
  name: string;
  email: string;
  year: string;
  potentialMentors: Mentor[];
}

const mockStudents: Student[] = [
  {
    id: 1,
    name: "Alex Johnson",
    email: "alex.j@tamu.edu",
    year: "Junior",
    potentialMentors: [
      {
        id: 101,
        name: "Dr. Sarah Williams",
        company: "Google",
        matchScore: 95,
      },
      { id: 102, name: "John Martinez", company: "Microsoft", matchScore: 88 },
      { id: 103, name: "Emily Chen", company: "Amazon", matchScore: 82 },
    ],
  },
  {
    id: 2,
    name: "Sarah Smith",
    email: "sarah.s@tamu.edu",
    year: "Senior",
    potentialMentors: [
      { id: 104, name: "Dr. Robert Brown", company: "Meta", matchScore: 92 },
      { id: 105, name: "Jennifer Lee", company: "Netflix", matchScore: 87 },
      { id: 106, name: "Michael Park", company: "Apple", matchScore: 85 },
    ],
  },
  {
    id: 3,
    name: "Michael Chen",
    email: "m.chen@tamu.edu",
    year: "Sophomore",
    potentialMentors: [
      { id: 107, name: "Lisa Anderson", company: "Tesla", matchScore: 90 },
      { id: 108, name: "David Kim", company: "SpaceX", matchScore: 86 },
      { id: 109, name: "Maria Garcia", company: "IBM", matchScore: 81 },
    ],
  },
  {
    id: 4,
    name: "Emily Davis",
    email: "e.davis@tamu.edu",
    year: "Junior",
    potentialMentors: [
      { id: 110, name: "Thomas Wilson", company: "Oracle", matchScore: 89 },
      {
        id: 111,
        name: "Patricia Moore",
        company: "Salesforce",
        matchScore: 84,
      },
      { id: 112, name: "James Taylor", company: "SAP", matchScore: 80 },
    ],
  },
  {
    id: 5,
    name: "James Wilson",
    email: "j.wilson@tamu.edu",
    year: "Senior",
    potentialMentors: [
      { id: 113, name: "Linda Jackson", company: "Adobe", matchScore: 93 },
      { id: 114, name: "Kevin White", company: "Uber", matchScore: 88 },
      { id: 115, name: "Nancy Harris", company: "Lyft", matchScore: 83 },
    ],
  },
  {
    id: 6,
    name: "Lisa Anderson",
    email: "l.anderson@tamu.edu",
    year: "Sophomore",
    potentialMentors: [
      { id: 116, name: "Christopher Martin", company: "Cisco", matchScore: 91 },
      {
        id: 117,
        name: "Barbara Thompson",
        company: "Palo Alto",
        matchScore: 86,
      },
      {
        id: 118,
        name: "Daniel Garcia",
        company: "CrowdStrike",
        matchScore: 82,
      },
    ],
  },
];

export default function StudentsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [students] = useState(mockStudents);

  const filteredStudents = students.filter(
    (student) =>
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between animate-fade-in-up">
        <div>
          <h1 className="text-4xl font-bold text-gradient mb-2">Students & Mentors</h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Match students with potential mentors based on their interests and
            goals
          </p>
        </div>
        {/* <Button className="gap-2">
          <Download className="h-4 w-4" />
          Export Matches
        </Button> */}
      </div>

      {/* Search */}
      <div className="relative animate-fade-in-up" style={{ animationDelay: '100ms' }}>
        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search students or mentors..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10 transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
      </div>

      {/* Students & Mentors Table */}
      <Card className="animate-fade-in-up" style={{ animationDelay: '200ms' }}>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-gradient-to-r from-muted/50 to-muted/30 border-b-2 border-primary/20">
                <TableHead className="w-[280px] font-bold text-foreground">Student Information</TableHead>
                <TableHead className="font-bold text-foreground">Matched Mentors</TableHead>
                <TableHead className="w-[100px] text-center font-bold text-foreground">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student, index) => (
                  <TableRow 
                    key={student.id} 
                    className="h-12 transition-all hover:bg-gradient-to-r hover:from-primary/5 hover:to-transparent hover:shadow-sm cursor-pointer animate-fade-in-up"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    {/* Student Info */}
                    <TableCell className="py-3">
                      <div className="flex flex-col gap-0.5">
                        <div className="font-medium text-sm text-foreground">{student.name}</div>
                        <div className="flex gap-1.5 mt-0.5">
                          <Badge variant="outline" className="text-xs px-1.5 py-0 border-primary/30 text-primary bg-primary/5">
                            {student.year}
                          </Badge>
                        </div>
                      </div>
                    </TableCell>

                    {/* Potential Mentors */}
                    <TableCell className="py-3">
                      <div className="flex items-center gap-3 flex-wrap">
                        {student.potentialMentors.map((mentor) => (
                          <div
                            key={mentor.id}
                            className="flex items-center gap-1.5 text-sm px-2 py-1 rounded-md bg-muted/30 hover:bg-muted/50 transition-colors"
                          >
                            <Building2 className="h-3.5 w-3.5 text-primary" />
                            <span className="font-medium text-foreground">{mentor.name}</span>
                            <span className="text-muted-foreground">·</span>
                            <span className="text-muted-foreground text-xs">
                              {mentor.company}
                            </span>
                          </div>
                        ))}
                      </div>
                    </TableCell>

                    {/* Actions */}
                    <TableCell className="text-right py-3">
                      <Link href={`/students/${student.id}`}>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="gap-1.5 h-8 bg-gradient-to-r from-primary/10 to-primary/5 hover:from-primary hover:to-primary/90 hover:text-primary-foreground border-primary/30 transition-all hover-lift"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={3} className="h-24 text-center">
                    <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground animate-fade-in">
                      <User className="h-8 w-8 opacity-40" />
                      <p>No students found matching your search</p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
