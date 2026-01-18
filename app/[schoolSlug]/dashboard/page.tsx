import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GraduationCap, School, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSchoolBySlug } from "@/lib/services/schools";
import { redirect } from "next/navigation";

export default async function DashboardPage({
    params,
}: {
    params: Promise<{ schoolSlug: string }>;
}) {
    const { schoolSlug } = await params;

    // Fetch real stats
    const school = await getSchoolBySlug(schoolSlug);

    if (!school) redirect("/login");

    const [studentCount, classCount, teacherCount] = await Promise.all([
        prisma.student.count({ where: { schoolId: school.id } }),
        prisma.class.count({ where: { schoolId: school.id } }),
        prisma.user.count({ where: { schoolId: school.id, role: "TEACHER" } }),
    ]);
    return (
        <div className="p-8 space-y-8">
            <h2 className="text-3xl font-bold tracking-tight">Tableau de bord</h2>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total Élèves
                        </CardTitle>
                        <GraduationCap className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{studentCount}</div>
                        <p className="text-xs text-muted-foreground">
                            Élèves inscrits
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Classes Actives
                        </CardTitle>
                        <School className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{classCount}</div>
                        <p className="text-xs text-muted-foreground">
                            Sections configurées
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Professeurs
                        </CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{teacherCount}</div>
                        <p className="text-xs text-muted-foreground">
                            Corps enseignant
                        </p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
