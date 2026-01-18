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

interface FeesListProps {
    fees: any[];
}

export function FeesList({ fees }: FeesListProps) {
    if (fees.length === 0) {
        return (
            <div className="text-center py-10 text-muted-foreground italic">
                Aucun frais défini.
            </div>
        );
    }

    return (
        <div className="border rounded-md">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Nom</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Montant</TableHead>
                        <TableHead>Applicabilité</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {fees.map((fee) => (
                        <TableRow key={fee.id}>
                            <TableCell className="font-medium">{fee.name}</TableCell>
                            <TableCell>
                                <Badge variant="outline">{fee.type}</Badge>
                            </TableCell>
                            <TableCell className="font-bold">
                                {fee.amount.toLocaleString()} FCFA
                            </TableCell>
                            <TableCell className="text-xs text-muted-foreground">
                                {fee.cycle ? fee.cycle : "Tout l'établissement"}
                                {fee.level ? ` - ${fee.level}` : ""}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
