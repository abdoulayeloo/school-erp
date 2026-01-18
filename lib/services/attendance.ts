import { prisma } from "@/lib/prisma";
import { AttendanceStatus } from "@/app/generated/prisma";

/**
 * Creates a new subject for a school.
 */
export async function createSubject(data: {
    schoolId: string;
    name: string;
    code?: string;
    coefficient?: number;
}) {
    return await prisma.subject.create({
        data: {
            name: data.name,
            code: data.code,
            coefficient: data.coefficient ?? 1,
            schoolId: data.schoolId,
        },
    });
}



/**
 * Marks attendance for a student.
 */
export async function markAttendance(data: {
    studentId: string;
    status: AttendanceStatus;
    date?: Date;
    slotId?: string;
    comment?: string;
}) {
    return await prisma.attendance.create({
        data: {
            studentId: data.studentId,
            status: data.status,
            date: data.date ?? new Date(),
            slotId: data.slotId,
            comment: data.comment,
        },
    });
}

/**
 * Gets attendance for a class on a specific date.
 */
export async function getClassAttendance(classId: string, date: Date) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return await prisma.attendance.findMany({
        where: {
            student: {
                classId: classId,
            },
            date: {
                gte: startOfDay,
                lte: endOfDay,
            },
        },
        include: {
            student: true,
            slot: {
                include: {
                    subject: true,
                },
            },
        },
    });
}

/**
 * Gets attendance statistics for a student.
 */
export async function getStudentAttendanceStats(studentId: string) {
    const attendance = await prisma.attendance.findMany({
        where: { studentId },
    });

    const total = attendance.length;
    const absent = attendance.filter((a) => a.status === "ABSENT").length;
    const late = attendance.filter((a) => a.status === "LATE").length;
    const present = attendance.filter((a) => a.status === "PRESENT").length;

    return {
        total,
        absent,
        late,
        present,
        attendanceRate: total > 0 ? (present / total) * 100 : 100,
    };
}
