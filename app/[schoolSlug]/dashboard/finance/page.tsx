import { prisma } from "@/lib/prisma";
import { getSchoolFees } from "@/lib/services/finance";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CreateFeeDialog } from "@/components/finance/create-fee-dialog";
import { FeesList } from "@/components/finance/fees-list";
import { RecordPaymentDialog } from "@/components/finance/record-payment-dialog";
import { Receipt, Wallet, TrendingUp, AlertCircle } from "lucide-react";
import { getSchoolBySlug } from "@/lib/services/schools";
import { redirect } from "next/navigation";

export default async function FinancePage({
    params,
}: {
    params: Promise<{ schoolSlug: string }>;
}) {
    const { schoolSlug } = await params;

    const school = await getSchoolBySlug(schoolSlug);

    if (!school) redirect("/login");

    const fees = await getSchoolFees(school.id);

    // Quick statistics (to be moved to service later)
    const payments = await prisma.payment.findMany({
        where: { schoolId: school.id },
    });

    const students = await prisma.student.findMany({
        where: { schoolId: school.id },
        select: { id: true, firstName: true, lastName: true, matricule: true }
    });

    const totalCollected = payments.reduce((acc, p) => acc + p.amount, 0);

    return (
        <div className="p-8 space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Gestion Financière</h2>
                    <p className="text-muted-foreground">
                        Suivez les encaissements, gérez les frais et suivez les impayés.
                    </p>
                </div>
                <div className="flex gap-4">
                    <CreateFeeDialog schoolId={school.id} />
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Recettes Totales</CardTitle>
                        <TrendingUp className="h-4 w-4 text-emerald-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalCollected.toLocaleString()} FCFA</div>
                        <p className="text-xs text-muted-foreground">Total encaissé à ce jour</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Impayés</CardTitle>
                        <AlertCircle className="h-4 w-4 text-rose-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">--- FCFA</div>
                        <p className="text-xs text-muted-foreground">Estimé (Phase 2)</p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-7">
                <Card className="lg:col-span-4">
                    <CardHeader>
                        <CardTitle>Liste des Frais</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <FeesList fees={fees} />
                    </CardContent>
                </Card>
                <Card className="lg:col-span-3">
                    <CardHeader>
                        <CardTitle>Actions Rapides</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <RecordPaymentDialog schoolId={school.id} students={students} />
                        <Button className="w-full justify-start gap-2" variant="outline">
                            <Wallet className="h-4 w-4" /> Rapport de Caisse journalier
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
