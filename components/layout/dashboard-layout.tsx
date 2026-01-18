"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
    LayoutDashboard,
    GraduationCap,
    Users,
    Settings,
    Menu,
    School,
    Banknote,
    Calendar,
    FileText
} from "lucide-react";
import Link from "next/link";
import { usePathname, useParams } from "next/navigation";
import { useState } from "react";

interface DashboardLayoutProps {
    children: React.ReactNode;
}

const routes = [
    {
        label: "Tableau de bord",
        icon: LayoutDashboard,
        href: "/dashboard",
        color: "text-sky-500",
    },
    {
        label: "Classes",
        icon: School,
        href: "/dashboard/classes",
        color: "text-violet-500",
    },
    {
        label: "Élèves",
        icon: GraduationCap,
        href: "/dashboard/students",
        color: "text-pink-700",
    },
    {
        label: "Professeurs",
        icon: Users,
        href: "/dashboard/teachers",
        color: "text-orange-700",
    },
    {
        label: "Finance",
        icon: Banknote,
        href: "/dashboard/finance",
        color: "text-emerald-500",
    },
    {
        label: "Emploi du Temps",
        icon: Calendar,
        href: "/dashboard/timetable",
        color: "text-blue-500",
    },
    {
        label: "Bulletins",
        icon: FileText,
        href: "/dashboard/grades",
        color: "text-amber-500",
    },
    {
        label: "Paramètres",
        icon: Settings,
        href: "/dashboard/settings",
    },
];

export function DashboardLayout({ children }: DashboardLayoutProps) {
    const pathname = usePathname();
    const params = useParams();
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    // Fallback if accessed outside of dynamic route (should not happen in production structure)
    const schoolSlug = params?.schoolSlug as string || "demo";

    const dynamicRoutes = routes.map(route => ({
        ...route,
        href: route.href.replace("/dashboard", `/${schoolSlug}/dashboard`)
    }));

    return (
        <div className="h-full relative">
            <div className="hidden h-full md:flex md:w-72 md:flex-col md:fixed md:inset-y-0 z-80 bg-gray-900">
                <div className="space-y-4 py-4 flex flex-col h-full text-white">
                    <div className="px-3 py-2 flex-1">
                        <Link href={`/${schoolSlug}/dashboard`} className="flex items-center pl-3 mb-14">
                            <h1 className="text-2xl font-bold">School ERP</h1>
                        </Link>
                        <div className="space-y-1">
                            {dynamicRoutes.map((route) => (
                                <Link
                                    key={route.href}
                                    href={route.href}
                                    className={cn(
                                        "text-sm group flex p-3 w-full justify-start font-medium cursor-pointer hover:text-white hover:bg-white/10 rounded-lg transition",
                                        pathname === route.href ? "text-white bg-white/10" : "text-zinc-400"
                                    )}
                                >
                                    <div className="flex items-center flex-1">
                                        <route.icon className={cn("h-5 w-5 mr-3", route.color)} />
                                        {route.label}
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
            <main className="md:pl-72">
                <div className="flex items-center p-4 md:hidden">
                    <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
                        <SheetTrigger asChild>
                            <Button variant="ghost" size="icon">
                                <Menu />
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="left" className="p-0 bg-gray-900 text-white w-72">
                            {/* Mobile Sidebar Content - Duplicate of desktop for now */}
                            <div className="space-y-4 py-4 flex flex-col h-full">
                                <div className="px-3 py-2 flex-1">
                                    <Link href={`/${schoolSlug}/dashboard`} className="flex items-center pl-3 mb-14" onClick={() => setIsMobileOpen(false)}>
                                        <h1 className="text-2xl font-bold">School ERP</h1>
                                    </Link>
                                    <div className="space-y-1">
                                        {dynamicRoutes.map((route) => (
                                            <Link
                                                key={route.href}
                                                href={route.href}
                                                onClick={() => setIsMobileOpen(false)}
                                                className={cn(
                                                    "text-sm group flex p-3 w-full justify-start font-medium cursor-pointer hover:text-white hover:bg-white/10 rounded-lg transition",
                                                    pathname === route.href ? "text-white bg-white/10" : "text-zinc-400"
                                                )}
                                            >
                                                <div className="flex items-center flex-1">
                                                    <route.icon className={cn("h-5 w-5 mr-3", route.color)} />
                                                    {route.label}
                                                </div>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
                {children}
            </main>
        </div>
    );
}
