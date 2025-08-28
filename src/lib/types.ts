export type AttendanceStatus = 'Present' | 'Absent' | 'Canceled';

export interface AttendanceRecord {
  date: string;
  status: AttendanceStatus;
}

export interface Subject {
  id: string;
  name: string;
  attended: number;
  total: number;
  history: AttendanceRecord[];
}
