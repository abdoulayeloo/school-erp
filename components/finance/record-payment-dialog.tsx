"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Receipt } from "lucide-react";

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
import { PaymentMethod } from "@/lib/constants/academic";
import { recordPaymentAction } from "@/lib/actions/finance";

const paymentSchema = z.object({
    studentId: z.string().min(1, "Veuillez choisir un élève"),
    amount: z.string().refine((v) => !isNaN(parseInt(v, 10)), "Montant invalide"),
    method: z.nativeEnum(PaymentMethod),
    reference: z.string().min(1, "La référence est requise (N° de reçu)"),
    transactionId: z.string().optional(),
});

type PaymentValues = z.infer<typeof paymentSchema>;

interface RecordPaymentDialogProps {
    schoolId: string;
    students: { id: string; firstName: string; lastName: string; matricule: string }[];
}

export function RecordPaymentDialog({ schoolId, students }: RecordPaymentDialogProps) {
    const [open, setOpen] = useState(false);
    const [isPending, setIsPending] = useState(false);

    const form = useForm<PaymentValues>({
        resolver: zodResolver(paymentSchema),
        defaultValues: {
            studentId: "",
            amount: "0" as any,
            method: PaymentMethod.CASH,
            reference: `REC-${Date.now().toString().slice(-6)}`,
            transactionId: "",
        },
    });

    const onSubmit = async (values: PaymentValues) => {
        setIsPending(true);
        try {
            const result = await recordPaymentAction({
                ...values,
                amount: parseInt(values.amount, 10),
                schoolId,
            });

            if (result.success) {
                toast.success("Paiement enregistré avec succès");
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
                <Button className="w-full justify-start gap-2" variant="outline">
                    <Receipt className="h-4 w-4" /> Enregistrer un paiement
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Encaisser un Paiement</DialogTitle>
                    <DialogDescription>
                        Enregistrez un versement effectué par un parent d'élève.
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="studentId"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Élève</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Sélectionner l'élève" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {students.map((s) => (
                                                <SelectItem key={s.id} value={s.id}>
                                                    {s.firstName} {s.lastName} ({s.matricule})
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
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
                                name="method"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Mode</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Choisir" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value={PaymentMethod.CASH}>Espèces</SelectItem>
                                                <SelectItem value={PaymentMethod.WAVE}>Wave</SelectItem>
                                                <SelectItem value={PaymentMethod.ORANGE_MONEY}>Orange Money</SelectItem>
                                                <SelectItem value={PaymentMethod.BANK_TRANSFER}>Virement</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                        <FormField
                            control={form.control}
                            name="reference"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>N° de Reçu (Unique)</FormLabel>
                                    <FormControl>
                                        <Input {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="transactionId"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>ID Transaction (Wave/OM)</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Optionnel" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <DialogFooter>
                            <Button type="submit" className="w-full" disabled={isPending}>
                                {isPending ? "Traitement..." : "Confirmer le paiement"}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
