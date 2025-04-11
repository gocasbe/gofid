"use client";
import Link from 'next/link';
import { GofidLogoLongDark } from "@/components/Gofid-logo";
//import useAutoLogin from '@/hooks/useAutoLogin';
export default function LandingPage() {
//  useAutoLogin({ path: "/dashboard" });
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white">
      {/* Navigation */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-gray-900/80 backdrop-blur-sm border-b border-gray-800">
        <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
          <Link href="/" className="flex items-center space-x-2 group">
            <GofidLogoLongDark width={120} height={50} />
          </Link>
          <div className="hidden md:flex space-x-8">
            <a href="#features" className="hover:text-blue-400 transition">Fonctionnalités</a>
            <a href="#how-it-works" className="hover:text-blue-400 transition">Comment ça marche</a>
            <a href="#testimonials" className="hover:text-blue-400 transition">Témoignages</a>
          </div>
          <Link href="/login" className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-6 py-2 transition-all">
            Se connecter
          </Link>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-6 pt-24 pb-36 text-center">
        <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight animate-fade-in">
          Transformez chaque achat <br />
          <span className="text-blue-400">en récompenses</span>
        </h1>
        <p className="text-xl text-gray-300 mb-12 max-w-3xl mx-auto">
          GoFid révolutionne la fidélité client avec une plateforme intelligente qui récompense chaque interaction.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Link href="/register" className="px-8 py-4 bg-blue-600 hover:bg-blue-700 rounded-full text-lg font-medium transition">
            Commencer gratuitement
          </Link>
          <a href="#demo" className="px-8 py-4 border border-gray-600 hover:border-blue-400 rounded-full text-lg font-medium transition">
            Voir la démo
          </a>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="container mx-auto px-6 py-24">
        <h2 className="text-4xl font-bold mb-16 text-center">Pourquoi choisir GoFid ?</h2>
        <div className="grid md:grid-cols-3 gap-12">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-gray-800 p-8 rounded-xl hover:bg-gray-700 transition transform hover:scale-105"
            >
              <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center mb-6">
                <feature.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
              <p className="text-gray-400">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="bg-gray-900 py-24">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-4xl font-bold mb-12">Ils nous font confiance</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div
                key={index}
                className="bg-gray-800 p-6 rounded-lg shadow-md hover:shadow-lg transition"
              >
                <p className="text-gray-300 italic mb-4">"{testimonial.quote}"</p>
                <div className="flex items-center justify-center space-x-4">
                  <div className="w-12 h-12 bg-blue-500 rounded-full"></div>
                  <div>
                    <p className="font-bold">{testimonial.name}</p>
                    <p className="text-sm text-gray-400">{testimonial.company}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-blue-600 py-24">
        <div className="container mx-auto px-6 text-center text-white">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Prêt à transformer votre expérience client ?</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Rejoignez des centaines de commerçants qui boostent leur fidélisation avec GoFid.
          </p>
          <Link href="/register" className="inline-block px-8 py-4 bg-white text-blue-600 hover:bg-gray-100 rounded-full text-lg font-medium transition">
            Créer un compte gratuit
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 py-6">
        <div className="container mx-auto px-6 text-center text-gray-400">
          <p>&copy; {new Date().getFullYear()} GoFid. Tous droits réservés.</p>
        </div>
      </footer>
    </div>
  );
}

const features = [
  {
    icon: LightningBoltIcon,
    title: "Gain de temps",
    description: "Automatisation complète du programme de fidélité avec gestion en temps réel.",
  },
  {
    icon: ScaleIcon,
    title: "Équitable",
    description: "Système de points transparent et équitable pour vos clients.",
  },
  {
    icon: ChartBarIcon,
    title: "Analytiques",
    description: "Tableaux de bord complets pour suivre l'engagement de vos clients.",
  },
];

const testimonials = [
  {
    quote: "GoFid nous a permis de fidéliser notre clientèle et d'augmenter significativement notre chiffre d'affaires.",
    name: "Marie D.",
    company: "Boulangerie Les Délices",
  },
  {
    quote: "Une solution simple à mettre en place et très appréciée par nos clients.",
    name: "Thomas R.",
    company: "Restaurant Le Gourmet",
  },
  {
    quote: "Le support client est exceptionnel et l'application est incroyablement intuitive.",
    name: "Sophie M.",
    company: "Boutique Mode & Style",
  },
];

function LightningBoltIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} viewBox="0 0 20 20" fill="currentColor">
      <path
        fillRule="evenodd"
        d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function ScaleIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} viewBox="0 0 20 20" fill="currentColor">
      <path
        fillRule="evenodd"
        d="M10 2a1 1 0 011 1v1.323l3.954 1.582 1.599-.8a1 1 0 01.894 1.79l-1.233.616 1.738 5.42a1 1 0 01-.285 1.05A3.989 3.989 0 0115 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.715-5.349L11 6.477V16h2a1 1 0 110 2H7a1 1 0 110-2h2V6.477L6.237 7.582l1.715 5.349a1 1 0 01-.285 1.05A3.989 3.989 0 015 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.738-5.42-1.233-.617a1 1 0 01.894-1.788l1.599.799L9 4.323V3a1 1 0 011-1zm-5 8.274l-.818 2.552c.25.112.526.174.818.174.292 0 .569-.062.818-.174L5 10.274zm10 0l-.818 2.552c.25.112.526.174.818.174.292 0 .569-.062.818-.174L15 10.274z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function ChartBarIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} viewBox="0 0 20 20" fill="currentColor">
      <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
    </svg>
  );
}