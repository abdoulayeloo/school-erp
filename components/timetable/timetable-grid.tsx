"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Slot {
    id: string;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    subject: { name: string; code: string | null };
    teacher?: { firstName: string; lastName: string };
    class?: { name: string };
}

interface TimetableGridProps {
    slots: Slot[];
    isEditable?: boolean;
    onDelete?: (id: string) => void;
}

const DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];

export function TimetableGrid({ slots, isEditable, onDelete }: TimetableGridProps) {
    const slotsByDay = (day: number) => slots.filter((s) => s.dayOfWeek === day);

    return (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {DAYS.map((dayName, index) => {
                const dayNumber = index + 1;
                const daySlots = slotsByDay(dayNumber);

                return (
                    <Card key={dayName} className="border-t-4 border-t-primary/20 hover:border-t-primary transition-all duration-300 shadow-sm">
                        <CardHeader className="p-4 pb-2 bg-muted/50">
                            <CardTitle className="text-base font-semibold flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-primary" />
                                {dayName}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-4 space-y-4">
                            {daySlots.length === 0 ? (
                                <p className="text-xs text-muted-foreground text-center py-4">Aucun cours</p>
                            ) : (
                                daySlots.sort((a, b) => a.startTime.localeCompare(b.startTime)).map((slot) => (
                                    <div
                                        key={slot.id}
                                        className="relative group p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors shadow-sm"
                                    >
                                        <div className="flex flex-col gap-1">
                                            <div className="flex justify-between items-start">
                                                <Badge variant="secondary" className="text-[10px] font-bold uppercase tracking-wider">
                                                    {slot.subject.code || slot.subject.name.substring(0, 4)}
                                                </Badge>
                                                {isEditable && (
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity text-destructive"
                                                        onClick={() => onDelete?.(slot.id)}
                                                    >
                                                        <Trash2 className="h-3 w-3" />
                                                    </Button>
                                                )}
                                            </div>
                                            <h4 className="font-semibold text-sm truncate">{slot.subject.name}</h4>

                                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1">
                                                <Clock className="h-3 w-3" />
                                                <span>{slot.startTime} - {slot.endTime}</span>
                                            </div>

                                            {slot.teacher && (
                                                <p className="text-[11px] text-muted-foreground mt-1 italic">
                                                    M. {slot.teacher.lastName}
                                                </p>
                                            )}
                                            {slot.class && (
                                                <p className="text-[11px] font-medium text-primary mt-1">
                                                    {slot.class.name}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                ))
                            )}
                        </CardContent>
                    </Card>
                );
            })}
        </div>
    );
}
