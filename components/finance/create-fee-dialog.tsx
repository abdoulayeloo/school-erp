"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { PlusCircle } from "lucide-react";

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
import { FeeType, SchoolCycle } from "@/lib/constants/academic";
import { createFeeAction } from "@/lib/actions/finance";

const feeSchema = z.object({
    name: z.string().min(2, "Nom requis"),
    amount: z.string().refine((v) => !isNaN(parseInt(v, 10)), "Montant invalide"),
    type: z.nativeEnum(FeeType),
    cycle: z.string().optional(),
});

type FeeValues = z.infer<typeof feeSchema>;

interface CreateFeeDialogProps {
    schoolId: string;
}

export function CreateFeeDialog({ schoolId }: CreateFeeDialogProps) {
    const [open, setOpen] = useState(false);
    const [isPending, setIsPending] = useState(false);

    const form = useForm<FeeValues>({
        resolver: zodResolver(feeSchema),
        defaultValues: {
            name: "",
            amount: "0" as any,
            type: FeeType.TUITION,
            cycle: "",
        },
    });

    const onSubmit = async (values: FeeValues) => {
        setIsPending(true);
        try {
            const result = await createFeeAction({
                ...values,
                amount: parseInt(values.amount, 10),
                schoolId,
                cycle: values.cycle || undefined,
            });

            if (result.success) {
                toast.success("Frais créé avec succès");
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
                    Nouveau Frais
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Créer un Frais</DialogTitle>
                    <DialogDescription>
                        Définissez un nouveau type de frais (Inscription, Mensualité, etc.)
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Nom du frais</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Ex: Mensualité Octobre 2024" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <div className="grid grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="amount"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Montant (FCFA)</FormLabel>
                                        <FormControl>
                                            <Input type="number" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="type"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Type</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Choisir" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value={FeeType.INSCRIPTION}>Inscription</SelectItem>
                                                <SelectItem value={FeeType.TUITION}>Scolarité</SelectItem>
                                                <SelectItem value={FeeType.TRANSPORT}>Transport</SelectItem>
                                                <SelectItem value={FeeType.CANTEEN}>Cantine</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                        <FormField
                            control={form.control}
                            name="cycle"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Cycle applicable (Optionnel)</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Tous les cycles" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="ALL">Tous</SelectItem>
                                            {Object.values(SchoolCycle).map((c) => (
                                                <SelectItem key={c} value={c}>
                                                    {c}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <DialogFooter>
                            <Button type="submit" className="w-full" disabled={isPending}>
                                {isPending ? "Création..." : "Enregistrer"}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
