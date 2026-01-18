"use server";

import { revalidatePath } from "next/cache";
import { createSubject } from "@/lib/services/attendance";
import { createTimetableSlot, deleteTimetableSlot } from "@/lib/services/timetable";
import { z } from "zod";

const SubjectSchema = z.object({
    schoolId: z.string().min(1),
    name: z.string().min(2, "Nom de matière requis"),
    code: z.string().optional(),
    coefficient: z.number().min(1).optional(),
});

const TimetableSlotSchema = z.object({
    dayOfWeek: z.number().min(1).max(6),
    startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Format HH:MM requis"),
    endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Format HH:MM requis"),
    classId: z.string().min(1),
    teacherId: z.string().min(1),
    subjectId: z.string().min(1),
});

export async function createSubjectAction(data: any) {
    const validated = SubjectSchema.safeParse(data);
    if (!validated.success) return { success: false, error: "Données invalides" };

    try {
        await createSubject(validated.data);
        revalidatePath("/[schoolSlug]/dashboard/timetable"); // TODO: create this page
        return { success: true };
    } catch (error) {
        return { success: false, error: "Erreur lors de la création de la matière." };
    }
}

export async function createTimetableSlotAction(data: any) {
    const validated = TimetableSlotSchema.safeParse(data);
    if (!validated.success) return { success: false, error: "Données invalides" };

    try {
        await createTimetableSlot(validated.data);
        revalidatePath("/[schoolSlug]/dashboard/timetable");
        return { success: true };
    } catch (error) {
        return { success: false, error: "Erreur lors de la création du créneau." };
    }
}

export async function deleteTimetableSlotAction(id: string) {
    try {
        await deleteTimetableSlot(id);
        revalidatePath("/[schoolSlug]/dashboard/timetable");
        return { success: true };
    } catch (error) {
        return { success: false, error: "Erreur lors de la suppression." };
    }
}
