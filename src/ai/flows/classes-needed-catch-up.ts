'use server';
/**
 * @fileOverview Calculates the number of classes a student needs to attend consecutively to reach an 80% attendance rate.
 *
 * - classesNeededToCatchUp - A function that calculates the number of classes needed to reach 80% attendance.
 * - ClassesNeededToCatchUpInput - The input type for the classesNeededToCatchUp function.
 * - ClassesNeededToCatchUpOutput - The return type for the classesNeededToCatchUp function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ClassesNeededToCatchUpInputSchema = z.object({
  classesAttended: z
    .number()
    .describe('The number of classes the student has attended.'),
  totalClasses: z
    .number()
    .describe('The total number of classes held for the subject.'),
});
export type ClassesNeededToCatchUpInput = z.infer<
  typeof ClassesNeededToCatchUpInputSchema
>;

const ClassesNeededToCatchUpOutputSchema = z.object({
  classesNeeded: z
    .number()
    .describe(
      'The number of consecutive classes the student needs to attend to reach 80% attendance.'
    ),
});
export type ClassesNeededToCatchUpOutput = z.infer<
  typeof ClassesNeededToCatchUpOutputSchema
>;

export async function classesNeededToCatchUp(
  input: ClassesNeededToCatchUpInput
): Promise<ClassesNeededToCatchUpOutput> {
  return classesNeededToCatchUpFlow(input);
}

const classesNeededToCatchUpFlow = ai.defineFlow(
  {
    name: 'classesNeededToCatchUpFlow',
    inputSchema: ClassesNeededToCatchUpInputSchema,
    outputSchema: ClassesNeededToCatchUpOutputSchema,
  },
  async input => {
    const {classesAttended, totalClasses} = input;

    // Solve for x in ((classesAttended + x) / (totalClasses + x)) * 100 = 80
    // x = (4 * classesAttended - 4 * totalClasses) / (-4)
    const classesNeeded = Math.ceil(
      (4 * totalClasses - 5 * classesAttended) / 4
    );

    return {classesNeeded: Math.max(0, classesNeeded)};
  }
);
