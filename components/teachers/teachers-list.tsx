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
import { Badge } from "@/components/ui/badge";
import { Trash2, Mail, Phone, MoreHorizontal, UserCheck } from "lucide-react";
import { deleteTeacherAction, reactivateTeacherAction } from "@/lib/actions/staff";
import { toast } from "sonner";
import { useState } from "react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface TeachersListProps {
    teachers: any[];
    schoolId: string;
}

export function TeachersList({ teachers, schoolId }: TeachersListProps) {
    const [isPending, setIsPending] = useState<string | null>(null);

    const onDelete = async (userId: string) => {
        if (!confirm("Voulez-vous vraiment désactiver ce professeur ?")) return;

        setIsPending(userId);
        try {
            const result = await deleteTeacherAction(userId, schoolId);
            if (result.success) {
                toast.success("Professeur désactivé");
            } else {
                toast.error(result.error);
            }
        } catch (error) {
            toast.error("Une erreur est survenue");
        } finally {
            setIsPending(null);
        }
    };

    const onReactivate = async (userId: string) => {
        setIsPending(userId);
        try {
            const result = await reactivateTeacherAction(userId, schoolId);
            if (result.success) {
                toast.success("Professeur réactivé");
            } else {
                toast.error(result.error);
            }
        } catch (error) {
            toast.error("Une erreur est survenue");
        } finally {
            setIsPending(null);
        }
    };

    if (teachers.length === 0) {
        return (
            <div className="text-center py-20 border-2 border-dashed rounded-lg">
                <p className="text-muted-foreground">Aucun professeur enregistré pour le moment.</p>
            </div>
        );
    }

    return (
        <div className="border rounded-md">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Nom Complet</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Statut</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {teachers.map((teacher) => (
                        <TableRow key={teacher.id}>
                            <TableCell className="font-medium">
                                {teacher.firstName} {teacher.lastName}
                            </TableCell>
                            <TableCell>
                                <div className="flex flex-col gap-1 text-xs">
                                    <div className="flex items-center gap-2">
                                        <Mail className="h-3 w-3 text-muted-foreground" />
                                        {teacher.email}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Phone className="h-3 w-3 text-muted-foreground" />
                                        {teacher.phone}
                                    </div>
                                </div>
                            </TableCell>
                            <TableCell>
                                <Badge variant={teacher.isActive ? "default" : "secondary"}>
                                    {teacher.isActive ? "Actif" : "Inactif"}
                                </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" className="h-8 w-8 p-0">
                                            <MoreHorizontal className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        {teacher.isActive ? (
                                            <DropdownMenuItem
                                                className="text-destructive focus:text-destructive"
                                                disabled={isPending === teacher.id}
                                                onClick={() => onDelete(teacher.id)}
                                            >
                                                <Trash2 className="h-4 w-4 mr-2" />
                                                Désactiver
                                            </DropdownMenuItem>
                                        ) : (
                                            <DropdownMenuItem
                                                className="text-emerald-600 focus:text-emerald-600"
                                                disabled={isPending === teacher.id}
                                                onClick={() => onReactivate(teacher.id)}
                                            >
                                                <UserCheck className="h-4 w-4 mr-2" />
                                                Réactiver
                                            </DropdownMenuItem>
                                        )}
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
