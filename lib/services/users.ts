import { prisma } from "@/lib/prisma";

export type CreateUserDTO = {
    email: string;
    firstName: string;
    lastName: string;
    phone: string;
};

/**
 * Creates the initial Admin user for a school.
 */
export async function createAdminUser(data: CreateUserDTO, schoolId: string) {
    return await prisma.user.create({
        data: {
            email: data.email,
            firstName: data.firstName,
            lastName: data.lastName,
            phone: data.phone,
            schoolId: schoolId,
            role: "ADMIN", // Enforce Admin role for initial user
        },
    });
}
