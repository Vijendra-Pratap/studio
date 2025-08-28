
'use server';
/**
 * @fileOverview This file defines a Genkit flow to determine if a student's attendance is below 80% and returns a boolean value.
 *
 * - attendanceBelow80Notification - A function that checks if attendance is below 80%.
 * - AttendanceBelow80NotificationInput - The input type for the attendanceBelow80Notification function.
 * - AttendanceBelow80NotificationOutput - The return type for the attendanceBelow80Notification function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AttendanceBelow80NotificationInputSchema = z.object({
  classesAttended: z.number().describe('The number of classes the student has attended.'),
  totalClasses: z.number().describe('The total number of classes held for the subject.'),
  subjectName: z.string().describe('The name of the subject.'),
});
export type AttendanceBelow80NotificationInput = z.infer<typeof AttendanceBelow80NotificationInputSchema>;

const AttendanceBelow80NotificationOutputSchema = z.object({
  shouldNotify: z.boolean().describe('Whether a notification should be sent (true if attendance is below 80%, false otherwise).'),
});
export type AttendanceBelow80NotificationOutput = z.infer<typeof AttendanceBelow80NotificationOutputSchema>;

export async function attendanceBelow80Notification(input: AttendanceBelow80NotificationInput): Promise<AttendanceBelow80NotificationOutput> {
  return attendanceBelow80NotificationFlow(input);
}

const attendanceBelow80NotificationFlow = ai.defineFlow(
  {
    name: 'attendanceBelow80NotificationFlow',
    inputSchema: AttendanceBelow80NotificationInputSchema,
    outputSchema: AttendanceBelow80NotificationOutputSchema,
  },
  async input => {
    const { classesAttended, totalClasses } = input;
    if (totalClasses === 0) {
      return { shouldNotify: false };
    }
    const percentage = (classesAttended / totalClasses) * 100;
    return { shouldNotify: percentage < 80 };
  }
);
