"use client";

import { useMemo } from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

interface ReceiptTemplateProps {
    school: { name: string; address?: string; phone?: string };
    student: { firstName: string; lastName: string; matricule: string };
    payment: {
        reference: string;
        amount: number;
        method: string;
        paidAt: Date;
        description?: string;
    };
}

export function ReceiptTemplate({ school, student, payment }: ReceiptTemplateProps) {
    const amountInWords = useMemo(() => {
        // Simple placeholder, real implementation would use a library like 'numbers-to-words'
        return "Cinquante mille FCFA (Simulation)";
    }, [payment.amount]);

    return (
        <div className="p-8 max-w-[800px] border border-gray-300 bg-white text-black font-serif print:border-0 print:p-0">
            {/* Header */}
            <div className="flex justify-between border-b-2 border-black pb-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold uppercase">{school.name}</h1>
                    <p className="text-sm">{school.address || "Adresse non spécifiée"}</p>
                    <p className="text-sm">Tél: {school.phone || "---"}</p>
                </div>
                <div className="text-right">
                    <h2 className="text-xl font-bold">REÇU DE PAIEMENT</h2>
                    <p className="text-sm">N° {payment.reference}</p>
                    <p className="text-sm">Date: {format(payment.paidAt, "dd/MM/yyyy", { locale: fr })}</p>
                </div>
            </div>

            {/* Content */}
            <div className="space-y-4 mb-8">
                <p>
                    Reçu de M./Mme: <span className="font-bold border-b border-dotted border-black px-2">{student.firstName} {student.lastName}</span>
                </p>
                <p>
                    Matricule: <span className="font-bold border-b border-dotted border-black px-2">{student.matricule}</span>
                </p>
                <p>
                    La somme de: <span className="italic border-b border-dotted border-black px-2">{payment.amount.toLocaleString()} FCFA</span>
                </p>
                <p className="text-sm italic text-gray-700">
                    ({amountInWords})
                </p>
                <p>
                    Motif: <span className="font-bold border-b border-dotted border-black px-2">{payment.description || "Frais de scolarité"}</span>
                </p>
                <p>
                    Mode de versement: <span className="font-bold border-b border-dotted border-black px-2">{payment.method}</span>
                </p>
            </div>

            {/* Footer */}
            <div className="flex justify-between mt-12 pt-8">
                <div className="text-center">
                    <p className="text-xs uppercase underline">Signature Parent</p>
                    <div className="h-16"></div>
                </div>
                <div className="text-center">
                    <p className="text-xs uppercase underline">Le Caissier / L'Agent</p>
                    <div className="h-16 flex items-center justify-center italic text-gray-400">
                        (Cachet de l'établissement)
                    </div>
                </div>
            </div>

            <p className="text-[10px] text-center mt-8 text-gray-500">
                Généré par Antigravity School ERP - {format(new Date(), "PPpp", { locale: fr })}
            </p>
        </div>
    );
}
