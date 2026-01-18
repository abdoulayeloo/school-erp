"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Calendar as CalendarIcon, Clock } from "lucide-react";
import { createSchoolYearAction, createTermAction } from "@/lib/actions/calendar";
import { toast } from "sonner";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

interface Year {
    id: string;
    name: string;
    startDate: Date;
    endDate: Date;
    isCurrent: boolean;
    terms: any[];
}

interface CalendarManagementProps {
    schoolId: string;
    years: Year[];
}

export function CalendarManagement({ schoolId, years }: CalendarManagementProps) {
    const [loading, setLoading] = useState(false);

    const handleCreateYear = async () => {
        // Quick dummy creation for demo/initial setup
        // In a real app, this would be a Dialog with a form
        setLoading(true);
        const name = "2024-2025";
        const result = await createSchoolYearAction({
            schoolId,
            name,
            startDate: "2024-10-01",
            endDate: "2025-07-31",
            isCurrent: true,
        });

        if (result.success) {
            toast.success(`Année scolaire ${name} créée`);
        } else {
            toast.error(result.error);
        }
        setLoading(false);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                    <CalendarIcon className="h-5 w-5 text-primary" />
                    Années Académiques
                </h3>
                <Button onClick={handleCreateYear} disabled={loading} size="sm" className="gap-2">
                    <Plus className="h-4 w-4" />
                    Nouvelle Année
                </Button>
            </div>

            <div className="grid gap-4">
                {years.length === 0 ? (
                    <Card className="bg-muted/10 border-dashed">
                        <CardContent className="p-12 text-center text-muted-foreground">
                            Aucune année scolaire configurée.
                        </CardContent>
                    </Card>
                ) : (
                    years.map((year) => (
                        <Card key={year.id} className={year.isCurrent ? "border-primary/50 shadow-md" : ""}>
                            <CardHeader className="pb-2">
                                <CardTitle className="flex items-center justify-between">
                                    <span className="flex items-center gap-3">
                                        {year.name}
                                        {year.isCurrent && (
                                            <Badge variant="default" className="bg-green-600">Actuelle</Badge>
                                        )}
                                    </span>
                                    <span className="text-sm font-normal text-muted-foreground flex items-center gap-2">
                                        <Clock className="h-4 w-4" />
                                        {format(new Date(year.startDate), "MMMM yyyy", { locale: fr })} - {format(new Date(year.endDate), "MMMM yyyy", { locale: fr })}
                                    </span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between text-sm font-medium border-b pb-2">
                                        <span>Trimestres / Semestres</span>
                                        <Button variant="ghost" size="sm" className="h-7 text-xs gap-1">
                                            <Plus className="h-3 w-3" />
                                            Ajouter
                                        </Button>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                        {year.terms.length === 0 ? (
                                            <p className="text-xs text-muted-foreground italic col-span-3 py-2">
                                                Aucun terme configuré pour cette année.
                                            </p>
                                        ) : (
                                            year.terms.map((term: any) => (
                                                <div key={term.id} className="p-3 bg-muted/40 rounded-lg border text-sm">
                                                    <div className="font-semibold mb-1">{term.name}</div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {format(new Date(term.startDate), "dd/MM", { locale: fr })} &rarr; {format(new Date(term.endDate), "dd/MM", { locale: fr })}
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
}
