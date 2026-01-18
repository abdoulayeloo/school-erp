"use client";

import { useState, useEffect } from "react";
import { AttendanceSheet } from "./attendance-sheet";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { CalendarIcon, Loader2, Users } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { AttendanceStatus } from "@/app/generated/prisma";
import { getAttendanceDataAction } from "@/lib/actions/attendance";
import { toast } from "sonner";

interface Class {
    id: string;
    name: string;
}

interface AttendanceManagementProps {
    classes: Class[];
}

export function AttendanceManagement({ classes }: AttendanceManagementProps) {
    const [selectedClassId, setSelectedClassId] = useState<string>("");
    const [date, setDate] = useState<Date>(new Date());
    const [students, setStudents] = useState<any[]>([]);
    const [attendanceData, setAttendanceData] = useState<Record<string, AttendanceStatus>>({});
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (selectedClassId) {
            fetchData();
        }
    }, [selectedClassId, date]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const result = await getAttendanceDataAction(selectedClassId, date.toISOString());

            if (result.success) {
                setStudents(result.students || []);
                const attendanceMap: Record<string, AttendanceStatus> = {};
                (result.attendance || []).forEach((a: any) => {
                    attendanceMap[a.studentId] = a.status;
                });
                setAttendanceData(attendanceMap);
            } else {
                toast.error(result.error);
            }
        } catch (error) {
            toast.error("Erreur lors du chargement des données");
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <Card className="border-none shadow-sm bg-muted/30">
                <CardContent className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <Label className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
                            <Users className="h-4 w-4" />
                            Classe à évaluer
                        </Label>
                        <Select value={selectedClassId} onValueChange={setSelectedClassId}>
                            <SelectTrigger className="bg-white">
                                <SelectValue placeholder="Choisir une classe" />
                            </SelectTrigger>
                            <SelectContent>
                                {classes.map((c) => (
                                    <SelectItem key={c.id} value={c.id}>
                                        {c.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
                            <CalendarIcon className="h-4 w-4" />
                            Date de l'appel
                        </Label>
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                    variant={"outline"}
                                    className="w-full justify-start text-left font-normal bg-white"
                                >
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {date ? format(date, "PPP", { locale: fr }) : <span>Choisir une date</span>}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                                <Calendar
                                    mode="single"
                                    selected={date}
                                    onSelect={(d) => d && setDate(d)}
                                    initialFocus
                                    locale={fr}
                                />
                            </PopoverContent>
                        </Popover>
                    </div>
                </CardContent>
            </Card>

            {loading ? (
                <div className="flex flex-col items-center justify-center p-20 space-y-4">
                    <Loader2 className="h-10 w-10 animate-spin text-primary opacity-50" />
                    <p className="text-sm text-muted-foreground animate-pulse">Chargement de la liste...</p>
                </div>
            ) : selectedClassId ? (
                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <div className="flex items-center justify-between px-2">
                        <h3 className="text-lg font-semibold">Feuille de présence</h3>
                        <Badge variant="secondary" className="font-mono">
                            {students.length} Élève{students.length > 1 ? 's' : ''}
                        </Badge>
                    </div>
                    <AttendanceSheet
                        students={students}
                        date={date}
                        initialAttendance={attendanceData}
                    />
                </div>
            ) : (
                <Card className="bg-white border-dashed border-2">
                    <CardContent className="flex flex-col items-center justify-center p-20 text-center text-muted-foreground">
                        <div className="h-20 w-20 rounded-full bg-muted/50 flex items-center justify-center mb-6">
                            <CalendarIcon className="h-10 w-10 opacity-20" />
                        </div>
                        <h3 className="text-xl font-medium text-foreground mb-2">Sélectionnez une classe</h3>
                        <p className="max-w-xs mx-auto">
                            Choisissez une classe et une date pour commencer à enregistrer les présences de vos élèves.
                        </p>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}

// Utility Badge (not imported from UI for brevity in this specific implementation)
function Badge({ children, variant = "default", className = "" }: { children: React.ReactNode, variant?: string, className?: string }) {
    const variants: Record<string, string> = {
        default: "bg-primary text-primary-foreground",
        secondary: "bg-secondary text-secondary-foreground",
        outline: "border border-input bg-background"
    };
    return (
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${variants[variant]} ${className}`}>
            {children}
        </span>
    );
}
