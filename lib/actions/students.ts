"use server";

import { revalidatePath } from "next/cache";
import { enrollStudent } from "@/lib/services/students";
import { z } from "zod";
import { Gender } from "@/lib/constants/academic";

const StudentEnrollmentSchema = z.object({
    schoolId: z.string().min(1),
    classId: z.string().min(1, "Veuillez choisir une classe"),
    firstName: z.string().min(2, "Prénom requis"),
    lastName: z.string().min(2, "Nom requis"),
    dateOfBirth: z.string().transform((str) => new Date(str)),
    gender: z.nativeEnum(Gender),
    address: z.string().optional(),

    // Tutor info
    tutor: z.object({
        firstName: z.string().min(2, "Prénom du tuteur requis"),
        lastName: z.string().min(2, "Nom du tuteur requis"),
        phone: z.string().min(9, "Téléphone requis"),
        email: z.string().email().optional().or(z.literal("")),
        address: z.string().optional(),
    }).optional(),
});

export async function enrollStudentAction(data: any) {
    const validated = StudentEnrollmentSchema.safeParse(data);

    if (!validated.success) {
        return {
            success: false,
            error: "Données invalides",
            issues: validated.error.issues
        };
    }

    try {
        await enrollStudent({
            ...validated.data,
            // Clean up empty email to undefined
            tutor: validated.data.tutor ? {
                ...validated.data.tutor,
                email: validated.data.tutor.email || undefined
            } : undefined
        });

        revalidatePath("/[schoolSlug]/dashboard/students");
        revalidatePath("/[schoolSlug]/dashboard"); // Update stats
        return { success: true };
    } catch (error: any) {
        console.error("Enrollment Error:", error);
        return {
            success: false,
            error: error.message || "Erreur lors de l'inscription"
        };
    }
}
