"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Plus, Trash2, Eye } from "lucide-react";
import Link from "next/link";
import { AddEventDialog } from "./page.client";

const mockEvents = [
  {
    id: 1,
    title: "Annual Coding Competition 2024",
    description: "A comprehensive coding competition for all students",
    date: "2024-06-15",
    participants: 45,
    judges: 8,
  },
  {
    id: 2,
    title: "Leadership Summit",
    description: "Annual summit featuring industry leaders and mentorship",
    date: "2024-07-20",
    participants: 120,
    judges: 5,
  },
  {
    id: 3,
    title: "Technical Workshop Series",
    description: "Weekly workshops covering various tech topics",
    date: "2024-08-10",
    participants: 89,
    judges: 3,
  },
  {
    id: 4,
    title: "Case Competition Finals",
    description: "Final round of the semester-long case competition",
    date: "2024-09-05",
    participants: 32,
    judges: 6,
  },
];

export default function EventsPage() {
  const [events, setEvents] = useState(mockEvents);
  const [isOpen, setIsOpen] = useState(false);
  const handleDelete = (id: number) => {
    setEvents(events.filter((event) => event.id !== id));
  };

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Events</h1>
          <p className="text-muted-foreground mt-2">
            Manage CMIS events and activities
          </p>
        </div>
        <Button
          className="gap-2"
          onClick={() => {
            setIsOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Add Event
        </Button>
      </div>

      {/* Events Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {events.map((event) => (
          <Card
            key={event.id}
            className="flex flex-col hover:shadow-lg transition-shadow"
          >
            <CardHeader>
              <CardTitle className="line-clamp-2">{event.title}</CardTitle>
              <CardDescription className="line-clamp-2">
                {event.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              <div className="space-y-3 mb-4">
                <div>
                  <p className="text-sm text-muted-foreground">Date</p>
                  <p className="font-medium">
                    {new Date(event.date).toString()}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Participants
                    </p>
                    <p className="text-xl font-bold">{event.participants}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Judges</p>
                    <p className="text-xl font-bold">{event.judges}</p>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardContent className="border-t pt-4">
              <div className="flex gap-2">
                <Link href={`/events/${event.id}`} className="flex-1">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full gap-2 bg-transparent"
                  >
                    <Eye className="h-4 w-4" />
                    View
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  onClick={() => handleDelete(event.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {events.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground mb-4">No events found</p>
            <Link href="/events?event=add">
              <Button>Create First Event</Button>
            </Link>
          </CardContent>
        </Card>
      )}
      <AddEventDialog isOpen={isOpen} setIsOpen={setIsOpen}/>
    </div>
  );
}
