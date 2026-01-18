"use client";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { MoreHorizontal, Wallet } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface StudentListProps {
    students: any[];
}

export function StudentList({ students }: StudentListProps) {
    if (students.length === 0) {
        return (
            <div className="text-center py-20 border-2 border-dashed rounded-lg">
                <p className="text-muted-foreground">Aucun élève inscrit pour le moment.</p>
            </div>
        );
    }

    return (
        <div className="border rounded-md">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Matricule</TableHead>
                        <TableHead>Nom Complet</TableHead>
                        <TableHead>Classe</TableHead>
                        <TableHead>Tuteur</TableHead>
                        <TableHead>Date d'Inscr.</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {students.map((student) => (
                        <TableRow key={student.id}>
                            <TableCell className="font-mono text-xs">
                                <Badge variant="outline">{student.matricule}</Badge>
                            </TableCell>
                            <TableCell className="font-medium">
                                {student.firstName} {student.lastName}
                            </TableCell>
                            <TableCell>
                                {student.class ? (
                                    <Badge variant="secondary">
                                        {student.class.level} {student.class.name}
                                    </Badge>
                                ) : (
                                    <span className="text-muted-foreground italic text-xs">Non assigné</span>
                                )}
                            </TableCell>
                            <TableCell className="text-sm">
                                {student.tutor ? (
                                    <div>
                                        <p>{student.tutor.firstName} {student.tutor.lastName}</p>
                                        <p className="text-xs text-muted-foreground">{student.tutor.phone}</p>
                                    </div>
                                ) : (
                                    "-"
                                )}
                            </TableCell>
                            <TableCell className="text-sm">
                                {format(new Date(student.enrolledAt), "dd MMM yyyy", { locale: fr })}
                            </TableCell>
                            <TableCell className="text-right">
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" className="h-8 w-8 p-0">
                                            <MoreHorizontal className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <Link href={`/dashboard/students/${student.id}/finance`}>
                                            <DropdownMenuItem className="cursor-pointer">
                                                <Wallet className="mr-2 h-4 w-4" />
                                                État de compte
                                            </DropdownMenuItem>
                                        </Link>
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
