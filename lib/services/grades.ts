import { prisma } from "@/lib/prisma";
import { SafeResult, success, error } from "@/lib/safe-action";
import { EvaluationType } from "@/app/generated/prisma";

export async function createEvaluation(data: {
    title: string;
    type: EvaluationType;
    maxScore: number;
    weight: number;
    date: Date;
    subjectId: string;
    classId: string;
    termId: string;
}) {
    try {
        const evaluation = await prisma.evaluation.create({
            data: {
                title: data.title,
                type: data.type,
                maxScore: data.maxScore,
                weight: data.weight,
                date: data.date,
                subjectId: data.subjectId,
                classId: data.classId,
                termId: data.termId,
            },
        });
        return success(evaluation);
    } catch (e) {
        console.error("Failed to create evaluation:", e);
        return error("Failed to create evaluation");
    }
}

export async function getEvaluationsByClassAndSubject(
    classId: string,
    subjectId: string,
    termId: string
): Promise<SafeResult<any[]>> {
    try {
        const evaluations = await prisma.evaluation.findMany({
            where: {
                classId,
                subjectId,
                termId,
            },
            orderBy: {
                date: "desc",
            },
            include: {
                grades: true, // Only if we need to know how many grades are entered
            },
        });
        return success(evaluations);
    } catch (e) {
        console.error("Error fetching evaluations:", e);
        return error("Failed to fetch evaluations");
    }
}

export interface GradeInput {
    studentId: string;
    score: number;
    comment?: string;
}

export async function recordGrades(evaluationId: string, grades: GradeInput[]) {
    try {
        // Transaction to ensure all grades are saved or none
        await prisma.$transaction(
            grades.map((grade) =>
                prisma.grade.upsert({
                    where: {
                        evaluationId_studentId: {
                            evaluationId,
                            studentId: grade.studentId,
                        },
                    },
                    update: {
                        score: grade.score,
                        comment: grade.comment,
                    },
                    create: {
                        evaluationId,
                        studentId: grade.studentId,
                        score: grade.score,
                        comment: grade.comment,
                    },
                })
            )
        );
        return success({ count: grades.length });
    } catch (e) {
        console.error("Failed to record grades:", e);
        return error("Failed to record grades");
    }
}

export async function getStudentGradesForTerm(studentId: string, termId: string) {
    try {
        const grades = await prisma.grade.findMany({
            where: {
                studentId,
                evaluation: {
                    termId,
                },
            },
            include: {
                evaluation: {
                    include: {
                        subject: true,
                    },
                },
            },
        });
        return success(grades);
    } catch (e) {
        console.error("Failed to fetch student grades:", e);
        return error("Failed to fetch student grades");
    }
}

export async function getEvaluationDetails(evaluationId: string) {
    try {
        const evaluation = await prisma.evaluation.findUnique({
            where: { id: evaluationId },
            include: {
                class: {
                    include: {
                        students: {
                            where: { isActive: true },
                            orderBy: { lastName: "asc" },
                        },
                    },
                },
            },
        });

        if (!evaluation) return error("Évaluation introuvable");

        const grades = await prisma.grade.findMany({
            where: { evaluationId },
        });

        return success({
            evaluation,
            students: evaluation.class.students,
            grades,
        });
    } catch (e) {
        console.error("Failed to fetch evaluation details:", e);
        return error("Failed to fetch evaluation details");
    }
}
