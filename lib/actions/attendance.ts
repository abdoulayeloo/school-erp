"use server";

import { revalidatePath } from "next/cache";
import { markAttendance, getClassAttendance } from "@/lib/services/attendance";
import { getClassStudents } from "@/lib/services/students";
import { AttendanceStatus } from "@/app/generated/prisma";
import { z } from "zod";

const AttendanceSchema = z.object({
    studentId: z.string().min(1),
    status: z.nativeEnum(AttendanceStatus),
    date: z.string().optional().transform(s => s ? new Date(s) : undefined),
    slotId: z.string().optional(),
    comment: z.string().optional(),
});

export async function markAttendanceAction(data: any) {
    const validated = AttendanceSchema.safeParse(data);

    if (!validated.success) {
        return {
            success: false,
            error: "Données invalides",
            issues: validated.error.issues,
        };
    }

    try {
        await markAttendance(validated.data);
        revalidatePath("/[schoolSlug]/dashboard/students");
        return { success: true };
    } catch (error) {
        console.error("Attendance Error:", error);
        return {
            success: false,
            error: "Erreur lors de l'enregistrement de la présence.",
        };
    }
}

export async function getAttendanceDataAction(classId: string, date: string) {
    try {
        const parsedDate = new Date(date);
        const students = await getClassStudents(classId);
        const attendance = await getClassAttendance(classId, parsedDate);

        return {
            success: true,
            students,
            attendance,
        };
    } catch (error) {
        console.error("Fetch Attendance Error:", error);
        return { success: false, error: "Erreur lors de la récupération des données de présence." };
    }
}
