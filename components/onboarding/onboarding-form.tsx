"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { SchoolCycle } from "@/app/generated/prisma";
import { submitOnboarding } from "@/lib/actions/onboarding";

// Replicate schema for client-side validation
// Ideally this should be shared from a separate types file to avoid duplication
const OnboardingSchema = z.object({
    schoolName: z.string().min(2, "Le nom de l'école est requis"),
    schoolAddress: z.string().min(5, "L'adresse est requise"),
    schoolPhone: z.string().min(9, "Le téléphone est requis"),
    schoolEmail: z.email("Email invalide"),
    schoolCycle: z.enum(SchoolCycle, {
        message: "Cycle scolaire requis",
    }),

    adminFirstName: z.string().min(2, "Prénom requis"),
    adminLastName: z.string().min(2, "Nom requis"),
    adminPhone: z.string().min(9, "Téléphone administrateur requis"),
    adminEmail: z.email("Email administrateur requis"),
});

type OnboardingValues = z.infer<typeof OnboardingSchema>;

const STEPS = {
    SCHOOL_INFO: 0,
    ADMIN_PROFILE: 1,
};

export function OnboardingForm() {
    const [step, setStep] = useState(STEPS.SCHOOL_INFO);
    const [isPending, setIsPending] = useState(false);

    const form = useForm<OnboardingValues>({
        resolver: zodResolver(OnboardingSchema),
        defaultValues: {
            schoolName: "",
            schoolAddress: "",
            schoolPhone: "",
            schoolEmail: "",
            schoolCycle: "ELEMENTAIRE", // Default
            adminFirstName: "",
            adminLastName: "",
            adminPhone: "",
            adminEmail: "",
        },
        mode: "onChange",
    });

    const { trigger } = form;

    // Handle next step
    const handleNext = async () => {
        // Validate current step fields
        const schoolFields: (keyof OnboardingValues)[] = [
            "schoolName",
            "schoolAddress",
            "schoolPhone",
            "schoolEmail",
        ];

        // Trigger validation for specific fields
        const isValid = await trigger(schoolFields);

        if (isValid) {
            setStep(STEPS.ADMIN_PROFILE);
        }
    };

    const onSubmit = async (data: OnboardingValues) => {
        setIsPending(true);
        try {
            const result = await submitOnboarding(data);
            if (result && !result.success) {
                toast.error("Erreur", {
                    description: result.error as string,
                });
            }
            // If success, server action redirects, so no need for toast here ideally,
            // but good to safe guard.
        } catch (error) {
            toast.error("Erreur critique", {
                description: "Une erreur inattendue est survenue.",
            });
        } finally {
            setIsPending(false);
        }
    };

    return (
        <div className="w-full max-w-md mx-auto p-4 sm:p-0">
            <Card>
                <CardHeader>
                    <CardTitle>
                        {step === STEPS.SCHOOL_INFO ? "Informations École" : "Administrateur"}
                    </CardTitle>
                    <CardDescription>
                        {step === STEPS.SCHOOL_INFO
                            ? "Commencez par configurer votre établissement."
                            : "Créez votre compte administrateur principal."}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                            {/* STEP 1: SCHOOL INFO */}
                            {step === STEPS.SCHOOL_INFO && (
                                <>
                                    <FormField
                                        control={form.control}
                                        name="schoolName"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Nom de l'établissement</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="Ex: Groupe Scolaire Excellence" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="schoolAddress"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Adresse</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="Ex: Dakar, Quartier..." {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <FormField
                                            control={form.control}
                                            name="schoolPhone"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Téléphone</FormLabel>
                                                    <FormControl>
                                                        <Input placeholder="77 000 00 00" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        <FormField
                                            control={form.control}
                                            name="schoolEmail"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Email (Optionnel)</FormLabel>
                                                    <FormControl>
                                                        <Input placeholder="contact@ecole.sn" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>

                                    <FormField
                                        control={form.control}
                                        name="schoolCycle"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Cycle Principal</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Sélectionnez un cycle" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        {Object.values(SchoolCycle).map((cycle) => (
                                                            <SelectItem key={cycle} value={cycle}>
                                                                {cycle}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </>
                            )}

                            {/* STEP 2: ADMIN PROFILE */}
                            {step === STEPS.ADMIN_PROFILE && (
                                <>
                                    <div className="grid grid-cols-2 gap-4">
                                        <FormField
                                            control={form.control}
                                            name="adminFirstName"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Prénom</FormLabel>
                                                    <FormControl>
                                                        <Input placeholder="Moussa" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="adminLastName"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Nom</FormLabel>
                                                    <FormControl>
                                                        <Input placeholder="Diop" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>

                                    <FormField
                                        control={form.control}
                                        name="adminPhone"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Téléphone Mobile</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="77 123 45 67" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="adminEmail"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Email Connexion</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="admin@ecole.sn" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </>
                            )}

                            {/* ACTIONS */}
                            <div className="flex justify-between pt-4">
                                {step === STEPS.ADMIN_PROFILE && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setStep(STEPS.SCHOOL_INFO)}
                                    >
                                        Retour
                                    </Button>
                                )}

                                {step === STEPS.SCHOOL_INFO ? (
                                    <Button type="button" className="w-full" onClick={handleNext}>
                                        Suivant
                                    </Button>
                                ) : (
                                    <Button type="submit" className="ml-auto" disabled={isPending}>
                                        {isPending ? "Création..." : "Terminer"}
                                    </Button>
                                )}
                            </div>
                        </form>
                    </Form>
                </CardContent>
            </Card>
        </div>
    );
}
