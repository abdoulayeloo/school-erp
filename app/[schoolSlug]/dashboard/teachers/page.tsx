import { prisma } from "@/lib/prisma";
import { getSchoolTeachers } from "@/lib/services/staff";
import { TeachersList } from "@/components/teachers/teachers-list";
import { CreateTeacherDialog } from "@/components/teachers/create-teacher-dialog";
import { getSchoolBySlug } from "@/lib/services/schools";
import { redirect } from "next/navigation";

export default async function TeachersPage({
    params,
}: {
    params: Promise<{ schoolSlug: string }>;
}) {
    const { schoolSlug } = await params;

    // Get school by slug
    const school = await getSchoolBySlug(schoolSlug);

    if (!school) redirect("/login");

    const teachers = await getSchoolTeachers(school.id);

    return (
        <div className="p-8 space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Corps Enseignant</h2>
                    <p className="text-muted-foreground">
                        Gérez la liste de vos professeurs et leurs accès.
                    </p>
                </div>
                <CreateTeacherDialog schoolId={school.id} />
            </div>

            <TeachersList teachers={teachers} schoolId={school.id} />
        </div>
    );
}
