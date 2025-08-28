"use client";

import type { AttendanceRecord } from "@/lib/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Ban, CheckCircle2, XCircle } from "lucide-react";

type AttendanceHistoryProps = {
  history: AttendanceRecord[];
};

const statusConfig = {
    Present: { icon: CheckCircle2, color: "text-success", label: "Present" },
    Absent: { icon: XCircle, color: "text-destructive", label: "Absent" },
    Canceled: { icon: Ban, color: "text-yellow-500", label: "Canceled" },
};


export function AttendanceHistory({ history }: AttendanceHistoryProps) {
  if (history.length === 0) {
    return (
      <p className="text-sm text-center text-muted-foreground py-4">
        No attendance history recorded yet.
      </p>
    );
  }

  return (
    <div className="max-h-60 overflow-y-auto rounded-md border">
        <Table>
        <TableHeader className="sticky top-0 bg-muted/50">
            <TableRow>
            <TableHead>Date</TableHead>
            <TableHead className="text-right">Status</TableHead>
            </TableRow>
        </TableHeader>
        <TableBody>
            {history.map((record, index) => {
                const config = statusConfig[record.status];
                return (
                    <TableRow key={index}>
                        <TableCell className="font-medium">{record.date}</TableCell>
                        <TableCell className="text-right">
                            <Badge variant="outline" className={`border-0 ${config.color}`}>
                                <config.icon className="mr-2 h-4 w-4" />
                                {config.label}
                            </Badge>
                        </TableCell>
                    </TableRow>
                )
            })}
        </TableBody>
        </Table>
    </div>
  );
}
