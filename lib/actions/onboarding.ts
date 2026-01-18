"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { SchoolCycle } from "@/lib/prisma";
import { createSchool } from "@/lib/services/schools";
import { createAdminUser } from "@/lib/services/users";

// Schema for the onboarding form
const OnboardingSchema = z.object({
    // School Info
    schoolName: z.string().min(2, "Le nom de l'école est requis"),
    schoolAddress: z.string().min(5, "L'adresse est requise"),
    schoolPhone: z.string().min(9, "Le téléphone est requis"),
    schoolEmail: z.email("Email invalide"),
    schoolCycle: z.enum(SchoolCycle, {
        message: "Cycle scolaire requis/invalide",
    }),

    // Admin Info
    adminFirstName: z.string().min(2, "Prénom requis"),
    adminLastName: z.string().min(2, "Nom requis"),
    adminPhone: z.string().min(9, "Téléphone administrateur requis"),
    adminEmail: z.string().email("Email administrateur requis"),
});

export type OnboardingData = z.infer<typeof OnboardingSchema>;

export async function submitOnboarding(data: OnboardingData) {
    // 1. Validate Input
    const result = OnboardingSchema.safeParse(data);

    if (!result.success) {
        return {
            success: false,
            error: "Validation failed",
            issues: result.error.issues,
        };
    }

    const {
        schoolName,
        schoolAddress,
        schoolPhone,
        schoolEmail,
        schoolCycle,
        adminFirstName,
        adminLastName,
        adminPhone,
        adminEmail,
    } = result.data;

    let school;

    try {
        // 2. Create School
        school = await createSchool({
            name: schoolName,
            address: schoolAddress,
            phone: schoolPhone,
            email: schoolEmail,
            cycle: schoolCycle,
        });

        // 3. Create Admin User linked to School
        await createAdminUser(
            {
                firstName: adminFirstName,
                lastName: adminLastName,
                phone: adminPhone,
                email: adminEmail,
            },
            school.id
        );

        // 4. Redirect to Dashboard (or Success Page)
        // NOTE: In a real app, we would establish the auth session here or assume it exists.
    } catch (error) {
        console.error("Onboarding Error:", error);
        return {
            success: false,
            error: "Une erreur est survenue lors de la création de l'école.",
        };
    }

    if (school) {
        redirect(`/${school.slug}/dashboard`);
    }
}
