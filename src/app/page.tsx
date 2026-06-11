"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BarChart3,
  BellRing,
  Check,
  Gift,
  Menu,
  MessageCircle,
  QrCode,
  ShieldCheck,
  Star,
  Store,
  Users,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import ThemeToggle from "@/components/ThemeToggle";
import { usePwaInstallPrompt } from "@/hooks/usePwaInstallPrompt";

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0 },
};

const products = [
  {
    title: "Fidélité digitale",
    description:
      "Points, niveaux, récompenses et carte client accessible depuis le téléphone.",
    icon: Gift,
  },
  {
    title: "Notifications clients",
    description:
      "Promotions et messages envoyés au bon moment pour faire revenir vos clients.",
    icon: BellRing,
  },
  {
    title: "Pilotage magasin",
    description:
      "Suivi des clients, transactions, magasins et performances depuis un espace admin.",
    icon: BarChart3,
  },
];

const featureRows = [
  "QR code client visible immédiatement",
  "Historique des points et transactions",
  "Promotions ciblées par magasin",
  "Support interne et WhatsApp en secours",
];

const dashboardMetrics = [
  { label: "Clients actifs", value: "1 284", icon: Users },
  { label: "Points distribués", value: "98K", icon: Star },
  { label: "Magasins", value: "12", icon: Store },
  { label: "Support", value: "24h", icon: MessageCircle },
];

