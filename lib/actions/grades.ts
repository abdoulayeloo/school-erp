"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { EvaluationType } from "@/app/generated/prisma";
import {
    createEvaluation,
    recordGrades,
    getEvaluationsByClassAndSubject,
    getEvaluationDetails,
} from "@/lib/services/grades";
import { safeAction } from "@/lib/safe-action";

const createEvaluationSchema = z.object({
    title: z.string().min(2, "Le titre doit contenir au moins 2 caractères"),
    type: z.enum(EvaluationType),
    maxScore: z.coerce.number().min(1),
    weight: z.coerce.number().min(0.1),
    date: z.coerce.date(),
    subjectId: z.string(),
    classId: z.string(),
    termId: z.string(),
});

export const createEvaluationAction = safeAction(
    createEvaluationSchema,
    async (data) => {
        const result = await createEvaluation(data);

        if (result.success) {
            revalidatePath("/[schoolSlug]/dashboard/grades");
        }

        return result;
    }
);

const gradeEntrySchema = z.object({
    studentId: z.string(),
    score: z.coerce.number().min(0),
    comment: z.string().optional(),
});

const recordGradesSchema = z.object({
    evaluationId: z.string(),
    grades: z.array(gradeEntrySchema),
});

export const saveGradesAction = safeAction(
    recordGradesSchema,
    async (data) => {
        const result = await recordGrades(data.evaluationId, data.grades);

        if (result.success) {
            revalidatePath("/[schoolSlug]/dashboard/grades");
        }

        return result;
    }
);

// Fetch actions
const getEvaluationsSchema = z.object({
    classId: z.string(),
    subjectId: z.string(),
    termId: z.string(),
});

export const getEvaluationsAction = safeAction(
    getEvaluationsSchema,
    async (data) => {
        return await getEvaluationsByClassAndSubject(
            data.classId,
            data.subjectId,
            data.termId
        );
    }
);

const getEvaluationDetailsSchema = z.object({
    evaluationId: z.string(),
});

export const getEvaluationDetailsAction = safeAction(
    getEvaluationDetailsSchema,
    async (data) => {
        return await getEvaluationDetails(data.evaluationId);
    }
);
