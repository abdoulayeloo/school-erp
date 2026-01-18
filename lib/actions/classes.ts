"use server";

import { revalidatePath } from "next/cache";
import { createClass, deleteClass } from "@/lib/services/classes";
import { z } from "zod";

const CreateClassSchema = z.object({
    schoolId: z.string().min(1, "ID École requis"),
    name: z.string().min(2, "Nom de la classe requis (ex: 6ème A)"),
    level: z.string().min(1, "Niveau requis"),
    capacity: z.number().int().min(1).max(100).optional().default(30),
});

export async function createClassAction(formData: z.infer<typeof CreateClassSchema>) {
    // In a real auth scenario, we would verify schoolId from the session
    const validated = CreateClassSchema.safeParse(formData);

    if (!validated.success) {
        return { success: false, error: "Données invalides", issues: validated.error.issues };
    }

    try {
        await createClass(validated.data);
        revalidatePath("/[schoolSlug]/dashboard/classes");
        return { success: true };
    } catch (error: any) {
        return { success: false, error: error.message || "Erreur lors de la création" };
    }
}

export async function deleteClassAction(classId: string, schoolId: string) {
    try {
        await deleteClass(classId, schoolId);
        revalidatePath("/[schoolSlug]/dashboard/classes");
        return { success: true };
    } catch (error: any) {
        return { success: false, error: "Impossible de supprimer la classe" };
    }
}
