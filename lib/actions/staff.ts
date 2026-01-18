"use server";

import { revalidatePath } from "next/cache";
import { createTeacher, deactivateTeacher, reactivateTeacher } from "@/lib/services/staff";
import { z } from "zod";

const TeacherSchema = z.object({
    firstName: z.string().min(2, "Prénom requis"),
    lastName: z.string().min(2, "Nom requis"),
    email: z.string().email("Email invalide"),
    phone: z.string().min(9, "Téléphone requis"),
    schoolId: z.string().min(1),
});

export async function createTeacherAction(data: any) {
    const validated = TeacherSchema.safeParse(data);

    if (!validated.success) {
        return {
            success: false,
            error: "Données invalides",
            issues: validated.error.issues,
        };
    }

    try {
        await createTeacher(validated.data);
        revalidatePath("/[schoolSlug]/dashboard/teachers");
        revalidatePath("/[schoolSlug]/dashboard"); // Update stats
        return { success: true };
    } catch (error: any) {
        console.error("Teacher Creation Error:", error);
        if (error.code === 'P2002') {
            return {
                success: false,
                error: "Un utilisateur avec cet email existe déjà.",
            };
        }
        return {
            success: false,
            error: "Une erreur est survenue lors de la création du professeur.",
        };
    }
}

export async function deleteTeacherAction(userId: string, schoolId: string) {
    try {
        await deactivateTeacher(userId, schoolId);
        revalidatePath("/[schoolSlug]/dashboard/teachers");
        revalidatePath("/[schoolSlug]/dashboard");
        return { success: true };
    } catch (error) {
        return {
            success: false,
            error: "Erreur lors de la désactivation du professeur.",
        };
    }
}

export async function reactivateTeacherAction(userId: string, schoolId: string) {
    try {
        await reactivateTeacher(userId, schoolId);
        revalidatePath("/[schoolSlug]/dashboard/teachers");
        revalidatePath("/[schoolSlug]/dashboard");
        return { success: true };
    } catch (error) {
        return {
            success: false,
            error: "Erreur lors de la réactivation du professeur.",
        };
    }
}
