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

const attendanceBelow80NotificationPrompt = ai.definePrompt({
  name: 'attendanceBelow80NotificationPrompt',
  input: {schema: AttendanceBelow80NotificationInputSchema},
  output: {schema: AttendanceBelow80NotificationOutputSchema},
  prompt: `You are an AI assistant that determines whether a student's attendance for a subject is below 80%.

  Input:
  - Classes Attended: {{{classesAttended}}}
  - Total Classes: {{{totalClasses}}}
  - Subject Name: {{{subjectName}}}

  Calculate the attendance percentage using the formula: (Classes Attended ÷ Total Classes) × 100.
  If the attendance percentage is less than 80%, return true.
  Otherwise, return false.

  Return ONLY true or false, nothing else.
  Output ONLY a boolean value, nothing else.

  The subject is '{{{subjectName}}}'.
  Percentage: {{calculatePercentage classesAttended totalClasses}}
  Below 80%: {{determineBelow80 classesAttended totalClasses}}
`,
  config: {
    helpers: {
      calculatePercentage: (classesAttended: number, totalClasses: number) => {
        return (classesAttended / totalClasses) * 100;
      },
      determineBelow80: (classesAttended: number, totalClasses: number) => {
        return (classesAttended / totalClasses) * 100 < 80;
      },
    },
  },
});

const attendanceBelow80NotificationFlow = ai.defineFlow(
  {
    name: 'attendanceBelow80NotificationFlow',
    inputSchema: AttendanceBelow80NotificationInputSchema,
    outputSchema: AttendanceBelow80NotificationOutputSchema,
  },
  async input => {
    const {output} = await attendanceBelow80NotificationPrompt(input);
    return output!;
  }
);


