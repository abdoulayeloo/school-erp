import { getSchoolClasses } from "@/lib/services/classes";
import { ClassesList } from "@/components/classes/classes-list";
import { CreateClassDialog } from "@/components/classes/create-class-dialog";
import { prisma } from "@/lib/prisma";
import { SchoolCycle } from "@/lib/constants/academic";
import { getSchoolBySlug } from "@/lib/services/schools";
import { redirect } from "next/navigation";

export default async function ClassesPage({
    params,
}: {
    params: Promise<{ schoolSlug: string }>;
}) {
    const { schoolSlug } = await params;
    const school = await getSchoolBySlug(schoolSlug);

    if (!school) redirect("/login");

    const classes = await getSchoolClasses(school.id);

    return (
        <div className="p-8 space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Gestion des Classes</h2>
                    <p className="text-muted-foreground">
                        Configurez les sections et niveaux de votre établissement.
                    </p>
                </div>
                <CreateClassDialog schoolId={school.id} schoolCycle={school.cycle as unknown as SchoolCycle} />
            </div>

            <ClassesList classes={classes} />
        </div>
    );
}
