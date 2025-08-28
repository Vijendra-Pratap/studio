"use client";

import type { Subject, AttendanceRecord, AttendanceStatus } from "@/lib/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { AttendanceHistory } from "./attendance-history";
import { Ban, Check, History, Trash2, X, AlertTriangle, Target, Edit } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { attendanceBelow80Notification } from "@/ai/flows/attendance-below-80-notification";
import { classesNeededToCatchUp } from "@/ai/flows/classes-needed-catch-up";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const formSchema = z
  .object({
    attended: z.coerce.number().min(0, "Cannot be negative."),
    total: z.coerce.number().min(0, "Cannot be negative."),
  })
  .refine((data) => data.total >= data.attended, {
    message: "Total classes must be >= attended classes.",
    path: ["total"],
  });

type SubjectCardProps = {
  subject: Subject;
  onUpdate: (subject: Subject) => void;
  onDelete: (id: string) => void;
};

export function SubjectCard({ subject, onUpdate, onDelete }: SubjectCardProps) {
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      attended: subject.attended,
      total: subject.total,
    },
  });

  const percentage = subject.total > 0 ? (subject.attended / subject.total) * 100 : 100;
  const isLowAttendance = percentage < 80;

  const handleAttendanceUpdate = async (status: AttendanceStatus) => {
    setIsProcessing(true);
    const today = new Date().toLocaleDateString();

    let newAttended = subject.attended;
    let newTotal = subject.total;
    let newHistory = [...subject.history];

    const todaysRecordIndex = subject.history.findIndex(rec => rec.date === today);

    if (todaysRecordIndex > -1) {
      // User is updating today's attendance
      const oldStatus = subject.history[todaysRecordIndex].status;

      if (oldStatus === "Present") newAttended--;
      if (oldStatus !== "Canceled") newTotal--;
      
      newHistory.splice(todaysRecordIndex, 1);
    }


    if (status === "Present") {
      newAttended++;
      newTotal++;
    } else if (status === "Absent") {
      newTotal++;
    }

    const newHistoryEntry: AttendanceRecord = {
      date: today,
      status,
    };

    const updatedSubject: Subject = {
      ...subject,
      attended: newAttended,
      total: newTotal,
      history: [newHistoryEntry, ...newHistory].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    };

    onUpdate(updatedSubject);

    // AI Notifications
    const { shouldNotify } = await attendanceBelow80Notification({
      classesAttended: newAttended,
      totalClasses: newTotal,
      subjectName: subject.name,
    });

    if (shouldNotify) {
      toast({
        variant: "destructive",
        title: (
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" /> Low Attendance Alert
          </div>
        ),
        description: `Your attendance for ${subject.name} is below 80%.`,
      });

      const { classesNeeded } = await classesNeededToCatchUp({
        classesAttended: newAttended,
        totalClasses: newTotal,
      });

      if (classesNeeded > 0) {
        toast({
          title: (
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5" /> Catch-up Plan
            </div>
          ),
          description: `You need to attend the next ${classesNeeded} class${
            classesNeeded > 1 ? "es" : ""
          } of ${subject.name} consecutively to reach 80%.`,
        });
      }
    }
    setIsProcessing(false);
  };
  
  function onEditSubmit(values: z.infer<typeof formSchema>) {
    onUpdate({ ...subject, attended: values.attended, total: values.total });
    setIsEditOpen(false);
  }

  return (
    <Card className="flex flex-col shadow-md transition-all hover:shadow-xl">
      <CardHeader>
        <div className="flex justify-between items-start">
            <CardTitle>{subject.name}</CardTitle>
            <div className="flex items-center">
                <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                    <DialogTrigger asChild>
                         <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary">
                            <Edit className="h-4 w-4" />
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Update Attendance for {subject.name}</DialogTitle>
                        </DialogHeader>
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onEditSubmit)} className="space-y-8">
                                <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="attended"
                                    render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Classes Attended</FormLabel>
                                        <FormControl>
                                        <Input type="number" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="total"
                                    render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Total Classes Held</FormLabel>
                                        <FormControl>
                                        <Input type="number" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                    )}
                                />
                                </div>
                                <DialogFooter>
                                <DialogClose asChild>
                                    <Button type="button" variant="secondary">
                                    Cancel
                                    </Button>
                                </DialogClose>
                                <Button type="submit">Save Changes</Button>
                                </DialogFooter>
                            </form>
                        </Form>
                    </DialogContent>
                </Dialog>
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive">
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will permanently delete the subject "{subject.name}" and all its attendance data. This action cannot be undone.
                        </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => onDelete(subject.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        </div>
        <CardDescription>
          <span className={`font-bold ${isLowAttendance ? 'text-destructive' : 'text-success'}`}>
            {percentage.toFixed(1)}%
          </span>
          {` (${subject.attended} / ${subject.total} classes)`}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        <Progress
          value={percentage}
          style={
            {
              "--primary-color": `hsl(var(--${
                isLowAttendance ? "destructive" : "success"
              }))`,
            } as React.CSSProperties
          }
          className="h-3 [&>div]:bg-[var(--primary-color)]"
        />
        <div className="mt-4 grid grid-cols-3 gap-2">
          <Button
            onClick={() => handleAttendanceUpdate("Present")}
            disabled={isProcessing}
            variant="outline"
            className="border-green-500/50 text-green-600 hover:bg-green-500/10 hover:text-green-700"
          >
            <Check className="mr-2 h-4 w-4" /> Present
          </Button>
          <Button
            onClick={() => handleAttendanceUpdate("Absent")}
            disabled={isProcessing}
            variant="outline"
            className="border-red-500/50 text-red-600 hover:bg-red-500/10 hover:text-red-700"
          >
            <X className="mr-2 h-4 w-4" /> Absent
          </Button>
          <Button
            onClick={() => handleAttendanceUpdate("Canceled")}
            disabled={isProcessing}
            variant="outline"
            className="border-yellow-500/50 text-yellow-600 hover:bg-yellow-500/10 hover:text-yellow-700"
          >
            <Ban className="mr-2 h-4 w-4" /> Canceled
          </Button>
        </div>
      </CardContent>
      <CardFooter>
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="item-1">
            <AccordionTrigger>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <History className="h-4 w-4" />
                View History
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <AttendanceHistory history={subject.history} />
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardFooter>
    </Card>
  );
}
