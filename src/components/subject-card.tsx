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
import { Ban, Check, History, Trash2, X, AlertTriangle, Target } from "lucide-react";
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

type SubjectCardProps = {
  subject: Subject;
  onUpdate: (subject: Subject) => void;
  onDelete: (id: string) => void;
};

export function SubjectCard({ subject, onUpdate, onDelete }: SubjectCardProps) {
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const percentage = subject.total > 0 ? (subject.attended / subject.total) * 100 : 100;
  const isLowAttendance = percentage < 80;

  const handleAttendanceUpdate = async (status: AttendanceStatus) => {
    setIsProcessing(true);
    const today = new Date().toLocaleDateString();

    if (subject.history.length > 0 && subject.history[0].date === today) {
      toast({
        variant: "destructive",
        title: "Already Marked",
        description: `Attendance for ${subject.name} has already been marked today.`,
      });
      setIsProcessing(false);
      return;
    }


    let newAttended = subject.attended;
    let newTotal = subject.total;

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

    const updatedSubject = {
      ...subject,
      attended: newAttended,
      total: newTotal,
      history: [newHistoryEntry, ...subject.history],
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

  return (
    <Card className="flex flex-col shadow-md transition-all hover:shadow-xl">
      <CardHeader>
        <div className="flex justify-between items-start">
            <CardTitle>{subject.name}</CardTitle>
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
