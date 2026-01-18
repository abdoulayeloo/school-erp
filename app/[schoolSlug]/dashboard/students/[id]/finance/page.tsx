import { prisma } from "@/lib/prisma";
import { getStudentBalance, getStudentTransactions } from "@/lib/services/finance";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { ArrowDownLeft, ArrowUpRight, Wallet, History } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function StudentFinancePage({ params }: { params: { id: string } }) {
    const { id } = await params;
    const student = await prisma.student.findUnique({
        where: { id },
    });

    if (!student) return <div>Élève introuvable.</div>;

    const balance = await getStudentBalance(id);
    const transactions = await getStudentTransactions(id);

    return (
        <div className="p-8 space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Finances de l'élève</h2>
                    <p className="text-muted-foreground">
                        {student.firstName} {student.lastName} ({student.matricule})
                    </p>
                </div>
                <Link href="/dashboard/finance">
                    <Button variant="outline">Retour à la Finance</Button>
                </Link>
            </div>

            {/* Summary Cards */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Total Dû</CardTitle>
                        <History className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{balance.totalFees.toLocaleString()} FCFA</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Total Payé</CardTitle>
                        <ArrowDownLeft className="h-4 w-4 text-emerald-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{balance.totalPaid.toLocaleString()} FCFA</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Reste à payer</CardTitle>
                        <Wallet className="h-4 w-4 text-rose-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-rose-600">
                            {balance.balance.toLocaleString()} FCFA
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Transaction History */}
            <Card>
                <CardHeader>
                    <CardTitle>Historique des Opérations</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {transactions.length === 0 ? (
                            <p className="text-center py-8 text-muted-foreground italic">
                                Aucune opération enregistrée.
                            </p>
                        ) : (
                            transactions.map((t) => (
                                <div
                                    key={t.id}
                                    className="flex items-center justify-between p-4 border rounded-lg bg-card hover:bg-accent/50 transition-colors"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`p-2 rounded-full ${t.type === "PAYMENT"
                                            ? "bg-emerald-100 text-emerald-700"
                                            : "bg-blue-100 text-blue-700"
                                            }`}>
                                            {t.type === "PAYMENT" ? <ArrowDownLeft size={20} /> : <ArrowUpRight size={20} />}
                                        </div>
                                        <div>
                                            <p className="font-medium">{t.name}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {format(t.date, "PPP", { locale: fr })}
                                                {t.type === "PAYMENT" && t.reference && ` • Réf: ${t.reference}`}
                                            </p>
                                        </div>
                                    </div>
                                    <div className={`text-lg font-bold ${t.type === "PAYMENT" ? "text-emerald-600" : "text-slate-900"
                                        }`}>
                                        {t.type === "PAYMENT" ? "-" : "+"} {t.amount.toLocaleString()} FCFA
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
