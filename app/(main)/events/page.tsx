"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { AddEventDialog } from "./page.client";
import Link from "next/link";
import { formatEventDateTime } from "@/lib/utils";

export default function EventsPage() {
  const [isOpen, setIsOpen] = useState(false);
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryFn: async () => {
      try {
        const { api } = await import("@/lib/api-client");
        const response = await api.getEvents();
        if (response.success) {
          return response.data || [];
        } else {
          console.error("Failed to fetch events:", response.error);
          return [];
        }
      } catch (error) {
        console.error("Error fetching events:", error);
        return [];
      }
    },
    queryKey: ["events"],
  });

  const handleDelete = (id: number | string) => {
    // TODO: Implement delete API call
    // setEvents(events.filter((event) => event.id !== id));
  };

  // const formattedDateTime = data?.eventDate
  // ?
  // : null;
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
        {isLoading ? (
          // Skeleton loading cards
          Array.from({ length: 6 }).map((_, index) => (
            <Card
              key={`skeleton-${index}`}
              className="flex flex-col"
            >
              <CardHeader>
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3 mt-2" />
              </CardHeader>
              <CardContent className="flex-1">
                <div className="space-y-3 mb-4">
                  <div>
                    <Skeleton className="h-4 w-16 mb-2" />
                    <Skeleton className="h-5 w-2/3" />
                  </div>
                  <div>
                    <Skeleton className="h-4 w-20 mb-2" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6 mt-1" />
                  </div>
                </div>
              </CardContent>
              <CardContent className="border-t pt-4">
                <div className="flex gap-2">
                  <Skeleton className="h-9 flex-1" />
                  <Skeleton className="h-9 w-9" />
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          data?.map((event) => (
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
                      {(() => {
                        const { formattedDate, formattedTime } = formatEventDateTime(
                          event?.eventDate,
                          event?.startTime,
                          event?.endTime
                        );
                        return `${formattedDate}${formattedTime !== 'N/A' ? ` • ${formattedTime}` : ''}`;
                      })()}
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
          ))
        )}
      </div>

      {!isLoading && !data ? (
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
            queryClient.invalidateQueries({ queryKey: ["events"] });
          }
        }}
      />
    </div>
  );
}
