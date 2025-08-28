"use client";

import type { Subject } from "@/lib/types";
import React, { useState, useEffect, useMemo } from "react";
import { AddSubjectDialog } from "@/components/add-subject-dialog";
import { SubjectCard } from "@/components/subject-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { BookOpen, Frown, Smile, LogOut, User as UserIcon } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const initialSubjects: Subject[] = [
  {
    id: "1",
    name: "Quantum Physics",
    attended: 8,
    total: 10,
    history: [],
  },
  {
    id: "2",
    name: "Advanced Mathematics",
    attended: 12,
    total: 15,
    history: [],
  },
  {
    id: "3",
    name: "Organic Chemistry",
    attended: 6,
    total: 9,
    history: [],
  },
];

export default function Home() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isClient, setIsClient] = useState(false);
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);


  useEffect(() => {
    setIsClient(true);
    if (user) {
      try {
        const storedSubjects = localStorage.getItem(`subjects_${user.uid}`);
        if (storedSubjects) {
          setSubjects(JSON.parse(storedSubjects));
        } else {
          setSubjects(initialSubjects);
        }
      } catch (error) {
        console.error("Failed to parse subjects from localStorage", error);
        setSubjects(initialSubjects);
      }
    }
  }, [user]);

  useEffect(() => {
    if (isClient && user) {
      localStorage.setItem(`subjects_${user.uid}`, JSON.stringify(subjects));
    }
  }, [subjects, isClient, user]);

  const addSubject = (subject: Omit<Subject, "id" | "history">) => {
    setSubjects([
      ...subjects,
      { ...subject, id: crypto.randomUUID(), history: [] },
    ]);
  };

  const updateSubject = (updatedSubject: Subject) => {
    setSubjects(
      subjects.map((s) => (s.id === updatedSubject.id ? updatedSubject : s))
    );
  };

  const deleteSubject = (id: string) => {
    setSubjects(subjects.filter((s) => s.id !== id));
  };
  
  const overallPercentage = useMemo(() => {
    if (subjects.length === 0) return 0;
    const totalAttended = subjects.reduce((sum, s) => sum + s.attended, 0);
    const totalHeld = subjects.reduce((sum, s) => sum + s.total, 0);
    if (totalHeld === 0) return 100;
    return (totalAttended / totalHeld) * 100;
  }, [subjects]);

  if (loading || !user) {
    return (
        <div className="flex h-screen items-center justify-center">
            <p>Loading...</p>
        </div>
    );
  }

  return (
    <main className="min-h-screen w-full bg-background p-4 sm:p-6 md:p-8">
      <div className="max-w-6xl mx-auto">
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
             <BookOpen className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              Attendance Guardian
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <AddSubjectDialog onAddSubject={addSubject} />
            <Button variant="ghost" asChild>
                <Link href="/profile">
                    <UserIcon className="mr-2 h-4 w-4" /> Profile
                </Link>
            </Button>
            <Button variant="ghost" onClick={logout}>
                <LogOut className="mr-2 h-4 w-4" /> Logout
            </Button>
          </div>
        </header>

        <section className="mb-8">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Overall Attendance Status</span>
                <span 
                  className={`text-2xl font-bold ${overallPercentage >= 80 ? 'text-success' : 'text-destructive'}`}
                >
                  {overallPercentage.toFixed(1)}%
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Progress
                value={overallPercentage}
                style={{
                  "--primary-color": `hsl(var(--${
                    overallPercentage >= 80 ? "success" : "destructive"
                  }))`,
                } as React.CSSProperties}
                className="h-4 [&>div]:bg-[var(--primary-color)]"
              />
               <div className="mt-2 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                {overallPercentage >= 80 ? (
                  <>
                    <Smile className="h-4 w-4 text-success" />
                    <span>Great job! You're on track.</span>
                  </>
                ) : (
                  <>
                    <Frown className="h-4 w-4 text-destructive" />
                    <span>You need to catch up. Keep going!</span>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">My Subjects</h2>
          {subjects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {subjects.map((subject) => (
                <SubjectCard
                  key={subject.id}
                  subject={subject}
                  onUpdate={updateSubject}
                  onDelete={deleteSubject}
                />
              ))}
            </div>
          ) : (
             <div className="text-center py-16 border-2 border-dashed rounded-lg">
                <p className="text-muted-foreground">No subjects added yet.</p>
                <p className="text-muted-foreground">Click "Add Subject" to get started.</p>
              </div>
          )}
        </section>
      </div>
    </main>
  );
}
