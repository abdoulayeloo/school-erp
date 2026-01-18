"use server";

import { revalidatePath } from "next/cache";
import { createSchoolYear, createTerm, createHoliday } from "@/lib/services/calendar";
import { z } from "zod";

const SchoolYearSchema = z.object({
    schoolId: z.string().min(1),
    name: z.string().min(4),
    startDate: z.string().transform(s => new Date(s)),
    endDate: z.string().transform(s => new Date(s)),
    isCurrent: z.boolean().default(false),
});

const TermSchema = z.object({
    schoolYearId: z.string().min(1),
    name: z.string().min(2),
    startDate: z.string().transform(s => new Date(s)),
    endDate: z.string().transform(s => new Date(s)),
});

export async function createSchoolYearAction(data: any) {
    const validated = SchoolYearSchema.safeParse(data);
    if (!validated.success) return { success: false, error: "Données invalides" };

    try {
        await createSchoolYear(validated.data);
        revalidatePath("/[schoolSlug]/dashboard/timetable");
        return { success: true };
    } catch (error) {
        return { success: false, error: "Erreur lors de la création de l'année scolaire." };
    }
}

export async function createTermAction(data: any) {
    const validated = TermSchema.safeParse(data);
    if (!validated.success) return { success: false, error: "Données invalides" };

    try {
        await createTerm(validated.data);
        revalidatePath("/[schoolSlug]/dashboard/timetable");
        return { success: true };
    } catch (error) {
        return { success: false, error: "Erreur lors de la création du trimestre." };
    }
}
