import { prisma } from "@/lib/prisma";
import { getSchoolStudents } from "@/lib/services/students";
import { getSchoolClasses } from "@/lib/services/classes";
import { StudentList } from "@/components/students/student-list";
import { EnrollStudentDialog } from "@/components/students/enroll-student-dialog";
import { getSchoolBySlug } from "@/lib/services/schools";
import { redirect } from "next/navigation";

export default async function StudentsPage({
    params,
}: {
    params: Promise<{ schoolSlug: string }>;
}) {
    const { schoolSlug } = await params;

    // Get school by slug
    const school = await getSchoolBySlug(schoolSlug);

    if (!school) redirect("/login");

    const [students, classes] = await Promise.all([
        getSchoolStudents(school.id),
        getSchoolClasses(school.id),
    ]);

    return (
        <div className="p-8 space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Répertoire des Élèves</h2>
                    <p className="text-muted-foreground">
                        Gérez les inscriptions et les dossiers scolaires.
                    </p>
                </div>
                <EnrollStudentDialog schoolId={school.id} classes={classes} />
            </div>

            <StudentList students={students} />
        </div>
    );
}
