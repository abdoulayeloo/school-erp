"use client";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { deleteClassAction } from "@/lib/actions/classes";
import { toast } from "sonner";

interface ClassType {
    id: string;
    name: string;
    level: string;
    capacity: number;
    schoolId: string;
    _count?: {
        students: number;
    };
}

interface ClassesListProps {
    classes: ClassType[];
}

export function ClassesList({ classes }: ClassesListProps) {
    const handleDelete = async (classId: string, schoolId: string) => {
        if (!confirm("Voulez-vous vraiment supprimer cette classe ?")) return;

        const result = await deleteClassAction(classId, schoolId);
        if (result.success) {
            toast.success("Classe supprimée");
        } else {
            toast.error(result.error);
        }
    };

    if (classes.length === 0) {
        return (
            <div className="text-center py-10 border rounded-lg bg-muted/20">
                <p className="text-muted-foreground">Aucune classe configurée.</p>
            </div>
        );
    }

    return (
        <div className="border rounded-md">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Niveau</TableHead>
                        <TableHead>Nom</TableHead>
                        <TableHead>Effectif / Capacité</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {classes.map((cls) => (
                        <TableRow key={cls.id}>
                            <TableCell className="font-medium">{cls.level}</TableCell>
                            <TableCell>{cls.name}</TableCell>
                            <TableCell>
                                {cls._count?.students || 0} / {cls.capacity}
                            </TableCell>
                            <TableCell className="text-right">
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => handleDelete(cls.id, cls.schoolId)}
                                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
