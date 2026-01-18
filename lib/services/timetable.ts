import { prisma } from "@/lib/prisma";

/**
 * Creates a new timetable slot.
 */
export async function createTimetableSlot(data: {
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    classId: string;
    teacherId: string;
    subjectId: string;
}) {
    return await prisma.timetableSlot.create({
        data,
    });
}

/**
 * Gets the timetable for a class.
 */
export async function getClassTimetable(classId: string) {
    return await prisma.timetableSlot.findMany({
        where: { classId },
        include: {
            subject: true,
            teacher: {
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                },
            },
        },
        orderBy: [
            { dayOfWeek: "asc" },
            { startTime: "asc" },
        ],
    });
}

/**
 * Gets the timetable for a teacher.
 */
export async function getTeacherTimetable(teacherId: string) {
    return await prisma.timetableSlot.findMany({
        where: { teacherId },
        include: {
            class: true,
            subject: true,
        },
        orderBy: [
            { dayOfWeek: "asc" },
            { startTime: "asc" },
        ],
    });
}

/**
 * Deletes a timetable slot.
 */
export async function deleteTimetableSlot(id: string) {
    return await prisma.timetableSlot.delete({
        where: { id },
    });
}
