"use client";

import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, X, Clock, AlertCircle, Loader2 } from "lucide-react";
import { AttendanceStatus } from "@/app/generated/prisma";
import { markAttendanceAction } from "@/lib/actions/attendance";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Student {
    id: string;
    firstName: string;
    lastName: string;
    matricule: string;
}

interface AttendanceSheetProps {
    students: Student[];
    date: Date;
    slotId?: string;
    initialAttendance?: Record<string, AttendanceStatus>;
}

export function AttendanceSheet({ students, date, slotId, initialAttendance = {} }: AttendanceSheetProps) {
    const [attendance, setAttendance] = useState<Record<string, AttendanceStatus>>(initialAttendance);
    const [loading, setLoading] = useState<string | null>(null);

    const handleStatusChange = async (studentId: string, status: AttendanceStatus) => {
        setLoading(studentId);
        try {
            const result = await markAttendanceAction({
                studentId,
                status,
                date: date.toISOString(),
                slotId,
            });

            if (result.success) {
                setAttendance((prev) => ({ ...prev, [studentId]: status }));
                toast.success("Présence enregistrée");
            } else {
                toast.error(result.error || "Erreur lors de l'enregistrement");
            }
        } catch (error) {
            toast.error("Erreur de connexion");
        } finally {
            setLoading(null);
        }
    };

    const getStatusIcon = (status: AttendanceStatus) => {
        switch (status) {
            case AttendanceStatus.PRESENT: return <Check className="h-4 w-4" />;
            case AttendanceStatus.ABSENT: return <X className="h-4 w-4" />;
            case AttendanceStatus.LATE: return <Clock className="h-4 w-4" />;
            case AttendanceStatus.JUSTIFIED: return <AlertCircle className="h-4 w-4" />;
        }
    };

    const getStatusColor = (status: AttendanceStatus) => {
        switch (status) {
            case AttendanceStatus.PRESENT: return "text-green-600 bg-green-50 border-green-200 hover:bg-green-100";
            case AttendanceStatus.ABSENT: return "text-red-600 bg-red-50 border-red-200 hover:bg-red-100";
            case AttendanceStatus.LATE: return "text-amber-600 bg-amber-50 border-amber-200 hover:bg-amber-100";
            case AttendanceStatus.JUSTIFIED: return "text-blue-600 bg-blue-50 border-blue-200 hover:bg-blue-100";
        }
    };

    return (
        <div className="rounded-md border bg-white">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Élève</TableHead>
                        <TableHead>Matricule</TableHead>
                        <TableHead className="text-right">Statut</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {students.map((student) => {
                        const currentStatus = attendance[student.id];
                        return (
                            <TableRow key={student.id}>
                                <TableCell className="font-medium">
                                    {student.lastName} {student.firstName}
                                </TableCell>
                                <TableCell>{student.matricule}</TableCell>
                                <TableCell className="text-right">
                                    <div className="flex justify-end gap-1">
                                        {Object.values(AttendanceStatus).map((status) => (
                                            <Button
                                                key={status}
                                                size="sm"
                                                variant={currentStatus === status ? "default" : "outline"}
                                                className={cn(
                                                    "h-8 w-8 p-0",
                                                    currentStatus === status && getStatusColor(status as AttendanceStatus)
                                                )}
                                                onClick={() => handleStatusChange(student.id, status as AttendanceStatus)}
                                                disabled={loading === student.id}
                                            >
                                                {loading === student.id && currentStatus === status ? (
                                                    <Loader2 className="h-3 w-3 animate-spin" />
                                                ) : (
                                                    getStatusIcon(status as AttendanceStatus)
                                                )}
                                            </Button>
                                        ))}
                                    </div>
                                    {currentStatus && (
                                        <Badge variant="outline" className={cn("mt-1", getStatusColor(currentStatus))}>
                                            {currentStatus}
                                        </Badge>
                                    )}
                                </TableCell>
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>
        </div>
    );
}
