import { prisma, UserRole } from "@/lib/prisma";

export type CreateTeacherDTO = {
    email: string;
    firstName: string;
    lastName: string;
    phone: string;
    schoolId: string;
};

/**
 * Creates a new teacher for a school.
 */
export async function createTeacher(data: CreateTeacherDTO) {
    return await prisma.user.create({
        data: {
            email: data.email,
            firstName: data.firstName,
            lastName: data.lastName,
            phone: data.phone,
            schoolId: data.schoolId,
            role: UserRole.TEACHER,
        },
    });
}

/**
 * Retrieves all teachers for a specific school.
 */
export async function getSchoolTeachers(schoolId: string) {
    return await prisma.user.findMany({
        where: {
            schoolId,
            role: "TEACHER",
        },
        orderBy: {
            lastName: "asc",
        },
    });
}

/**
 * Deactivates a teacher (Soft delete pattern).
 */
export async function deactivateTeacher(userId: string, schoolId: string) {
    return await prisma.user.update({
        where: {
            id: userId,
            schoolId: schoolId, // Safety check
        },
        data: {
            isActive: false,
        },
    });
}

/**
 * Reactivates a teacher.
 */
export async function reactivateTeacher(userId: string, schoolId: string) {
    return await prisma.user.update({
        where: {
            id: userId,
            schoolId: schoolId,
        },
        data: {
            isActive: true,
        },
    });
}
