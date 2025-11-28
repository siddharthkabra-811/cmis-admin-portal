"use client";

import { useState, useEffect } from "react";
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

export default function EventsPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Fetch events from API
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const { api } = await import("@/lib/api-client");
        const response = await api.getEvents();
        
        if (response.success) {
          setEvents(response.data || []);
        } else {
          console.error("Failed to fetch events:", response.error);
        }
      } catch (error) {
        console.error("Error fetching events:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  // Refresh events after creating a new one
  const refreshEvents = async () => {
    try {
      const { api } = await import("@/lib/api-client");
      const response = await api.getEvents();
      
      if (response.success) {
        setEvents(response.data || []);
      }
    } catch (error) {
      console.error("Error refreshing events:", error);
    }
  };

  const handleDelete = (id: number | string) => {
    // TODO: Implement delete API call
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
                  <p className="text-sm text-muted-foreground">Created</p>
                  <p className="font-medium">
                    {event.createdAt 
                      ? new Date(event.createdAt).toLocaleDateString()
                      : 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Description</p>
                  <p className="text-sm line-clamp-2">{event.description}</p>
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

      {loading ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground">Loading events...</p>
          </CardContent>
        </Card>
      ) : events.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground mb-4">No events found</p>
            <Button onClick={() => setIsOpen(true)}>Create First Event</Button>
          </CardContent>
        </Card>
      ) : null}
      <AddEventDialog 
        isOpen={isOpen} 
        setIsOpen={(open: boolean) => {
          setIsOpen(open);
          if (!open) {
            // Refresh events when dialog closes
            refreshEvents();
          }
        }}
      />
    </div>
  );
}
