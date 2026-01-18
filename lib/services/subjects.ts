import { prisma } from "@/lib/prisma";

export async function getSchoolSubjects(schoolId: string) {
    try {
        const subjects = await prisma.subject.findMany({
            where: {
                schoolId: schoolId,
            },
            orderBy: {
                name: "asc",
            },
        });
        return subjects;
    } catch (e) {
        console.error("Failed to fetch subjects:", e);
        return [];
    }
}
