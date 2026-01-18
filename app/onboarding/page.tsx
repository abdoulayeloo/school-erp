import { OnboardingForm } from "@/components/onboarding/onboarding-form";

export default function OnboardingPage() {
    return (
        <main className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-950 p-4">
            <div className="w-full max-w-md space-y-8">
                <div className="text-center">
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
                        Bienvenue sur School ERP
                    </h1>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                        Configurez votre espace école en quelques étapes.
                    </p>
                </div>

                <OnboardingForm />
            </div>
        </main>
    );
}
