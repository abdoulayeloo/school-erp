import { prisma } from "@/lib/prisma";
import { LEVELS_BY_CYCLE, SchoolCycle } from "@/lib/constants/academic";

export type CreateClassDTO = {
    schoolId: string;
    name: string;
    level: string;
    capacity?: number;
};

/**
 * Creates a new class for a school.

 * Validates that the level is appropriate for the school's cycle.
 */
export async function createClass(data: CreateClassDTO) {
    // 1. Get school to verify cycle
    const school = await prisma.school.findUnique({
        where: { id: data.schoolId },
        select: { cycle: true },
    });

    if (!school) {
        throw new Error("École non trouvée");
    }

    // 2. Validate level
    const allowedLevels = LEVELS_BY_CYCLE[school.cycle];
    if (!allowedLevels.includes(data.level)) {
        throw new Error(`Le niveau ${data.level} n'est pas autorisé pour le cycle ${school.cycle}`);
    }

    // 3. Create class
    return await prisma.class.create({
        data: {
            name: data.name,
            level: data.level,
            capacity: data.capacity ?? 30,
            schoolId: data.schoolId,
        },
    });
}

/**
 * Retrieves all classes for a specific school.
 */
export async function getSchoolClasses(schoolId: string) {
    return await prisma.class.findMany({
        where: { schoolId },
        orderBy: [{ level: "asc" }, { name: "asc" }],
        include: {
            _count: {
                select: { students: true },
            },
        },
    });
}

/**
 * Deletes a class.
 * Enforces school isolation.
 */
export async function deleteClass(classId: string, schoolId: string) {
    // We check schoolId to ensure cross-tenant protection
    return await prisma.class.delete({
        where: {
            id: classId,
            schoolId: schoolId // Ensure it belongs to the school
        },
    });
}
