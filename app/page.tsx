import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 dark:bg-zinc-950 font-sans">
      <main className="flex flex-col items-center justify-center space-y-8 px-4 text-center sm:px-8 max-w-4xl">
        {/* Hero Section */}
        <div className="space-y-4">
          <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl text-zinc-900 dark:text-zinc-50">
            School ERP <span className="text-primary block sm:inline">Senegal</span>
          </h1>
          <p className="max-w-[700px] text-lg text-zinc-600 dark:text-zinc-400 md:text-xl/relaxed">
            Une solution complète pour gérer votre établissement scolaire en toute simplicité.
            Inscriptions, paiements, emploi du temps et bien plus encore.
          </p>
        </div>

        {/* Call to Action */}
        <div className="flex flex-col gap-4 min-[400px]:flex-row">
          <Button asChild size="lg" className="h-12 px-8 text-base">
            <Link href="/onboarding">
              Commencer
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="h-12 px-8 text-base">
            <Link href="/login">
              Se connecter
            </Link>
          </Button>
        </div>

        {/* Features / Trust Badges (Optional / Placeholder) */}
        <div className="pt-8 grid grid-cols-2 md:grid-cols-4 gap-8 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
          <div className="flex items-center justify-center gap-2">
            <span className="font-bold text-xl">WAVE</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <span className="font-bold text-xl">ORANGE</span>
          </div>
        </div>
      </main>

      <footer className="absolute bottom-4 text-sm text-zinc-500 dark:text-zinc-400">
        © {new Date().getFullYear()} School ERP. Tous droits réservés.
      </footer>
    </div>
  );
}
