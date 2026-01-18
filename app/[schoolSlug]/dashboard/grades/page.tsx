import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Metadata } from "next";

import { getSchoolBySlug } from "@/lib/services/schools";
import { getSchoolYears } from "@/lib/services/calendar";
import { getSchoolClasses } from "@/lib/services/classes";
import { getSchoolSubjects } from "@/lib/services/subjects";
import { GradeManagement } from "@/components/grades/grade-management";

export const metadata: Metadata = {
    title: "Gestion des Notes | School ERP",
    description: "Gérer les évaluations et les bulletins de notes",
};

export default async function GradesPage({
    params,
}: {
    params: Promise<{ schoolSlug: string }>;
}) {
    const { schoolSlug } = await params;
    const school = await getSchoolBySlug(schoolSlug);

    if (!school) redirect("/login");

    const [
        years,
        classes,
        subjects
    ] = await Promise.all([
        getSchoolYears(school.id),
        getSchoolClasses(school.id),
        getSchoolSubjects(school.id)
    ]);

    // Determine current year
    const currentYear = years?.find(y => y.isCurrent) || years?.[0];
    const terms = currentYear ? currentYear.terms : [];

    return (
        <div className="flex-1 space-y-4 p-8 pt-6">
            <div className="flex items-center justify-between space-y-2">
                <h2 className="text-3xl font-bold tracking-tight">Gestion des Notes</h2>
            </div>

            <Suspense fallback={<div>Chargement...</div>}>
                <GradeManagement
                    years={years || []}
                    terms={terms || []}
                    classes={classes || []}
                    subjects={subjects || []}
                    currentYearId={currentYear?.id}
                />
            </Suspense>
        </div>
    );
}
