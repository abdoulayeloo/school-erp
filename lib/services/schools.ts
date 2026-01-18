import { prisma, SchoolCycle } from "@/lib/prisma";

export type CreateSchoolDTO = {
    name: string;
    address: string;
    phone: string;
    email: string;
    cycle: SchoolCycle;
    logo?: string;
    slug?: string;
};

/**
 * Creates a new School tenant.
 */
// Helper to generate slug
function generateSlug(name: string): string {
    return name
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "") // Remove accents
        .replace(/[^a-z0-9]+/g, "-") // Replace non-alphanumeric with dashes
        .replace(/^-+|-+$/g, ""); // Trim dashes
}

export async function createSchool(data: CreateSchoolDTO) {
    const slug = data.slug || generateSlug(data.name);

    // Check uniqueness (simple implementation)
    const existing = await prisma.school.findUnique({ where: { slug } });
    if (existing) {
        throw new Error("Un établissement avec ce nom existe déjà.");
    }

    return await prisma.school.create({
        data: {
            name: data.name,
            slug: slug,
            address: data.address,
            phone: data.phone,
            email: data.email,
            cycle: data.cycle,
            logo: data.logo,
        },
    });
}

export async function getSchoolBySlug(slug: string) {
    return await prisma.school.findUnique({
        where: { slug },
    });
}

/**
 * @deprecated Use getSchoolBySlug instead
 */
export async function getCurrentSchool() {
    return await prisma.school.findFirst();
}
