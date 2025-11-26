"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import React from "react";
import { Users, Calendar, FileText } from "lucide-react";

const dashboardData = [
  { month: "Jan", events: 4, students: 12, judges: 8 },
  { month: "Feb", events: 3, students: 14, judges: 9 },
  { month: "Mar", events: 5, students: 18, judges: 11 },
  { month: "Apr", events: 6, students: 22, judges: 13 },
  { month: "May", events: 7, students: 25, judges: 15 },
  { month: "Jun", events: 8, students: 28, judges: 18 },
];

const eventTypeData = [
  { name: "Competitions", value: 45 },
  { name: "Workshops", value: 30 },
  { name: "Seminars", value: 20 },
  { name: "Networking", value: 5 },
];

const COLORS = ["#2563eb", "#f59e0b", "#10b981", "#ef4444"];

export default function DashboardPage() {
  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-text-balance">Dashboard</h1>
        <p className="text-muted-foreground mt-2">
          Welcome back to CMIS Admin Portal
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Calendar className="h-4 w-4 text-primary" />
              Total Events
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">38</div>
            <p className="text-xs text-muted-foreground">+5 this month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Users className="h-4 w-4 text-secondary" />
              Active Students
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">342</div>
            <p className="text-xs text-muted-foreground">+28 this month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Users className="h-4 w-4 text-accent" />
              Judges
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">84</div>
            <p className="text-xs text-muted-foreground">+6 this month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <FileText className="h-4 w-4 text-destructive" />
              Pending Emails
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">3 urgent</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
