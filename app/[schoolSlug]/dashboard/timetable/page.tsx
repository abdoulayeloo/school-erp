import { prisma } from "@/lib/prisma";
import { getSchoolSubjects } from "@/lib/services/subjects";
import { getSchoolTeachers } from "@/lib/services/staff";
import { getSchoolClasses } from "@/lib/services/classes";
import { TimetableGrid } from "@/components/timetable/timetable-grid";
import { CreateSubjectDialog } from "@/components/subjects/create-subject-dialog";
import { SubjectsList } from "@/components/subjects/subjects-list";
import { CreateTimetableSlotDialog } from "@/components/timetable/create-timetable-slot-dialog";
import { AttendanceManagement } from "@/components/attendance/attendance-management";
import { CalendarManagement } from "@/components/timetable/calendar-management";
import { getSchoolYears } from "@/lib/services/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, BookOpen, UserCheck, CalendarDays } from "lucide-react";
import { getSchoolBySlug } from "@/lib/services/schools";
import { redirect } from "next/navigation";

export default async function TimetablePage({
    params,
}: {
    params: Promise<{ schoolSlug: string }>;
}) {
    const { schoolSlug } = await params;
    const school = await getSchoolBySlug(schoolSlug);

    if (!school) redirect("/login");

    const subjects = await getSchoolSubjects(school.id);
    const teachers = await getSchoolTeachers(school.id);
    const classes = await getSchoolClasses(school.id);
    const years = await getSchoolYears(school.id);

    // Fetch all slots for the school for exploration (general view)
    const allSlots = await prisma.timetableSlot.findMany({
        where: { class: { schoolId: school.id } },
        include: {
            subject: true,
            teacher: { select: { firstName: true, lastName: true } },
            class: { select: { name: true } }
        }
    });

    return (
        <div className="p-8 space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Emploi du Temps & Matières</h2>
                    <p className="text-muted-foreground">
                        Gérez le programme académique et la planification hebdomadaire.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <CreateSubjectDialog schoolId={school.id} />
                    <CreateTimetableSlotDialog
                        classes={classes}
                        teachers={teachers}
                        subjects={subjects}
                    />
                </div>
            </div>

            <Tabs defaultValue="timetable" className="space-y-4">
                <TabsList className="bg-muted/50 p-1">
                    <TabsTrigger value="timetable" className="gap-2">
                        <Calendar className="h-4 w-4" />
                        Vue d'ensemble
                    </TabsTrigger>
                    <TabsTrigger value="subjects" className="gap-2">
                        <BookOpen className="h-4 w-4" />
                        Matières
                    </TabsTrigger>
                    <TabsTrigger value="attendance" className="gap-2">
                        <UserCheck className="h-4 w-4" />
                        Présences
                    </TabsTrigger>
                    <TabsTrigger value="calendar" className="gap-2">
                        <CalendarDays className="h-4 w-4" />
                        Calendrier
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="timetable" className="space-y-4">
                    <TimetableGrid slots={allSlots} />
                </TabsContent>

                <TabsContent value="subjects">
                    <Card>
                        <CardHeader>
                            <CardTitle>Liste des Matières</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <SubjectsList subjects={subjects} />
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="attendance">
                    <AttendanceManagement classes={classes} />
                </TabsContent>
                <TabsContent value="calendar">
                    <CalendarManagement schoolId={school.id} years={years} />
                </TabsContent>
            </Tabs>
        </div>
    );
}
