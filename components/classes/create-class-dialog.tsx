"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { createClassAction } from "@/lib/actions/classes";
import { LEVELS_BY_CYCLE, SchoolCycle } from "@/lib/constants/academic";
import { toast } from "sonner";
import { PlusCircle } from "lucide-react";

interface CreateClassDialogProps {
    schoolId: string;
    schoolCycle: SchoolCycle;
}

export function CreateClassDialog({ schoolId, schoolCycle }: CreateClassDialogProps) {
    const [open, setOpen] = useState(false);
    const [name, setName] = useState("");
    const [level, setLevel] = useState("");
    const [capacity, setCapacity] = useState("30");
    const [isPending, setIsPending] = useState(false);

    const levels = LEVELS_BY_CYCLE[schoolCycle] || [];

    const handleCreate = async () => {
        if (!name || !level) {
            toast.error("Veuillez remplir tous les champs");
            return;
        }

        setIsPending(true);
        try {
            const result = await createClassAction({
                schoolId,
                name,
                level,
                capacity: parseInt(capacity),
            });

            if (result.success) {
                toast.success("Classe créée avec succès");
                setOpen(false);
                setName("");
                setLevel("");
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
                    Ajouter une classe
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Nouvelle Classe</DialogTitle>
                    <DialogDescription>
                        Créez une nouvelle section pour votre établissement.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                        <Label htmlFor="level">Niveau</Label>
                        <Select onValueChange={setLevel} value={level}>
                            <SelectTrigger id="level">
                                <SelectValue placeholder="Sélectionnez un niveau" />
                            </SelectTrigger>
                            <SelectContent>
                                {(levels as string[]).map((lvl: string) => (
                                    <SelectItem key={lvl} value={lvl}>
                                        {lvl}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="name">Nom de la classe</Label>
                        <Input
                            id="name"
                            placeholder="Ex: 6ème A, CP B"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="capacity">Capacité (Nb d'élèves)</Label>
                        <Input
                            id="capacity"
                            type="number"
                            value={capacity}
                            onChange={(e) => setCapacity(e.target.value)}
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)}>
                        Annuler
                    </Button>
                    <Button onClick={handleCreate} disabled={isPending}>
                        {isPending ? "Création..." : "Créer la classe"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
