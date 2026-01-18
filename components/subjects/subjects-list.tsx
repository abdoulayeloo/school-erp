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
import { BookOpen } from "lucide-react";

interface Subject {
    id: string;
    name: string;
    code: string | null;
    coefficient: number;
}

interface SubjectsListProps {
    subjects: Subject[];
}

export function SubjectsList({ subjects }: SubjectsListProps) {
    if (subjects.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground border rounded-lg border-dashed">
                <BookOpen className="h-8 w-8 mb-2 opacity-20" />
                <p>Aucune matière configurée.</p>
            </div>
        );
    }

    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Nom</TableHead>
                    <TableHead>Code</TableHead>
                    <TableHead>Coefficient</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {subjects.map((subject) => (
                    <TableRow key={subject.id}>
                        <TableCell className="font-medium">{subject.name}</TableCell>
                        <TableCell>
                            {subject.code ? (
                                <Badge variant="outline">{subject.code}</Badge>
                            ) : (
                                <span className="text-muted-foreground">-</span>
                            )}
                        </TableCell>
                        <TableCell>{subject.coefficient}</TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
}
