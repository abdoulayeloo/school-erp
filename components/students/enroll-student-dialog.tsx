"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { PlusCircle, User, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
} from "@/components/ui/dialog";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Gender } from "@/lib/constants/academic";
import { enrollStudentAction } from "@/lib/actions/students";
import { Separator } from "@/components/ui/separator";

const enrollmentSchema = z.object({
    firstName: z.string().min(2, "Prénom requis"),
    lastName: z.string().min(2, "Nom requis"),
    classId: z.string().min(1, "Veuillez choisir une classe"),
    dateOfBirth: z.string().min(1, "Date de naissance requise"),
    gender: z.nativeEnum(Gender),
    address: z.string().optional(),

    // Tutor
    tutorFirstName: z.string().min(2, "Prénom requis"),
    tutorLastName: z.string().min(2, "Nom requis"),
    tutorPhone: z.string().min(9, "Téléphone requis"),
    tutorEmail: z.string().email().optional().or(z.literal("")),
});

type EnrollmentValues = z.infer<typeof enrollmentSchema>;

interface EnrollStudentDialogProps {
    schoolId: string;
    classes: { id: string; name: string; level: string }[];
}

export function EnrollStudentDialog({ schoolId, classes }: EnrollStudentDialogProps) {
    const [open, setOpen] = useState(false);
    const [isPending, setIsPending] = useState(false);

    const form = useForm<EnrollmentValues>({
        resolver: zodResolver(enrollmentSchema),
        defaultValues: {
            firstName: "",
            lastName: "",
            classId: "",
            dateOfBirth: "",
            gender: Gender.MALE,
            address: "",
            tutorFirstName: "",
            tutorLastName: "",
            tutorPhone: "",
            tutorEmail: "",
        },
    });

    const onSubmit = async (values: EnrollmentValues) => {
        setIsPending(true);
        try {
            const result = await enrollStudentAction({
                schoolId,
                classId: values.classId,
                firstName: values.firstName,
                lastName: values.lastName,
                dateOfBirth: values.dateOfBirth,
                gender: values.gender,
                address: values.address,
                tutor: {
                    firstName: values.tutorFirstName,
                    lastName: values.tutorLastName,
                    phone: values.tutorPhone,
                    email: values.tutorEmail,
                },
            });

            if (result.success) {
                toast.success("Élève inscrit avec succès");
                setOpen(false);
                form.reset();
            } else {
                toast.error(result.error);
            }
        } catch (error) {
            toast.error("Une erreur est survenue");
        } finally {
            setIsPending(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="flex items-center gap-2">
                    <PlusCircle className="h-4 w-4" />
                    Inscrire un élève
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Inscription Élève</DialogTitle>
                    <DialogDescription>
                        Remplissez les informations de l'élève et de son tuteur.
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        {/* STUDENT SECTION */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-2 text-primary font-semibold">
                                <User className="h-4 w-4" />
                                <span>Informations de l'Élève</span>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="firstName"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Prénom</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Ex: Moussa" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="lastName"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Nom</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Ex: Diop" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="dateOfBirth"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Date de naissance</FormLabel>
                                            <FormControl>
                                                <Input type="date" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="gender"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Genre</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Genre" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value={Gender.MALE}>Masculin</SelectItem>
                                                    <SelectItem value={Gender.FEMALE}>Féminin</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <FormField
                                control={form.control}
                                name="classId"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Classe d'affectation</FormLabel>
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Choisir une classe" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {classes.map((cls) => (
                                                    <SelectItem key={cls.id} value={cls.id}>
                                                        {cls.level} - {cls.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <Separator />

                        {/* TUTOR SECTION */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-2 text-primary font-semibold">
                                <Users className="h-4 w-4" />
                                <span>Informations du Tuteur / Parent</span>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="tutorFirstName"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Prénom Tuteur</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Prénom" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="tutorLastName"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Nom Tuteur</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Nom" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="tutorPhone"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Téléphone (SMS)</FormLabel>
                                            <FormControl>
                                                <Input placeholder="77..." {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="tutorEmail"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Email (Optionnel)</FormLabel>
                                            <FormControl>
                                                <Input placeholder="parent@mail.sn" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </div>

                        <DialogFooter>
                            <Button type="submit" className="w-full" disabled={isPending}>
                                {isPending ? "Inscription..." : "Valider l'inscription"}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
