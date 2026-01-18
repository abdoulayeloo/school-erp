import { notFound } from "next/navigation";
import { getSchoolBySlug } from "@/lib/services/schools";

export default async function SchoolLayout({
    children,
    params,
}: {
    children: React.ReactNode;
    params: Promise<{ schoolSlug: string }>;
}) {
    // Await params first (Next.js 15+ requirement)
    const { schoolSlug } = await params;

    // Validate school existence
    const school = await getSchoolBySlug(schoolSlug);

    if (!school) {
        notFound();
    }

    return (
        <>
            {children}
        </>
    );
}
