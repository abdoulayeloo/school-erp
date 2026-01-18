"use client";

import { useState, useEffect } from "react";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { saveGradesAction } from "@/lib/actions/grades";

interface Student {
    id: string;
    matricule: string;
    firstName: string;
    lastName: string;
}

interface Grade {
    studentId: string;
    score: number;
    comment?: string;
}

interface GradeEntryGridProps {
    evaluation: {
        id: string;
        title: string;
        maxScore: number;
    };
    students: Student[];
    existingGrades: Grade[];
}

export function GradeEntryGrid({
    evaluation,
    students,
    existingGrades,
}: GradeEntryGridProps) {
    // Local state to manage inputs
    const [grades, setGrades] = useState<Record<string, string>>({});
    const [comments, setComments] = useState<Record<string, string>>({});
    const [isSaving, setIsSaving] = useState(false);

    // Initialize state with existing grades
    useEffect(() => {
        const initialGrades: Record<string, string> = {};
        const initialComments: Record<string, string> = {};

        students.forEach((student) => {
            const existing = existingGrades.find((g) => g.studentId === student.id);
            if (existing) {
                initialGrades[student.id] = existing.score.toString();
                if (existing.comment) {
                    initialComments[student.id] = existing.comment;
                }
            }
        });

        setGrades(initialGrades);
        setComments(initialComments);
    }, [students, existingGrades]);

    const handleScoreChange = (studentId: string, value: string) => {
        setGrades((prev) => ({ ...prev, [studentId]: value }));
    };

    const handleCommentChange = (studentId: string, value: string) => {
        setComments((prev) => ({ ...prev, [studentId]: value }));
    };

    const handleSave = async () => {
        setIsSaving(true);
        const gradesToSave: Grade[] = [];

        // Basic validation
        let hasError = false;

        for (const student of students) {
            const scoreStr = grades[student.id];
            if (scoreStr !== undefined && scoreStr !== "") {
                const score = parseFloat(scoreStr);
                if (isNaN(score) || score < 0 || score > evaluation.maxScore) {
                    toast.error(
                        `Note invalide pour ${student.firstName} ${student.lastName} (Max: ${evaluation.maxScore})`
                    );
                    hasError = true;
                    // continue to check others? Or stop. Let's stop to force fix.
                    setIsSaving(false);
                    return;
                }

                gradesToSave.push({
                    studentId: student.id,
                    score,
                    comment: comments[student.id],
                });
            }
        }

        if (gradesToSave.length === 0 && !hasError) {
            toast.info("Aucune note à enregistrer");
            setIsSaving(false);
            return;
        }

        try {
            const result = await saveGradesAction({
                evaluationId: evaluation.id,
                grades: gradesToSave,
            });

            if (result?.data) {
                toast.success("Notes enregistrées avec succès");
            } else {
                toast.error("Erreur lors de l'enregistrement");
            }
        } catch (error) {
            toast.error("Erreur inattendue");
            console.error(error);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="font-medium text-lg">{evaluation.title}</h3>
                    <p className="text-sm text-muted-foreground">Note sur {evaluation.maxScore}</p>
                </div>
                <Button onClick={handleSave} disabled={isSaving}>
                    {isSaving ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                        <Save className="mr-2 h-4 w-4" />
                    )}
                    Enregistrer
                </Button>
            </div>

            <div className="border rounded-md">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[100px]">Matricule</TableHead>
                            <TableHead>Nom complet</TableHead>
                            <TableHead className="w-[150px]">Note (/{evaluation.maxScore})</TableHead>
                            <TableHead>Appréciation</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {students.map((student) => (
                            <TableRow key={student.id}>
                                <TableCell className="font-medium">{student.matricule}</TableCell>
                                <TableCell>
                                    {student.firstName} {student.lastName}
                                </TableCell>
                                <TableCell>
                                    <Input
                                        type="number"
                                        min="0"
                                        max={evaluation.maxScore}
                                        step="0.01" // Allow decimals
                                        value={grades[student.id] || ""}
                                        onChange={(e) => handleScoreChange(student.id, e.target.value)}
                                        className="w-24"
                                        placeholder="-"
                                    />
                                </TableCell>
                                <TableCell>
                                    <Input
                                        value={comments[student.id] || ""}
                                        onChange={(e) => handleCommentChange(student.id, e.target.value)}
                                        placeholder="Très bien..."
                                    />
                                </TableCell>
                            </TableRow>
                        ))}
                        {students.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={4} className="text-center h-24 text-muted-foreground">
                                    Aucun élève dans cette classe.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
