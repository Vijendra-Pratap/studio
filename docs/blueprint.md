# **App Name**: AttendAssist

## Core Features:

- Attendance Dashboard: A clean dashboard displaying overall attendance status using a color-coded progress bar.
- Attendance Logging: Log attendance for each class with quick actions to mark as Present, Absent, or Canceled.
- Low Attendance Alert: Sends notification when attendance drops below 80% for any subject, providing an immediate low attendance warning. A tool is used to determine if notification should be issued.
- Catch-Up Notification: Sends an alert indicating the number of consecutive classes needed to attend in order to reach 80%. A tool is used to determine the target.
- Current Attendance Calculation: Calculates the current attendance percentage: (Classes Attended ÷ Total Classes) × 100.
- Classes Needed Calculation: Calculates the classes needed to reach 80% attendance using the formula: ((Classes Attended + x) ÷ (Total Classes + x)) * 100 = 80, where 'x' is the number of classes to be attended.
- Attendance History: Provides a detailed attendance history for each subject, showing all the dates marked Present or Absent.

## Style Guidelines:

- Primary color: Light sky blue (#87CEEB) to evoke a sense of calm and reliability.
- Background color: Very light blue (#F0F8FF), almost white, to keep things airy and clean.
- Accent color: Soft lavender (#E6E6FA) for highlighting important notifications and interactive elements, providing contrast.
- Font: 'Inter', a sans-serif font, will be used throughout, providing a modern, readable experience.
- Simple, clear icons to represent different subjects and attendance statuses (present, absent, canceled).
- Clean, intuitive layout with a prominent progress bar for overall attendance status and easy-to-access attendance logging.
- Subtle animations when logging attendance or receiving notifications, providing gentle feedback to user actions.