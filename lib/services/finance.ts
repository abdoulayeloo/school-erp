import { prisma } from "@/lib/prisma";
import { FeeType, SchoolCycle, PaymentMethod } from "@/lib/constants/academic";

export type CreateFeeDTO = {
    schoolId: string;
    name: string;
    amount: number;
    type: FeeType;
    cycle?: SchoolCycle;
    level?: string;
};

/**
 * Creates a global or specific fee for the school.
 */
export async function createFee(data: CreateFeeDTO) {
    return await prisma.fee.create({
        data: {
            name: data.name,
            amount: Math.round(data.amount), // Ensure integer (financial-logic rule)
            type: data.type as any,
            cycle: data.cycle as any,
            level: data.level,
            schoolId: data.schoolId,
        },
    });
}

/**
 * Assigns a fee to a student.
 */
export async function assignFeeToStudent(studentId: string, feeId: string, dueDate?: Date) {
    return await prisma.studentFee.create({
        data: {
            studentId,
            feeId,
            dueDate,
        },
    });
}

/**
 * Records a payment for a student and optionally links it to a specific fee.
 */
export async function recordPayment(data: {
    schoolId: string;
    studentId: string;
    amount: number;
    method: PaymentMethod;
    reference: string;
    studentFeeId?: string;
    transactionId?: string;
}) {
    return await prisma.$transaction(async (tx) => {
        // 1. Create the payment
        const payment = await tx.payment.create({
            data: {
                schoolId: data.schoolId,
                studentId: data.studentId,
                amount: Math.round(data.amount),
                method: data.method as any,
                reference: data.reference,
                studentFeeId: data.studentFeeId,
                transactionId: data.transactionId,
            },
        });

        // 2. If it's linked to a fee, check if it's fully paid
        if (data.studentFeeId) {
            const studentFee = await tx.studentFee.findUnique({
                where: { id: data.studentFeeId },
                include: {
                    fee: true,
                    payments: true
                },
            });

            if (studentFee) {
                const totalPaid = (studentFee.payments as any[]).reduce((acc: number, p: any) => acc + p.amount, 0);
                if (totalPaid >= (studentFee.fee as any).amount) {
                    await tx.studentFee.update({
                        where: { id: data.studentFeeId },
                        data: { isPaid: true },
                    });
                }
            }
        }

        return payment;
    });
}

/**
 * Calculates the total balance for a student (Total Fees - Total Payments).
 */
export async function getStudentBalance(studentId: string) {
    const studentFees = await prisma.studentFee.findMany({
        where: { studentId },
        include: { fee: true },
    });

    const payments = await prisma.payment.findMany({
        where: { studentId },
    });

    const totalFees = (studentFees as any[]).reduce((acc: number, sf: any) => acc + sf.fee.amount, 0);
    const totalPaid = (payments as any[]).reduce((acc: number, p: any) => acc + p.amount, 0);

    return {
        totalFees,
        totalPaid,
        balance: totalFees - totalPaid,
    };
}

/**
 * Retrieves a chronological history of all financial events for a student.
 */
export async function getStudentTransactions(studentId: string) {
    const studentFees = await prisma.studentFee.findMany({
        where: { studentId },
        include: { fee: true },
    });

    const payments = await prisma.payment.findMany({
        where: { studentId },
    });

    const events = [
        ...studentFees.map((sf) => ({
            id: sf.id,
            type: "FEE" as const,
            name: sf.fee.name,
            amount: sf.fee.amount,
            date: sf.createdAt,
            feeType: sf.fee.type,
        })),
        ...payments.map((p) => ({
            id: p.id,
            type: "PAYMENT" as const,
            name: `Paiement ${p.method}`,
            amount: p.amount,
            date: p.paidAt,
            reference: p.reference,
        })),
    ];

    return events.sort((a, b) => b.date.getTime() - a.date.getTime());
}

/**
 * Retrieves all fees for a school.
 */
export async function getSchoolFees(schoolId: string) {
    const fees = await prisma.fee.findMany({
        where: { schoolId },
        orderBy: { createdAt: "desc" },
    });

    if (!fees) {
        return [];
    }

    return fees;
}
