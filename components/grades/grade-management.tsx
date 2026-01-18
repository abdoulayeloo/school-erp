"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams, useParams } from "next/navigation";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Loader2, Calendar as CalendarIcon, FileSpreadsheet } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { EvaluationManager } from "@/components/grades/evaluation-manager";
import { GradeEntryGrid } from "@/components/grades/grade-entry-grid";
import { Button } from "@/components/ui/button";
import { getEvaluationsAction, getEvaluationDetailsAction } from "@/lib/actions/grades";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface GradeManagementProps {
    years: any[];
    terms: any[];
    classes: any[];
    subjects: any[];
    currentYearId?: string;
}

export function GradeManagement({
    years,
    terms,
    classes,
    subjects,
    currentYearId,
}: GradeManagementProps) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const params = useParams();
    const schoolSlug = params.schoolSlug as string;

    // State
    const [selectedTermId, setSelectedTermId] = useState<string>(searchParams.get("termId") || "");
    const [selectedClassId, setSelectedClassId] = useState<string>(searchParams.get("classId") || "");
    const [selectedSubjectId, setSelectedSubjectId] = useState<string>(searchParams.get("subjectId") || "");
    const [selectedEvaluationId, setSelectedEvaluationId] = useState<string>("");

    const handleFilterChange = (key: string, value: string) => {
        const urlParams = new URLSearchParams(searchParams);
        urlParams.set(key, value);

        if (key === 'classId') {
            setSelectedEvaluationId("");
        }

        router.replace(`/${schoolSlug}/dashboard/grades?${urlParams.toString()}`);

        if (key === 'termId') setSelectedTermId(value);
        if (key === 'classId') setSelectedClassId(value);
        if (key === 'subjectId') setSelectedSubjectId(value);
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Filtres</CardTitle>
                    <CardDescription>Sélectionnez la période, la classe et la matière.</CardDescription>
                </CardHeader>
                <CardContent className="grid md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                        <Label>Période</Label>
                        <Select value={selectedTermId} onValueChange={(val) => handleFilterChange("termId", val)}>
                            <SelectTrigger>
                                <SelectValue placeholder="Choisir..." />
                            </SelectTrigger>
                            <SelectContent>
                                {terms.map((t) => (
                                    <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Classe</Label>
                        <Select value={selectedClassId} onValueChange={(val) => handleFilterChange("classId", val)}>
                            <SelectTrigger>
                                <SelectValue placeholder="Choisir..." />
                            </SelectTrigger>
                            <SelectContent>
                                {classes.map((c) => (
                                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Matière</Label>
                        <Select value={selectedSubjectId} onValueChange={(val) => handleFilterChange("subjectId", val)}>
                            <SelectTrigger>
                                <SelectValue placeholder="Choisir..." />
                            </SelectTrigger>
                            <SelectContent>
                                {subjects.map((s) => (
                                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {selectedClassId && selectedSubjectId && selectedTermId && (
                <div className="grid md:grid-cols-12 gap-6 h-full items-start">
                    {/* Left Column: Evaluations List & Create */}
                    <div className="md:col-span-4 space-y-4">
                        <EvaluationManager
                            classes={classes.filter(c => c.id === selectedClassId)}
                            subjects={subjects.filter(s => s.id === selectedSubjectId)}
                            terms={terms.filter(t => t.id === selectedTermId)}
                        />

                        <EvaluationsList
                            classId={selectedClassId}
                            subjectId={selectedSubjectId}
                            termId={selectedTermId}
                            onSelect={(id) => setSelectedEvaluationId(id)}
                            selectedId={selectedEvaluationId}
                        />
                    </div>

                    {/* Right Column: Grades Grid */}
                    <div className="md:col-span-8">
                        {selectedEvaluationId ? (
                            <ActiveEvaluationGrid evaluationId={selectedEvaluationId} />
                        ) : (
                            <div className="flex flex-col items-center justify-center h-64 border rounded-lg bg-muted/10 border-dashed">
                                <FileSpreadsheet className="h-10 w-10 text-muted-foreground mb-4" />
                                <p className="text-muted-foreground">Sélectionnez une évaluation pour saisir les notes</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

function EvaluationsList({ classId, subjectId, termId, onSelect, selectedId }: { classId: string, subjectId: string, termId: string, onSelect: (id: string) => void, selectedId: string }) {
    const [evaluations, setEvaluations] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        async function fetchEvaluations() {
            setLoading(true);
            const result = await getEvaluationsAction({ classId, subjectId, termId });
            if (result?.data) {
                setEvaluations(result.data);
            } else {
                toast.error("Impossible de charger les évaluations");
            }
            setLoading(false);
        }
        fetchEvaluations();
    }, [classId, subjectId, termId]);

    if (loading) return (
        <Card>
            <CardContent className="py-8 flex justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </CardContent>
        </Card>
    );

    if (evaluations.length === 0) return (
        <Card>
            <CardHeader className="py-4">
                <CardTitle className="text-base">Historique</CardTitle>
            </CardHeader>
            <CardContent className="py-8 text-center text-sm text-muted-foreground">
                Aucune évaluation trouvée.
            </CardContent>
        </Card>
    );

    return (
        <Card>
            <CardHeader className="py-4">
                <CardTitle className="text-base">Historique</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
                <div className="divide-y">
                    {evaluations.map((evaluation) => (
                        <div
                            key={evaluation.id}
                            onClick={() => onSelect(evaluation.id)}
                            className={cn(
                                "flex flex-col p-4 cursor-pointer hover:bg-muted/50 transition-colors",
                                selectedId === evaluation.id ? "bg-muted border-l-4 border-primary pl-3" : ""
                            )}
                        >
                            <div className="flex justify-between items-start mb-1">
                                <span className="font-medium">{evaluation.title}</span>
                                <span className={cn(
                                    "text-xs px-2 py-0.5 rounded-full",
                                    evaluation.type === 'COMPOSITION' ? "bg-purple-100 text-purple-700" : "bg-blue-100 text-blue-700"
                                )}>
                                    {evaluation.type}
                                </span>
                            </div>
                            <div className="flex justify-between items-center text-xs text-muted-foreground">
                                <span className="flex items-center">
                                    <CalendarIcon className="mr-1 h-3 w-3" />
                                    {format(new Date(evaluation.date), "dd MMM yyyy", { locale: fr })}
                                </span>
                                <span>
                                    Coef. {evaluation.weight} • Sur {evaluation.maxScore}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}

function ActiveEvaluationGrid({ evaluationId }: { evaluationId: string }) {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        async function fetchData() {
            setLoading(true);
            const result = await getEvaluationDetailsAction({ evaluationId });
            if (result?.data) {
                setData(result.data);
            } else {
                toast.error("Erreur lors du chargement des détails");
            }
            setLoading(false);
        }
        if (evaluationId) fetchData();
    }, [evaluationId]);

    if (loading) return (
        <Card>
            <CardContent className="h-64 flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </CardContent>
        </Card>
    );

    if (!data) return null;

    return (
        <Card>
            <CardHeader>
                <CardTitle>Saisie des notes</CardTitle>
                <CardDescription>
                    {data.evaluation.title} - {data.students.length} Élève(s)
                </CardDescription>
            </CardHeader>
            <CardContent>
                <GradeEntryGrid
                    evaluation={data.evaluation}
                    students={data.students}
                    existingGrades={data.grades}
                />
            </CardContent>
        </Card>
    )
}
