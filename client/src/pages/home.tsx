import { useState, useEffect, useMemo } from "react";
import { format, isAfter, isBefore, addDays, isToday, isTomorrow } from "date-fns";
import {
  Plus,
  Briefcase,
  LayoutGrid,
  Table as TableIcon,
  BarChart3,
  Edit2,
  Trash2,
  ExternalLink,
  Calendar,
  MapPin,
  DollarSign,
  Building2,
  ChevronUp,
  ChevronDown,
  Bell,
  Clock,
  AlertCircle,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";

type Status = "applied" | "mail received" | "interview call" | "selected" | "shortlisted in interview";

interface Reminder {
  id: string;
  date: string;
  note: string;
  applicationId: string;
}

interface JobApplication {
  id: string;
  companyName: string;
  role: string;
  location: string;
  applicationDate: string;
  links: string;
  salaryRange: string;
  notes: string;
  status: Status;
  interviewNotes: string;
  createdAt: number;
}

const STATUSES: Status[] = ["applied", "mail received", "interview call", "selected", "shortlisted in interview"];

const STATUS_COLORS: Record<Status, { bg: string; text: string; border: string }> = {
  applied: { bg: "bg-pink-50", text: "text-pink-700", border: "border-pink-200" },
  "mail received": { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },
  "interview call": { bg: "bg-purple-50", text: "text-purple-700", border: "border-purple-200" },
  selected: { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
  "shortlisted in interview": { bg: "bg-sky-50", text: "text-sky-700", border: "border-sky-200" },
};

const STORAGE_KEY = "devas-job-applications";
const REMINDERS_KEY = "devas-job-reminders";

function generateId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

function loadApplications(): JobApplication[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveApplications(apps: JobApplication[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(apps));
}

function loadReminders(): Reminder[] {
  try {
    const data = localStorage.getItem(REMINDERS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveReminders(reminders: Reminder[]): void {
  localStorage.setItem(REMINDERS_KEY, JSON.stringify(reminders));
}

interface ApplicationFormProps {
  application?: JobApplication | null;
  onSubmit: (data: Omit<JobApplication, "id" | "createdAt">) => void;
  onClose: () => void;
}

function ApplicationForm({ application, onSubmit, onClose }: ApplicationFormProps) {
  const [formData, setFormData] = useState({
    companyName: application?.companyName || "",
    role: application?.role || "",
    location: application?.location || "",
    applicationDate: application?.applicationDate || format(new Date(), "yyyy-MM-dd"),
    links: application?.links || "",
    salaryRange: application?.salaryRange || "",
    notes: application?.notes || "",
    status: application?.status || ("applied" as Status),
    interviewNotes: application?.interviewNotes || "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="companyName">Company Name *</Label>
          <Input
            id="companyName"
            data-testid="input-company-name"
            value={formData.companyName}
            onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
            placeholder="e.g., Google"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="role">Role *</Label>
          <Input
            id="role"
            data-testid="input-role"
            value={formData.role}
            onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            placeholder="e.g., Software Engineer"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="location">Location</Label>
          <Input
            id="location"
            data-testid="input-location"
            value={formData.location}
            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            placeholder="e.g., San Francisco, CA"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="applicationDate">Application Date</Label>
          <Input
            id="applicationDate"
            data-testid="input-application-date"
            type="date"
            value={formData.applicationDate}
            onChange={(e) => setFormData({ ...formData, applicationDate: e.target.value })}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="salaryRange">Salary Range</Label>
          <Input
            id="salaryRange"
            data-testid="input-salary-range"
            value={formData.salaryRange}
            onChange={(e) => setFormData({ ...formData, salaryRange: e.target.value })}
            placeholder="e.g., $120k - $150k"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <Select
            value={formData.status}
            onValueChange={(value: Status) => setFormData({ ...formData, status: value })}
          >
            <SelectTrigger data-testid="select-status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUSES.map((status) => (
                <SelectItem key={status} value={status} data-testid={`status-option-${status}`}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="links">Links</Label>
        <Input
          id="links"
          data-testid="input-links"
          value={formData.links}
          onChange={(e) => setFormData({ ...formData, links: e.target.value })}
          placeholder="e.g., https://careers.google.com/job/123"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          data-testid="input-notes"
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          placeholder="Add any additional notes..."
          rows={3}
        />
      </div>

      {formData.status === "shortlisted in interview" && (
        <div className="space-y-2 p-4 bg-sky-50 rounded-lg border border-sky-200">
          <Label htmlFor="interviewNotes" className="flex items-center gap-2 text-sky-700">
            <Bell className="w-4 h-4" />
            Next Interview Round Notes
          </Label>
          <Textarea
            id="interviewNotes"
            data-testid="input-interview-notes"
            value={formData.interviewNotes}
            onChange={(e) => setFormData({ ...formData, interviewNotes: e.target.value })}
            placeholder="Write details about your next interview round (date, time, format, topics to prepare, etc.)..."
            rows={4}
            className="bg-white"
          />
        </div>
      )}

      <div className="flex gap-3 pt-2">
        <Button type="submit" data-testid="button-submit-application" className="flex-1">
          {application ? "Update Application" : "Add Application"}
        </Button>
        <Button type="button" variant="outline" onClick={onClose} data-testid="button-cancel">
          Cancel
        </Button>
      </div>
    </form>
  );
}

interface ReminderFormProps {
  applications: JobApplication[];
  onSubmit: (reminder: Omit<Reminder, "id">) => void;
  onClose: () => void;
}

function ReminderForm({ applications, onSubmit, onClose }: ReminderFormProps) {
  const [formData, setFormData] = useState({
    date: format(addDays(new Date(), 1), "yyyy-MM-dd"),
    note: "",
    applicationId: applications[0]?.id || "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="reminderApp">Application</Label>
        <Select
          value={formData.applicationId}
          onValueChange={(value) => setFormData({ ...formData, applicationId: value })}
        >
          <SelectTrigger data-testid="select-reminder-app">
            <SelectValue placeholder="Select application" />
          </SelectTrigger>
          <SelectContent>
            {applications.map((app) => (
              <SelectItem key={app.id} value={app.id}>
                {app.companyName} - {app.role}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="reminderDate">Reminder Date *</Label>
        <Input
          id="reminderDate"
          data-testid="input-reminder-date"
          type="date"
          value={formData.date}
          onChange={(e) => setFormData({ ...formData, date: e.target.value })}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="reminderNote">Note (optional)</Label>
        <Textarea
          id="reminderNote"
          data-testid="input-reminder-note"
          value={formData.note}
          onChange={(e) => setFormData({ ...formData, note: e.target.value })}
          placeholder="e.g., Follow up on application status..."
          rows={3}
        />
      </div>

      <div className="flex gap-3 pt-2">
        <Button type="submit" data-testid="button-submit-reminder" className="flex-1">
          Add Reminder
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

interface StatusBadgeProps {
  status: Status;
}

function StatusBadge({ status }: StatusBadgeProps) {
  const colors = STATUS_COLORS[status];
  return (
    <Badge
      variant="outline"
      className={`${colors.bg} ${colors.text} ${colors.border} font-medium capitalize`}
    >
      {status}
    </Badge>
  );
}

type SortField = "companyName" | "role" | "applicationDate" | "status";
type SortDirection = "asc" | "desc";

export default function Home() {
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isReminderDialogOpen, setIsReminderDialogOpen] = useState(false);
  const [editingApplication, setEditingApplication] = useState<JobApplication | null>(null);
  const [filterStatus, setFilterStatus] = useState<Status | "all">("all");
  const [sortField, setSortField] = useState<SortField>("applicationDate");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [activeView, setActiveView] = useState<"table" | "workflow" | "analytics">("table");

  useEffect(() => {
    setApplications(loadApplications());
    setReminders(loadReminders());
  }, []);

  useEffect(() => {
    if (applications.length > 0 || localStorage.getItem(STORAGE_KEY)) {
      saveApplications(applications);
    }
  }, [applications]);

  useEffect(() => {
    if (reminders.length > 0 || localStorage.getItem(REMINDERS_KEY)) {
      saveReminders(reminders);
    }
  }, [reminders]);

  const handleAddApplication = (data: Omit<JobApplication, "id" | "createdAt">) => {
    const newApp: JobApplication = {
      ...data,
      id: generateId(),
      createdAt: Date.now(),
    };
    setApplications([...applications, newApp]);
  };

  const handleUpdateApplication = (data: Omit<JobApplication, "id" | "createdAt">) => {
    if (!editingApplication) return;
    setApplications(
      applications.map((app) =>
        app.id === editingApplication.id ? { ...app, ...data } : app
      )
    );
    setEditingApplication(null);
  };

  const handleDeleteApplication = (id: string) => {
    setApplications(applications.filter((app) => app.id !== id));
    setReminders(reminders.filter((r) => r.applicationId !== id));
  };

  const handleStatusChange = (id: string, newStatus: Status) => {
    setApplications(
      applications.map((app) => (app.id === id ? { ...app, status: newStatus } : app))
    );
  };

  const handleAddReminder = (data: Omit<Reminder, "id">) => {
    const newReminder: Reminder = {
      ...data,
      id: generateId(),
    };
    setReminders([...reminders, newReminder]);
  };

  const handleDeleteReminder = (id: string) => {
    setReminders(reminders.filter((r) => r.id !== id));
  };

  const openEditDialog = (app: JobApplication) => {
    setEditingApplication(app);
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingApplication(null);
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const filteredAndSortedApplications = useMemo(() => {
    let result = [...applications];

    if (filterStatus !== "all") {
      result = result.filter((app) => app.status === filterStatus);
    }

    result.sort((a, b) => {
      let comparison = 0;
      if (sortField === "companyName") {
        comparison = a.companyName.localeCompare(b.companyName);
      } else if (sortField === "role") {
        comparison = a.role.localeCompare(b.role);
      } else if (sortField === "applicationDate") {
        comparison = new Date(a.applicationDate).getTime() - new Date(b.applicationDate).getTime();
      } else if (sortField === "status") {
        comparison = STATUSES.indexOf(a.status) - STATUSES.indexOf(b.status);
      }
      return sortDirection === "asc" ? comparison : -comparison;
    });

    return result;
  }, [applications, filterStatus, sortField, sortDirection]);

  const upcomingReminders = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return reminders
      .filter((r) => {
        const reminderDate = new Date(r.date);
        reminderDate.setHours(0, 0, 0, 0);
        return !isBefore(reminderDate, today);
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .map((r) => {
        const app = applications.find((a) => a.id === r.applicationId);
        return { ...r, application: app };
      });
  }, [reminders, applications]);

  const statusCounts = useMemo(() => {
    const counts: Record<Status, number> = {
      applied: 0,
      "mail received": 0,
      "interview call": 0,
      selected: 0,
      "shortlisted in interview": 0,
    };
    applications.forEach((app) => {
      counts[app.status]++;
    });
    return counts;
  }, [applications]);

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null;
    return sortDirection === "asc" ? (
      <ChevronUp className="w-4 h-4 inline ml-1" />
    ) : (
      <ChevronDown className="w-4 h-4 inline ml-1" />
    );
  };

  const getReminderUrgency = (dateStr: string) => {
    const date = new Date(dateStr);
    if (isToday(date)) return "today";
    if (isTomorrow(date)) return "tomorrow";
    if (isBefore(date, addDays(new Date(), 7))) return "week";
    return "later";
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-400 to-pink-600 flex items-center justify-center shadow-md">
                <Briefcase className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold font-display tracking-tight" data-testid="text-app-title">
                  Deva's Job
                </h1>
                <p className="text-xs text-muted-foreground">Track your applications</p>
              </div>
            </div>

            <div className="flex gap-2">
              <Dialog open={isReminderDialogOpen} onOpenChange={setIsReminderDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    data-testid="button-add-reminder"
                    className="gap-2"
                    disabled={applications.length === 0}
                  >
                    <Bell className="w-4 h-4" />
                    Add Reminder
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle className="font-display">Add Reminder</DialogTitle>
                  </DialogHeader>
                  <ReminderForm
                    applications={applications}
                    onSubmit={handleAddReminder}
                    onClose={() => setIsReminderDialogOpen(false)}
                  />
                </DialogContent>
              </Dialog>

              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    data-testid="button-add-application"
                    className="gap-2 shadow-md hover:shadow-lg transition-shadow"
                    onClick={() => setEditingApplication(null)}
                  >
                    <Plus className="w-4 h-4" />
                    Add Application
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="font-display">
                      {editingApplication ? "Edit Application" : "Add New Application"}
                    </DialogTitle>
                  </DialogHeader>
                  <ApplicationForm
                    application={editingApplication}
                    onSubmit={editingApplication ? handleUpdateApplication : handleAddApplication}
                    onClose={closeDialog}
                  />
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {upcomingReminders.length > 0 && (
          <Card className="mb-6 border-pink-200 bg-gradient-to-r from-pink-50 to-rose-50">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-display flex items-center gap-2 text-pink-700">
                <Bell className="w-4 h-4" />
                Upcoming Reminders
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {upcomingReminders.slice(0, 5).map((reminder) => {
                  const urgency = getReminderUrgency(reminder.date);
                  return (
                    <div
                      key={reminder.id}
                      className={`flex items-start justify-between gap-3 p-3 rounded-lg ${
                        urgency === "today"
                          ? "bg-red-100 border border-red-200"
                          : urgency === "tomorrow"
                          ? "bg-amber-100 border border-amber-200"
                          : "bg-white border border-pink-100"
                      }`}
                      data-testid={`reminder-${reminder.id}`}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          {urgency === "today" && (
                            <AlertCircle className="w-4 h-4 text-red-600" />
                          )}
                          <span className="font-medium text-sm">
                            {reminder.application?.companyName} - {reminder.application?.role}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          {isToday(new Date(reminder.date))
                            ? "Today"
                            : isTomorrow(new Date(reminder.date))
                            ? "Tomorrow"
                            : format(new Date(reminder.date), "MMM d, yyyy")}
                        </div>
                        {reminder.note && (
                          <p className="mt-1 text-sm text-muted-foreground">{reminder.note}</p>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 shrink-0"
                        onClick={() => handleDeleteReminder(reminder.id)}
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <Select value={filterStatus} onValueChange={(v) => setFilterStatus(v as Status | "all")}>
            <SelectTrigger className="w-full sm:w-56" data-testid="select-filter-status">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              {STATUSES.map((status) => (
                <SelectItem key={status} value={status}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Tabs value={activeView} onValueChange={(v) => setActiveView(v as typeof activeView)}>
          <TabsList className="mb-6">
            <TabsTrigger value="table" className="gap-2" data-testid="tab-table">
              <TableIcon className="w-4 h-4" />
              Table
            </TabsTrigger>
            <TabsTrigger value="workflow" className="gap-2" data-testid="tab-workflow">
              <LayoutGrid className="w-4 h-4" />
              Workflow
            </TabsTrigger>
            <TabsTrigger value="analytics" className="gap-2" data-testid="tab-analytics">
              <BarChart3 className="w-4 h-4" />
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="table" className="mt-0">
            {filteredAndSortedApplications.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-16">
                  <div className="w-16 h-16 rounded-full bg-pink-100 flex items-center justify-center mb-4">
                    <Briefcase className="w-8 h-8 text-pink-400" />
                  </div>
                  <h3 className="text-lg font-semibold font-display mb-1">No applications yet</h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    {filterStatus !== "all"
                      ? "No applications match your filter"
                      : "Add your first job application to get started"}
                  </p>
                  {filterStatus === "all" && (
                    <Button onClick={() => setIsDialogOpen(true)} data-testid="button-add-first">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Application
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card>
                <ScrollArea className="w-full">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead
                          className="cursor-pointer hover:bg-muted/50 transition-colors"
                          onClick={() => handleSort("companyName")}
                        >
                          Company <SortIcon field="companyName" />
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-muted/50 transition-colors"
                          onClick={() => handleSort("role")}
                        >
                          Role <SortIcon field="role" />
                        </TableHead>
                        <TableHead className="hidden md:table-cell">Location</TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-muted/50 transition-colors"
                          onClick={() => handleSort("applicationDate")}
                        >
                          Date <SortIcon field="applicationDate" />
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-muted/50 transition-colors"
                          onClick={() => handleSort("status")}
                        >
                          Status <SortIcon field="status" />
                        </TableHead>
                        <TableHead className="hidden lg:table-cell">Salary</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredAndSortedApplications.map((app) => (
                        <TableRow key={app.id} data-testid={`row-application-${app.id}`}>
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-2">
                              <Building2 className="w-4 h-4 text-muted-foreground" />
                              {app.companyName}
                            </div>
                          </TableCell>
                          <TableCell>{app.role}</TableCell>
                          <TableCell className="hidden md:table-cell">
                            <div className="flex items-center gap-1 text-muted-foreground">
                              <MapPin className="w-3 h-3" />
                              {app.location || "-"}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1 text-muted-foreground">
                              <Calendar className="w-3 h-3" />
                              {format(new Date(app.applicationDate), "MMM d, yyyy")}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Select
                              value={app.status}
                              onValueChange={(value: Status) => handleStatusChange(app.id, value)}
                            >
                              <SelectTrigger
                                className="w-[180px] h-8 text-xs"
                                data-testid={`select-status-${app.id}`}
                              >
                                <StatusBadge status={app.status} />
                              </SelectTrigger>
                              <SelectContent>
                                {STATUSES.map((status) => (
                                  <SelectItem key={status} value={status}>
                                    <StatusBadge status={status} />
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell className="hidden lg:table-cell">
                            <div className="flex items-center gap-1 text-muted-foreground">
                              <DollarSign className="w-3 h-3" />
                              {app.salaryRange || "-"}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              {app.links && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8"
                                  asChild
                                  data-testid={`button-link-${app.id}`}
                                >
                                  <a href={app.links} target="_blank" rel="noopener noreferrer">
                                    <ExternalLink className="w-4 h-4" />
                                  </a>
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => openEditDialog(app)}
                                data-testid={`button-edit-${app.id}`}
                              >
                                <Edit2 className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-destructive hover:text-destructive"
                                onClick={() => handleDeleteApplication(app.id)}
                                data-testid={`button-delete-${app.id}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="workflow" className="mt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
              {STATUSES.map((status) => {
                const statusApps = applications.filter((app) => app.status === status);
                const colors = STATUS_COLORS[status];
                return (
                  <div key={status} className="flex flex-col">
                    <div
                      className={`flex items-center justify-between px-3 py-2 rounded-t-lg ${colors.bg} ${colors.border} border border-b-0`}
                    >
                      <h3 className={`font-semibold text-sm capitalize ${colors.text}`}>
                        {status}
                      </h3>
                      <Badge variant="secondary" className="text-xs">
                        {statusApps.length}
                      </Badge>
                    </div>
                    <ScrollArea className="flex-1 min-h-[300px] max-h-[500px] border rounded-b-lg bg-card p-2">
                      <div className="space-y-2">
                        {statusApps.length === 0 ? (
                          <div className="flex items-center justify-center py-8 text-muted-foreground text-sm">
                            No applications
                          </div>
                        ) : (
                          statusApps.map((app) => (
                            <Card
                              key={app.id}
                              className="cursor-pointer hover:shadow-md transition-shadow"
                              data-testid={`workflow-card-${app.id}`}
                            >
                              <CardContent className="p-3">
                                <div className="flex items-start justify-between gap-2 mb-2">
                                  <div className="flex-1 min-w-0">
                                    <h4 className="font-semibold text-sm truncate">
                                      {app.companyName}
                                    </h4>
                                    <p className="text-xs text-muted-foreground truncate">
                                      {app.role}
                                    </p>
                                  </div>
                                  <div className="flex gap-1">
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-6 w-6"
                                      onClick={() => openEditDialog(app)}
                                    >
                                      <Edit2 className="w-3 h-3" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-6 w-6 text-destructive"
                                      onClick={() => handleDeleteApplication(app.id)}
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </Button>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                  {app.location && (
                                    <span className="flex items-center gap-1">
                                      <MapPin className="w-3 h-3" />
                                      {app.location}
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
                                  <Calendar className="w-3 h-3" />
                                  {format(new Date(app.applicationDate), "MMM d")}
                                </div>
                                {app.status === "shortlisted in interview" && app.interviewNotes && (
                                  <div className="mt-2 p-2 bg-sky-50 rounded text-xs text-sky-700 border border-sky-100">
                                    <div className="flex items-center gap-1 font-medium mb-1">
                                      <Bell className="w-3 h-3" />
                                      Interview Notes
                                    </div>
                                    <p className="line-clamp-2">{app.interviewNotes}</p>
                                  </div>
                                )}
                                <Select
                                  value={app.status}
                                  onValueChange={(value: Status) => handleStatusChange(app.id, value)}
                                >
                                  <SelectTrigger className="w-full h-7 text-xs mt-2">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {STATUSES.map((s) => (
                                      <SelectItem key={s} value={s}>
                                        {s.charAt(0).toUpperCase() + s.slice(1)}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </CardContent>
                            </Card>
                          ))
                        )}
                      </div>
                    </ScrollArea>
                  </div>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="analytics" className="mt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              <Card className="bg-gradient-to-br from-pink-50 to-rose-50 border-pink-100">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-pink-600">
                    Total Applications
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold font-display text-pink-700" data-testid="text-total-applications">
                    {applications.length}
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-purple-50 to-violet-50 border-purple-100">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-purple-600">
                    Interview Calls
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold font-display text-purple-700">
                    {statusCounts["interview call"]}
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-emerald-50 to-green-50 border-emerald-100">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-emerald-600">
                    Selected
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold font-display text-emerald-700">
                    {statusCounts.selected}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="font-display">Applications by Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {STATUSES.map((status) => {
                    const count = statusCounts[status];
                    const percentage = applications.length > 0 ? (count / applications.length) * 100 : 0;
                    const colors = STATUS_COLORS[status];
                    const barColors: Record<Status, string> = {
                      applied: "bg-pink-400",
                      "mail received": "bg-amber-400",
                      "interview call": "bg-purple-400",
                      selected: "bg-emerald-400",
                      "shortlisted in interview": "bg-sky-400",
                    };
                    return (
                      <div key={status} className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="capitalize font-medium">{status}</span>
                          <span className="text-muted-foreground">
                            {count} ({percentage.toFixed(0)}%)
                          </span>
                        </div>
                        <div className="h-3 bg-muted rounded-full overflow-hidden">
                          <div
                            className={`h-full ${barColors[status]} transition-all duration-500`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      <footer className="border-t mt-auto">
        <div className="container mx-auto px-4 py-4 text-center text-sm text-muted-foreground">
          <p>Data is stored locally in your browser</p>
        </div>
      </footer>
    </div>
  );
}
