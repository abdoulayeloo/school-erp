import { prisma } from "@/lib/prisma";
import { Gender } from "@/lib/constants/academic";

export type EnrollStudentDTO = {
    schoolId: string;
    classId: string;
    firstName: string;
    lastName: string;
    dateOfBirth: Date;
    gender: Gender;
    address?: string;

    // Optional Tutor Info
    tutor?: {
        firstName: string;
        lastName: string;
        phone: string;
        email?: string;
        address?: string;
    };
};

/**
 * Enrolls a student in a class.
 * Automatically handles tutor creation or linking if provided.
 */
export async function enrollStudent(data: EnrollStudentDTO) {
    // 1. Generate Matricule (Simple implementation: SCHOOLCODE-YEAR-RANDOM)
    const year = new Date().getFullYear().toString().slice(-2);
    const random = Math.floor(1000 + Math.random() * 9000);
    const matricule = `ST-${year}-${random}`;

    return await prisma.$transaction(async (tx) => {
        let tutorId: string | undefined;

        // 2. Handle Tutor
        if (data.tutor) {
            const tutor = await tx.tutor.create({
                data: {
                    ...data.tutor,
                    schoolId: data.schoolId,
                },
            });
            tutorId = tutor.id;
        }

        // 3. Create Student
        return await tx.student.create({
            data: {
                matricule,
                firstName: data.firstName,
                lastName: data.lastName,
                dateOfBirth: data.dateOfBirth,
                gender: data.gender,
                address: data.address,
                schoolId: data.schoolId,
                classId: data.classId,
                tutorId,
            },
        });
    });
}

/**
 * Retrieves all students for a school with their class name.
 */
export async function getSchoolStudents(schoolId: string) {
    return await prisma.student.findMany({
        where: { schoolId },
        include: {
            class: {
                select: { name: true, level: true },
            },
            tutor: {
                select: { firstName: true, lastName: true, phone: true },
            },
        },
        orderBy: { enrolledAt: "desc" },
    });
}
/**
 * Retrieves students for a specific class.
 */
export async function getClassStudents(classId: string) {
    return await prisma.student.findMany({
        where: { classId, isActive: true },
        orderBy: { lastName: "asc" },
    });
}
