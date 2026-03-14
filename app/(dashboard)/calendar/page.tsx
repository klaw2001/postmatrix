import { Calendar } from "lucide-react";
import { ContentCalendar } from "@/components/calendar/ContentCalendar";

export default function CalendarPage() {
  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Calendar className="h-5 w-5 text-primary" />
          <h1 className="text-2xl font-bold">Content Calendar</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Drag and drop posts to reschedule. Click to edit.
        </p>
      </div>
      <ContentCalendar />
    </div>
  );
}
