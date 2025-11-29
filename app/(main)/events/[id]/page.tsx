"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArrowLeft, Mail, Send } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import dynamic from "next/dynamic";
import "react-quill/dist/quill.snow.css";
import { useQuery } from "@tanstack/react-query";

const ReactQuill = dynamic(() => import("react-quill"), {
  ssr: false,
  loading: () => <p>Loading editor...</p>,
});

export default function EventDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { data, isLoading } = useQuery({
    queryFn: async () => {
      try {
        const { api } = await import("@/lib/api-client");
        const eventId = Array.isArray(params?.id)
          ? params.id?.[0]
          : params?.id ?? "";
        const response = await api.getEventById(eventId);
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
    queryKey: ["event-detail", params?.id],
  });
  const { data: judges, isLoading: isLoadingJudges } = useQuery({
    queryFn: async () => {
      try {
        const { api } = await import("@/lib/api-client");
        const eventId = Array.isArray(params?.id) ? params.id?.[0] : params?.id;
        const response = await api.getJudges({
          id: eventId,
          esType: "",
        });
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
    queryKey: ["event-judges", params?.id],
  });

  const { data: judgeEmail, isLoading: isJudgeEmailLoading } = useQuery({
    queryFn: async () => {
      try {
        const { api } = await import("@/lib/api-client");
        const eventId = Array.isArray(params?.id)
          ? params.id?.[0]
          : params?.id ?? "";
        const response = await api.getEventById(eventId);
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
    queryKey: ["event-judge-email", params?.id],
  });
  const [emailContent, setEmailContent] = useState(
    `<h3>Dear Judge,</h3>\n<p>We are pleased to invite you to judge the <strong>fdsfsd</strong>.</p>\n<p>Your expertise would be invaluable to our event.</p>\n<p>Best regards,<br/>CMIS Team</p>`
  );
  const [selectedJudges, setSelectedJudges] = useState<number[]>([]);
  const [sending, setSending] = useState(false);

  const handleSendEmail = async () => {
    if (selectedJudges.length === 0) {
      return;
    }

    setSending(true);
    // Simulate sending email
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setSending(false);
    // alert(`Email sent to ${selectedJudges.length} judge(s)`);
    setSelectedJudges([]);
  };

  const toggleJudge = (id: number) => {
    setSelectedJudges((prev) =>
      prev.includes(id) ? prev.filter((j) => j !== id) : [...prev, id]
    );
  };
  console.log(judges);
  return (
    <div className="p-8 space-y-6">
      {/* Back Button */}
      <Button variant="ghost" className="gap-2" onClick={() => router.back()}>
        <ArrowLeft className="h-4 w-4" />
        Back to Events
      </Button>

      {/* Event Details */}
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">{data?.title}</CardTitle>
          <CardDescription>{data?.description}</CardDescription>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Email Editor */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-5 w-5" />
                Draft Email
              </CardTitle>
              <CardDescription>
                Customize the email to send to judges
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ReactQuill
                value={emailContent}
                onChange={setEmailContent}
                modules={{
                  toolbar: [
                    ["bold", "italic", "underline", "strike"],
                    ["blockquote", "code-block"],
                    [{ header: 1 }, { header: 2 }],
                    [{ list: "ordered" }, { list: "bullet" }],
                    ["link", "image"],
                    ["clean"],
                  ],
                }}
                theme="snow"
                className="bg-card text-foreground rounded-md border border-input"
                style={{ height: "300px", marginBottom: "40px" }}
              />
            </CardContent>
          </Card>
        </div>

        {/* Judges List */}
        <Card>
          <CardHeader>
            <CardTitle>Potential Judges</CardTitle>
            <CardDescription>{selectedJudges.length} selected</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {judges?.map((judge) => (
                <label
                  key={judge.id}
                  className="flex items-center gap-3 p-2 rounded-md hover:bg-muted cursor-pointer transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={selectedJudges.includes(judge.id)}
                    onChange={() => toggleJudge(judge.id)}
                    className="w-4 h-4"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {judge.fullName}
                    </p>
                    <p
                      className="text-xs text-muted-foreground truncate"
                      title={`${judge.title} at ${judge.organization}`}
                    >
                      {judge.title} at {judge.organization}
                    </p>
                  </div>
                </label>
              ))}
            </div>

            <Button
              onClick={handleSendEmail}
              disabled={selectedJudges.length === 0 || sending}
              className="w-full gap-2 mt-4"
            >
              <Send className="h-4 w-4" />
              {sending ? "Sending..." : "Send Email"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
