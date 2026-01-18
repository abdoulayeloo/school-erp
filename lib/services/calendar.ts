import { prisma } from "@/lib/prisma";

/**
 * Creates a new school year.
 */
export async function createSchoolYear(data: {
    schoolId: string;
    name: string;
    startDate: Date;
    endDate: Date;
    isCurrent?: boolean;
}) {
    return await prisma.$transaction(async (tx) => {
        // If this is set as current, unset others
        if (data.isCurrent) {
            await tx.schoolYear.updateMany({
                where: { schoolId: data.schoolId },
                data: { isCurrent: false },
            });
        }

        return await tx.schoolYear.create({
            data: {
                name: data.name,
                startDate: data.startDate,
                endDate: data.endDate,
                isCurrent: data.isCurrent ?? false,
                schoolId: data.schoolId,
            },
        });
    });
}

/**
 * Gets all school years for a school.
 */
export async function getSchoolYears(schoolId: string) {
    return await prisma.schoolYear.findMany({
        where: { schoolId },
        include: { terms: true },
        orderBy: { startDate: "desc" },
    });
}

/**
 * Creates a term within a school year.
 */
export async function createTerm(data: {
    schoolYearId: string;
    name: string;
    startDate: Date;
    endDate: Date;
}) {
    return await prisma.term.create({
        data,
    });
}

/**
 * Creates a holiday.
 */
export async function createHoliday(data: {
    schoolId: string;
    name: string;
    startDate: Date;
    endDate: Date;
}) {
    return await prisma.holiday.create({
        data,
    });
}

/**
 * Gets currently active school year.
 */
export async function getCurrentSchoolYear(schoolId: string) {
    return await prisma.schoolYear.findFirst({
        where: { schoolId, isCurrent: true },
        include: { terms: true },
    });
}