function LandingPageClient() {
  const router = useRouter();
  const promptEvent = usePwaInstallPrompt();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [installHidden, setInstallHidden] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 8);
    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const goTo = (path: string) => {
    setMobileMenuOpen(false);
    router.push(path);
  };

  const installApp = async () => {
    if (!promptEvent) return;
    await promptEvent.prompt();
    const result = await promptEvent.userChoice;
    if (result.outcome === "accepted") {
      setInstallHidden(true);
    }
  };

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#fbfaf7] text-[#27272a] transition-colors dark:bg-[#151515] dark:text-white">
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b transition ${
          isScrolled
            ? "border-black/10 bg-[#fbfaf7]/95 shadow-sm backdrop-blur dark:border-white/10 dark:bg-[#151515]/95"
            : "border-transparent bg-[#fbfaf7]/80 backdrop-blur dark:bg-[#151515]/80"
        }`}
      >
        <nav className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => goTo("/")}
            className="flex items-center gap-3"
            aria-label="Accueil GOFID"
          >
            <Image
              src="/images/logoMaduka.png"
              alt="Maduka SP"
              width={58}
              height={58}
              priority
              className="h-12 w-12 object-contain"
            />
            <span className="text-xl font-black tracking-tight text-[#2f3034] dark:text-white">
              GOFID
            </span>
          </button>

          <div className="hidden items-center gap-8 md:flex">
            <a href="#plateforme" className="text-sm font-medium hover:text-[#F25828]">
              Plateforme
            </a>
            <a href="#experience" className="text-sm font-medium hover:text-[#F25828]">
              Expérience client
            </a>
            <a href="#pilotage" className="text-sm font-medium hover:text-[#F25828]">
              Pilotage
            </a>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <ThemeToggle compact />
            <Button
              type="button"
              variant="ghost"
              onClick={() => goTo("/login")}
              className="rounded-full"
            >
              Connexion
            </Button>
            <Button
              type="button"
              onClick={() => goTo("/register")}
              className="rounded-full bg-[#F25828] px-6 text-white hover:bg-[#d94a20]"
            >
              Créer un compte
            </Button>
          </div>

          <button
            type="button"
            className="rounded-full border border-black/10 p-2 md:hidden"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-label="Menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </nav>

        {mobileMenuOpen && (
          <div className="border-t border-black/10 bg-[#fbfaf7] px-4 py-4 dark:border-white/10 dark:bg-[#151515] md:hidden">
            <div className="flex flex-col gap-3">
              <a href="#plateforme" onClick={() => setMobileMenuOpen(false)}>
                Plateforme
              </a>
              <a href="#experience" onClick={() => setMobileMenuOpen(false)}>
                Expérience client
              </a>
              <a href="#pilotage" onClick={() => setMobileMenuOpen(false)}>
                Pilotage
              </a>
              <Button onClick={() => goTo("/login")} variant="outline" className="rounded-full">
                Connexion
              </Button>
              <ThemeToggle />
              <Button onClick={() => goTo("/register")} className="rounded-full bg-[#F25828]">
                Créer un compte
              </Button>
            </div>
          </div>
        )}
      </header>

      <section className="relative isolate px-4 pb-16 pt-28 sm:px-6 lg:px-8 lg:pb-24 lg:pt-36">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_1px_1px,rgba(242,88,40,0.10)_1px,transparent_0)] [background-size:28px_28px] dark:bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.05)_1px,transparent_0)]" />
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1.03fr_0.97fr]">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            transition={{ duration: 0.55 }}
            className="max-w-3xl"
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#F25828]/20 bg-white px-4 py-2 text-sm font-medium text-[#6C6D71] shadow-sm dark:bg-white/10 dark:text-white/70">
              App web de fidélisation pour les magasins Maduka-SP
            </div>
            <h1 className="max-w-4xl text-5xl font-black leading-[0.95] tracking-tight text-[#2f3034] dark:text-white sm:text-6xl lg:text-7xl">
              La fidélité client, plus simple.
              <span className="block text-[#F25828]">Plus rentable.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-[#4b4d52] dark:text-white/70 sm:text-xl">
              GOFID transforme chaque passage en magasin en relation durable:
              QR code client, points, récompenses, notifications et pilotage
              complet pour vos équipes.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button
                type="button"
                onClick={() => goTo("/register")}
                className="h-12 rounded-full bg-[#F25828] px-7 text-base font-semibold text-white hover:bg-[#d94a20]"
              >
                Commencer
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => goTo("/login")}
                className="h-12 rounded-full border-[#2f3034] px-7 text-base dark:border-white/30"
              >
                Accéder à l'app
              </Button>
            </div>
          </motion.div>

          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="relative min-w-0"
          >
            <div className="rounded-[2rem] border border-black/10 bg-[#f4e8df] p-4 shadow-sm dark:border-white/10 dark:bg-white/10 sm:p-6">
              <div className="grid gap-4 sm:grid-cols-[0.84fr_1fr]">
                <div className="rounded-2xl bg-white p-4 shadow-sm dark:bg-[#232323]">
                  <Image
                    src="/images/carteFideliteMadukasp.png"
                    alt="Carte de fidélité Maduka SP"
                    width={420}
                    height={260}
                    className="w-full rounded-xl object-contain"
                    priority
                  />
                  <div className="mt-4 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-500 dark:text-white/60">Solde client</p>
                      <p className="text-2xl font-black text-[#2f3034] dark:text-white">840 pts</p>
                    </div>
                    <div className="rounded-full bg-[#F25828]/10 px-3 py-1 text-xs font-bold text-[#F25828]">
                      GOLD
                    </div>
                  </div>
                </div>

                <div className="grid gap-4">
                  <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-[#232323]">
                    <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#2f3034] dark:text-white">
                      <QrCode className="h-4 w-4 text-[#F25828]" />
                      QR code en caisse
                    </div>
                    <div className="grid aspect-square place-items-center rounded-xl bg-[linear-gradient(135deg,#fff,#f8f0eb)] dark:bg-[linear-gradient(135deg,#292929,#1b1b1b)]">
                      <QrCode className="h-24 w-24 text-[#2f3034] dark:text-white" />
                    </div>
                  </div>
                  <div className="rounded-2xl bg-[#2f3034] p-5 text-white shadow-sm">
                    <p className="text-sm text-white/70">Notification</p>
                    <p className="mt-2 font-semibold">
                      Double points ce week-end chez Maduka-SP.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section id="plateforme" className="border-y border-black/10 bg-white dark:border-white/10 dark:bg-[#1d1d1d]">
        <div className="mx-auto grid max-w-7xl divide-y divide-black/10 md:grid-cols-3 md:divide-x md:divide-y-0">
          {products.map((product) => (
            <div key={product.title} className="p-8 lg:p-10">
              <product.icon className="mb-8 h-8 w-8 text-[#F25828]" />
              <h2 className="text-3xl font-black tracking-tight text-[#2f3034] dark:text-white">
                {product.title}
              </h2>
              <p className="mt-4 leading-7 text-[#5f6167] dark:text-white/70">{product.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="experience" className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.24em] text-[#F25828]">
              Experience Client
            </p>
            <h2 className="text-4xl font-black tracking-tight text-[#2f3034] dark:text-white sm:text-5xl">
              Un parcours clair pour gagner, suivre et utiliser ses points.
            </h2>
            <p className="mt-5 max-w-xl leading-8 text-[#5f6167] dark:text-white/70">
              Le client voit son QR code, son solde, ses récompenses et ses
              messages sans chercher. Le magasin garde la main sur les règles de
              fidélité.
            </p>
          </div>
          <div className="rounded-[2rem] bg-[#f5f7f7] p-4 dark:bg-white/10 sm:p-8">
            <div className="grid gap-4 sm:grid-cols-2">
              {featureRows.map((item) => (
                <div key={item} className="flex items-start gap-3 rounded-xl bg-white p-4 dark:bg-[#232323]">
                  <Check className="mt-0.5 h-5 w-5 flex-none text-[#F25828]" />
                  <p className="font-medium text-[#2f3034] dark:text-white">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="pilotage" className="px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl rounded-[2rem] bg-[#eaf3f7] p-6 dark:bg-white/10 sm:p-10 lg:p-14">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr]">
            <div>
              <p className="mb-3 text-sm font-bold uppercase tracking-[0.24em] text-[#F25828]">
                Pilotage magasin
              </p>
              <h2 className="text-4xl font-black tracking-tight text-[#2f3034] dark:text-white sm:text-5xl">
                Toutes les actions importantes au même endroit.
              </h2>
              <p className="mt-5 leading-8 text-[#4b4d52] dark:text-white/70">
                GOFID relie clients, magasins, points, récompenses et support
                dans un tableau de bord pensé pour les usages quotidiens.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {dashboardMetrics.map((metric) => (
                <div key={metric.label} className="rounded-2xl border border-black/10 bg-white/75 p-5 dark:border-white/10 dark:bg-[#232323]">
                  <metric.icon className="mb-6 h-6 w-6 text-[#F25828]" />
                  <p className="text-3xl font-black text-[#2f3034] dark:text-white">{metric.value}</p>
                  <p className="mt-1 text-sm text-[#5f6167] dark:text-white/60">{metric.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-black/10 bg-[#2f3034] px-4 py-20 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl text-center">
          <ShieldCheck className="mx-auto mb-6 h-10 w-10 text-[#F25828]" />
          <h2 className="text-4xl font-black tracking-tight sm:text-5xl">
            Pret a rendre votre fidelisation plus professionnelle ?
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-white/70">
            Lancez GOFID avec votre magasin Maduka-SP, suivez les résultats et
            gardez le lien avec vos meilleurs clients.
          </p>
          <div className="mt-8">
            <Button
              type="button"
              onClick={() => goTo("/register")}
              className="h-12 rounded-full bg-[#F25828] px-8 text-base font-semibold hover:bg-[#d94a20]"
            >
              Créer mon espace
            </Button>
          </div>
        </div>
      </section>

      <footer className="bg-[#fbfaf7] px-4 py-12 dark:bg-[#151515] sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <div className="mb-4 flex items-center gap-3">
              <Image src="/images/logoMaduka.png" alt="Maduka SP" width={48} height={48} />
              <span className="text-2xl font-black">GOFID</span>
            </div>
            <p className="max-w-md text-[#5f6167]">
              Une application web de fidélisation pensée pour les magasins
              Maduka-SP et leurs clients.
            </p>
          </div>
          <div>
            <h3 className="mb-4 font-bold">Plateforme</h3>
            <ul className="space-y-2 text-[#5f6167]">
              <li>Fidélité</li>
              <li>Récompenses</li>
              <li>Notifications</li>
            </ul>
          </div>
          <div>
            <h3 className="mb-4 font-bold">Contact</h3>
            <ul className="space-y-2 text-[#5f6167]">
              <li>contact@madukasp.com</li>
              <li>+32 494 11 69 67</li>
            </ul>
          </div>
        </div>
      </footer>

      {promptEvent && !installHidden && (
        <button
          type="button"
          onClick={installApp}
          className="fixed bottom-5 right-5 z-50 rounded-full bg-[#F25828] px-4 py-2 text-sm font-semibold text-white shadow-lg hover:bg-[#d94a20]"
        >
          Installer l'application
        </button>
      )}
    </main>
  );
}

export default function Page() {
  return <LandingPageClient />;
}
