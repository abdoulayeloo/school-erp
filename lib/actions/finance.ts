"use server";

import { revalidatePath } from "next/cache";
import { createFee, recordPayment } from "@/lib/services/finance";
import { z } from "zod";
import { FeeType, PaymentMethod, SchoolCycle } from "@/lib/constants/academic";

const FeeSchema = z.object({
    schoolId: z.string().min(1),
    name: z.string().min(2, "Nom du frais requis"),
    amount: z.number().positive("Montant invalide"),
    type: z.nativeEnum(FeeType),
    cycle: z.nativeEnum(SchoolCycle).optional(),
    level: z.string().optional(),
});

const PaymentSchema = z.object({
    schoolId: z.string().min(1),
    studentId: z.string().min(1),
    amount: z.number().positive("Montant invalide"),
    method: z.nativeEnum(PaymentMethod),
    reference: z.string().min(1, "Référence requise"),
    studentFeeId: z.string().optional(),
    transactionId: z.string().optional(),
});

export async function createFeeAction(data: any) {
    const validated = FeeSchema.safeParse(data);

    if (!validated.success) {
        return {
            success: false,
            error: "Données invalides",
            issues: validated.error.issues,
        };
    }

    try {
        await createFee(validated.data);
        revalidatePath("/[schoolSlug]/dashboard/finance");
        return { success: true };
    } catch (error) {
        return {
            success: false,
            error: "Erreur lors de la création du frais.",
        };
    }
}

export async function recordPaymentAction(data: any) {
    const validated = PaymentSchema.safeParse(data);

    if (!validated.success) {
        return {
            success: false,
            error: "Données de paiement invalides",
            issues: validated.error.issues,
        };
    }

    try {
        await recordPayment(validated.data);
        revalidatePath("/[schoolSlug]/dashboard/finance");
        revalidatePath("/[schoolSlug]/dashboard/students");
        return { success: true };
    } catch (error: any) {
        if (error.code === 'P2002') {
            return {
                success: false,
                error: "Cette référence de paiement existe déjà.",
            };
        }
        return {
            success: false,
            error: "Erreur lors de l'enregistrement du paiement.",
        };
    }
}
