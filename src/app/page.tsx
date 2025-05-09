"use client";
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { GofidLogoLongDark } from "@/components/Gofid-logo";
import { XIcon, Menu as MenuIcon, ArrowRightIcon, PlayIcon, CheckCircleIcon, CheckIcon, StarIcon, GiftIcon, ChartBarIcon, SmartphoneIcon, MessageCircleIcon, ShieldCheckIcon } from 'lucide-react';
//import useAutoLogin from '@/hooks/useAutoLogin';
import Image from "next/image"
// QuestionMarkCircleIcon from lucide-react
import { HelpCircle as QuestionMarkCircleIcon } from 'lucide-react';
import { LightningBoltIcon } from '@radix-ui/react-icons';
import { ScrollArea } from "@/components/ui/scroll-area"
//import { works } from "@/constants/artworks";



export default function LandingPage() {
  //  useAutoLogin({ path: "/dashboard" });
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeTab, setActiveTab] = useState('retail');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Handle scroll for navbar appearance
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  //
  // Features data
  const logos = [1, 2, 3, 4, 5, 6]
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-850 to-gray-800 text-white">
      {/* Navigation */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-gray-900/90 backdrop-blur-md shadow-lg' : 'bg-transparent'}`}>
        <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
          <Link href="/" className="flex items-center space-x-2">
            <GofidLogoLongDark width={120} height={50} />
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex space-x-8">
            <a href="#solutions" className="hover:text-blue-400 transition">Solutions</a>
            <a href="#features" className="hover:text-blue-400 transition">Fonctionnalités</a>
            <a href="#how-it-works" className="hover:text-blue-400 transition">Comment ça marche</a>
            <a href="#pricing" className="hover:text-blue-400 transition">Tarifs</a>
            <a href="#testimonials" className="hover:text-blue-400 transition">Témoignages</a>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              className="text-white"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <XIcon className="h-6 w-6" />
              ) : (
                <MenuIcon className="h-6 w-6" />
              )}
            </button>
          </div>

          <div className="hidden md:flex space-x-4">
            <Link href="/login" className="text-white hover:text-blue-400 transition px-4 py-2">
              Se connecter
            </Link>
            <Link href="/register" className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-6 py-2 transition-all shadow-lg hover:shadow-blue-500/20">
              Essai gratuit
            </Link>
          </div>
        </nav>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-gray-800 py-4 px-6 shadow-md">
            <div className="flex flex-col space-y-4">
              <a href="#solutions" className="hover:text-blue-400 transition py-2" onClick={() => setMobileMenuOpen(false)}>Solutions</a>
              <a href="#features" className="hover:text-blue-400 transition py-2" onClick={() => setMobileMenuOpen(false)}>Fonctionnalités</a>
              <a href="#how-it-works" className="hover:text-blue-400 transition py-2" onClick={() => setMobileMenuOpen(false)}>Comment ça marche</a>
              <a href="#pricing" className="hover:text-blue-400 transition py-2" onClick={() => setMobileMenuOpen(false)}>Tarifs</a>
              <a href="#testimonials" className="hover:text-blue-400 transition py-2" onClick={() => setMobileMenuOpen(false)}>Témoignages</a>
              <div className="flex flex-col space-y-2 pt-4 border-t border-gray-700">
                <Link
                  href="/login"
                  className="relative py-2 text-[18px] font-extrabold uppercase text-[#e1e1e1] transition-colors duration-400 font-inherit border-none bg-none cursor-pointer focus:text-white hover:text-white after:content-[''] after:pointer-events-none after:absolute after:bottom-[-2px] after:left-1/2 after:w-0 after:h-[2px] after:bg-white after:transition-all after:duration-400 after:ease-[cubic-bezier(0.25,0.8,0.25,1)] focus:after:w-full focus:after:left-0 hover:after:w-full hover:after:left-0"
                // style={{ transitionTimingFunction: 'cubic-bezier(0.25, 0.8, 0.25, 1)' }}
                >
                  Se connecter
                </Link>
                <Link href="/register" className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-6 py-2 text-center transition-all shadow-lg">
                  Essai gratuit
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="pt-28 pb-24 md:pt-40 md:pb-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-radial from-blue-600/10 to-transparent opacity-70"></div>
        <div className="container mx-auto px-6 relative z-10">
          <div className="flex flex-col md:flex-row items-center">
            <div className="md:w-2/3 text-center md:text-left">
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
                Fidélisez vos clients <span className="text-blue-400">intelligemment</span>
              </h1>
              <p className="text-xl text-gray-300 mb-8 max-w-xl">
                GoFid transforme chaque achat en expérience engageante avec une plateforme de fidélisation moderne, personnalisée et efficace.
              </p>
              <div className="flex flex-col sm:flex-row justify-center md:justify-start gap-4">
                <Link
                  href="/register"
                  className="px-8 py-4 bg-blue-600 hover:bg-blue-700 rounded-full text-lg font-medium transition shadow-lg hover:shadow-blue-500/30 flex items-center justify-center border-2 border-transparent hover:border-blue-400 duration-300"
                  style={{
                    transitionProperty: 'background, box-shadow, border-color',
                    transitionTimingFunction: 'cubic-bezier(0.4,0,0.2,1)',
                  }}
                >
                  <span>Commencer gratuitement</span>
                  <ArrowRightIcon className="ml-2 w-5 h-5 " />
                </Link>
                <a href="#demo" className="px-8 py-4 border border-gray-600 hover:border-blue-400 hover:bg-gray-800/50 rounded-full text-lg font-medium transition flex items-center justify-center">
                  <PlayIcon className="mr-2 w-5 h-5" />
                  <span>Voir la démo</span>
                </a>
              </div>
              <div className="mt-8 flex items-center justify-center md:justify-start">
                <div className="flex -space-x-2">
                  {[1, 2, 3, 4].map((item) => (
                    <div key={item} className={`w-10 h-10 rounded-full border-2 border-gray-900 bg-gray-${item * 100}`}></div>
                  ))}
                </div>
                <p className="ml-4 text-gray-300">
                  <span className="font-bold text-white">500+</span> commerçants satisfaits
                </p>
              </div>
            </div>

            {/* ======================== image ================================ */}
            <div className="md:w-1/3 mt-1 md:mt-0 flex justify-center">
              <div className="relative">
              {/* Effets de fond animés */}
              <div className="absolute -inset-8 md:-inset-12 z-0 overflow-hidden rounded-3xl">
                {/* Gradient animé circulaire */}
                <div className="absolute inset-0 bg-[conic-gradient(from_90deg_at_50%_50%,#3b82f620_0%,#6366f120_25%,#ec489920_50%,#3b82f620_75%,#6366f120_100%)] opacity-60 animate-[spin_6s_linear_infinite]"></div>

                {/* Formes géométriques flottantes */}
                <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-purple-500/10 rounded-full blur-xl animate-[float_8s_ease-in-out_infinite]"></div>
                <div className="absolute bottom-1/4 right-1/4 w-40 h-40 bg-blue-500/15 rounded-full blur-xl animate-[float_10s_ease-in-out_infinite_reverse]"></div>

                {/* Motif de grille subtile */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#00000010_100%)] opacity-20"></div>
              </div>

              {/* Lueur externe */}
              <div className="absolute -inset-4 md:-inset-6 bg-blue-500/10 rounded-3xl blur-2xl z-0 animate-[pulse_4s_ease-in-out_infinite]"></div>

              {/* Conteneur de l'image avec reflet */}
              <div className="relative z-10 rounded-2xl shadow-2xl overflow-hidden transform transition-all duration-500 hover:scale-[1.02] group">
                <img
                src="/images/carteFideliteMadukasp.png"
                alt="GoFid App Demo"
                className="relative z-1 w-full h-auto"
                width={200}
                height={120}
                />

                {/* Reflet animé */}
                <div className="absolute inset-0 bg-gradient-to-b from-white/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-r from-transparent via-white/40 to-transparent opacity-0 group-hover:opacity-100 animate-[shine_2s_infinite]"></div>
                </div>
              </div>
              </div>
            </div>
            {/* ================================================================= */}
            {/* <div className="md:w-1/2 mt-12 md:mt-0 flex justify-center">
              <div className="relative">
                <div className="absolute inset-0 bg-blue-600/20 blur-3xl rounded-full"></div>
                <img
                  src="/images/carteFideliteMadukasp.png"
                  alt="GoFid App Demo"
                  className="relative z-10 rounded-2xl shadow-2xl"
                  width={350}
                  height={260}
                />
              </div>
            </div> */}
          </div>
        </div>
      </section>

      {/* Clients Logo Section */}
      <section className="py-12 bg-gray-900/50 backdrop-blur-sm border-y border-gray-800">
        <div className="container mx-auto px-6">
          <p className="text-center text-gray-400 mb-8">Ils nous font confiance</p>
          {/* <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 items-center justify-items-center">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div key={item} className="h-12 w-24 bg-gray-800 rounded opacity-70 hover:opacity-100 transition"></div>
            ))}
          </div>
           */}
          {/* partener======================================================= */}
 <div className="relative w-full">
      <ScrollArea className="w-full overflow-hidden rounded-md">
        <div className="flex w-max animate-autoscroll hover:[animation-play-state:paused] gap-6 md:gap-8 p-4">
          {[...Array(2)].map((_, setIndex) => (
            <div key={setIndex} className="flex shrink-0 gap-6 md:gap-8">
              {logos.map((item) => (
                <div
                  key={`${setIndex}-${item}`}
                  className="relative h-20 w-40 md:h-24 md:w-48 rounded-lg overflow-hidden shadow-lg hover:scale-105 transition-transform duration-300 bg-white flex items-center justify-center p-2"
                >
                  <div className="bg-gray-200 w-full h-full rounded opacity-80 hover:opacity-100 transition-opacity">
                    <Image
                      src={`/images/partners/partner-${item}.png`}
                      alt={`Partenaire ${item}`}
                      width={192}
                      height={96}
                      className="object-contain w-full h-full"
                      loading="lazy"
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-br from-transparent via-primary/10 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
          {/* <div className="relative w-full overflow-auto py-8">
           
          <div className="overflow-x-scroll">
  <div className="flex w-max animate-[autoscroll_20s_linear_infinite] hover:[animation-play-state:paused] gap-6 md:gap-8 whitespace-nowrap">
    {[...Array(2)].map((_, setIndex) => (
      <div key={setIndex} className="flex shrink-0 gap-6 md:gap-8">
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <div
            key={`${setIndex}-${item}`}
            className="relative h-20 w-40 md:h-24 md:w-48 rounded-lg overflow-hidden shadow-lg hover:scale-105 transition-transform duration-300 bg-white flex items-center justify-center p-2"
          >
            <div className="bg-gray-200 w-full h-full rounded opacity-80 hover:opacity-100 transition-opacity">
              <img src={`/partners/partner-${item}.png`} alt="Partenaire" className="object-contain w-full h-full" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-transparent via-primary/10 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
          </div>
        ))}
      </div>
    ))}
  </div>
</div>


          

          </div> */}
          {/* partener===================================================== */}

















        </div>
      </section>

      {/* Solutions Section */}
      <section id="solutions" className="container mx-auto px-6 py-24">
        <h2 className="text-4xl font-bold mb-4 text-center">Solutions adaptées à tous les secteurs</h2>
        <p className="text-gray-300 text-center max-w-3xl mx-auto mb-16">
          GoFid s'adapte parfaitement à votre domaine d'activité avec des fonctionnalités spécifiques pour maximiser l'engagement client.
        </p>

        <div className="mb-12 flex justify-center">
          <div className="inline-flex rounded-full p-1 bg-gray-800">
            <button
              className={`px-6 py-3 rounded-full text-sm font-medium transition ${activeTab === 'retail' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:text-white'}`}
              onClick={() => setActiveTab('retail')}
            >
              Commerce de détail
            </button>
            <button
              className={`px-6 py-3 rounded-full text-sm font-medium transition ${activeTab === 'restaurant' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:text-white'}`}
              onClick={() => setActiveTab('restaurant')}
            >
              Restauration
            </button>
            <button
              className={`px-6 py-3 rounded-full text-sm font-medium transition ${activeTab === 'beauty' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:text-white'}`}
              onClick={() => setActiveTab('beauty')}
            >
              Beauté & Bien-être
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="order-2 md:order-1">
            <h3 className="text-2xl font-bold mb-4">
              {activeTab === 'retail' && "Transformez vos clients en ambassadeurs de marque"}
              {activeTab === 'restaurant' && "Remplissez vos tables et fidélisez vos gourmets"}
              {activeTab === 'beauty' && "Créez une communauté fidèle autour de votre salon"}
            </h3>
            <p className="text-gray-300 mb-6">
              {activeTab === 'retail' && "Avec GoFid, offrez une expérience de fidélisation omnicanale. Récompensez vos clients pour leurs achats, leurs visites et leurs partages sur les réseaux sociaux."}
              {activeTab === 'restaurant' && "GoFid aide votre restaurant à fidéliser la clientèle avec des offres personnalisées, des récompenses pour les réservations et des promotions ciblées pendant les heures creuses."}
              {activeTab === 'beauty' && "Fidélisez votre clientèle avec des programmes de fidélité qui récompensent les visites régulières, encouragent les réservations en ligne et stimulent les ventes de produits."}
            </p>
            <ul className="space-y-4 mb-8">
              {[1, 2, 3].map((item) => (
                <li key={item} className="flex items-start">
                  <div className="flex-shrink-0 mt-1">
                    <CheckCircleIcon className="h-5 w-5 text-blue-400" />
                  </div>
                  <p className="ml-3 text-gray-300">
                    {activeTab === 'retail' && retailFeatures[item - 1]}
                    {activeTab === 'restaurant' && restaurantFeatures[item - 1]}
                    {activeTab === 'beauty' && beautyFeatures[item - 1]}
                  </p>
                </li>
              ))}
            </ul>
            <Link href={`/solutions/${activeTab}`} className="text-blue-400 flex items-center hover:text-blue-300 transition font-medium">
              <span>En savoir plus</span>
              <ArrowRightIcon className="ml-2 w-4 h-4" />
            </Link>
          </div>
          <div className="order-1 md:order-2 flex justify-center">
            <div className="relative">
              <div className="absolute inset-0 bg-blue-600/20 rounded-2xl blur-2xl"></div>
              <img
                src="/api/placeholder/450/360"
                alt={`Solution ${activeTab}`}
                className="relative rounded-2xl shadow-xl border border-gray-700"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="container mx-auto px-6 py-24">
        <h2 className="text-4xl font-bold mb-4 text-center">Fonctionnalités puissantes et intuitives</h2>
        <p className="text-gray-300 text-center max-w-3xl mx-auto mb-16">
          GoFid combine technologie avancée et simplicité d'utilisation pour offrir une expérience de fidélisation exceptionnelle.
        </p>
        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-gray-800/50 backdrop-blur-sm p-8 rounded-xl border border-gray-700/50 hover:border-blue-500/30 transition transform hover:-translate-y-1 group"
            >
              <div className="w-14 h-14 bg-blue-600/20 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-blue-600/30 transition">
                <feature.icon className="w-7 h-7 text-blue-400" />
              </div>
              <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
              <p className="text-gray-400">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-24 bg-gradient-to-b from-gray-800 to-gray-900">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-bold mb-4 text-center">Comment ça marche</h2>
          <p className="text-gray-300 text-center max-w-3xl mx-auto mb-16">
            Mettre en place GoFid est simple et rapide. Suivez ces étapes pour transformer votre programme de fidélité.
          </p>

          <div className="grid md:grid-cols-4 gap-8">
            {howItWorks.map((step, index) => (
              <div key={index} className="relative">
                {index < howItWorks.length - 1 && (
                  <div className="hidden md:block absolute top-12 left-full w-full h-0.5 bg-gradient-to-r from-blue-500 to-transparent" style={{ width: 'calc(100% - 3rem)' }}></div>
                )}
                <div className="flex flex-col items-center text-center">
                  <div className="w-24 h-24 rounded-full bg-blue-600/20 flex items-center justify-center mb-6 relative z-10">
                    <span className="text-3xl font-bold text-blue-400">{index + 1}</span>
                  </div>
                  <h3 className="text-xl font-bold mb-3">{step.title}</h3>
                  <p className="text-gray-400">{step.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-16 text-center">
            <Link href="/demo" className="inline-flex items-center px-8 py-4 bg-white text-blue-600 hover:bg-gray-100 rounded-full text-lg font-medium transition shadow-lg">
              <PlayIcon className="mr-2 w-5 h-5" />
              <span>Voir la démonstration complète</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="container mx-auto px-6 py-24">
        <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-12">
          <h2 className="text-3xl font-bold mb-12 text-center">Impact concret sur votre activité</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <p className="text-blue-400 text-4xl md:text-5xl font-bold">{stat.value}</p>
                <p className="text-gray-300 mt-2">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="container mx-auto px-6 py-24">
        <h2 className="text-4xl font-bold mb-4 text-center">Des tarifs transparents</h2>
        <p className="text-gray-300 text-center max-w-3xl mx-auto mb-16">
          Choisissez le plan qui correspond à vos besoins, sans mauvaises surprises.
        </p>

        <div className="grid md:grid-cols-3 gap-8">
          {pricing.map((plan, index) => (
            <div
              key={index}
              className={`rounded-2xl p-8 border ${plan.popular ? 'bg-blue-600/10 border-blue-500/50 relative' : 'bg-gray-800/50 border-gray-700/50'}`}
            >
              {plan.popular && (
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                  <span className="bg-blue-600 text-white text-sm font-medium px-4 py-1 rounded-full">Plus populaire</span>
                </div>
              )}
              <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
              <p className="text-gray-400 mb-6">{plan.description}</p>
              <div className="mb-6">
                <span className="text-4xl font-bold">{plan.price}€</span>
                <span className="text-gray-400">/mois</span>
              </div>
              <ul className="space-y-3 mb-8">
                {plan.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-start">
                    <CheckIcon className="h-5 w-5 text-blue-400 flex-shrink-0 mt-0.5" />
                    <span className="ml-3 text-gray-300">{feature}</span>
                  </li>
                ))}
              </ul>
              <Link
                href={plan.link}
                className={`block text-center py-3 px-6 rounded-lg font-medium transition ${plan.popular
                  ? 'bg-blue-600 hover:bg-blue-700 text-white'
                  : 'bg-gray-700 hover:bg-gray-600 text-white'
                  }`}
              >
                {plan.buttonText}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="bg-gray-900 py-24">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-bold mb-4 text-center">Ce que nos clients disent</h2>
          <p className="text-gray-300 text-center max-w-3xl mx-auto mb-16">
            Découvrez comment GoFid aide des commerçants à développer leur activité.
          </p>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div
                key={index}
                className="bg-gray-800/50 backdrop-blur-sm p-8 rounded-xl border border-gray-700/50 hover:border-blue-500/20 transition"
              >
                <div className="flex mb-6">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <StarIcon key={star} className="h-5 w-5 text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-300 mb-6 italic">"{testimonial.quote}"</p>
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-blue-500 rounded-full"></div>
                  <div className="ml-4">
                    <p className="font-bold">{testimonial.name}</p>
                    <p className="text-sm text-gray-400">{testimonial.company}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-16 text-center">
            <Link href="/testimonials" className="inline-flex items-center px-6 py-3 border border-gray-600 hover:border-blue-400 rounded-full transition">
              <span>Voir tous les témoignages</span>
              <ArrowRightIcon className="ml-2 w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="container mx-auto px-6 py-24">
        <h2 className="text-4xl font-bold mb-4 text-center">Questions fréquentes</h2>
        <p className="text-gray-300 text-center max-w-3xl mx-auto mb-16">
          Tout ce que vous devez savoir sur GoFid et notre programme de fidélisation.
        </p>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {faqs.map((faq, index) => (
            <div key={index} className="border-b border-gray-700 pb-6">
              <h3 className="text-xl font-bold mb-3 flex items-start">
                <QuestionMarkCircleIcon className="w-6 h-6 text-blue-400 mr-2 flex-shrink-0" />
                <span>{faq.question}</span>
              </h3>
              <p className="text-gray-400 pl-8">{faq.answer}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link href="/faq" className="text-blue-400 hover:text-blue-300 transition">
            Voir toutes les questions fréquentes
          </Link>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-blue-600 opacity-10"></div>
        <div className="absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-500 to-transparent"></div>
        <div className="absolute left-0 right-0 bottom-0 h-px bg-gradient-to-r from-transparent via-blue-500 to-transparent"></div>
        <div className="container mx-auto px-6 text-center relative z-10">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Prêt à transformer votre expérience client ?</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto text-gray-300">
            Rejoignez des centaines de commerçants qui boostent leur fidélisation avec GoFid.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/register" className="px-8 py-4 bg-blue-600 hover:bg-blue-700 rounded-full text-lg font-medium transition shadow-lg hover:shadow-blue-500/30">
              Commencer gratuitement
            </Link>
            <Link href="/contact" className="px-8 py-4 bg-gray-800 hover:bg-gray-700 rounded-full text-lg font-medium transition">
              Contacter un expert
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 pt-16 pb-6 border-t border-gray-800">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-16">
            <div className="col-span-2">
              <Link href="/" className="inline-block mb-6">
                <GofidLogoLongDark width={120} height={50} />
              </Link>
              <p className="text-gray-400 mb-4">
                GoFid révolutionne la fidélisation client avec une plateforme intelligente qui récompense chaque interaction.
              </p>
              <div className="flex space-x-4">
                {socialLinks.map((social, index) => (
                  <a
                    key={index}
                    href={social.link}
                    className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-blue-600 transition"
                  >
                    <social.icon className="w-5 h-5 text-white" />
                  </a>
                ))}
              </div>
            </div>
            <div>
              <h3 className="font-bold mb-4">Produit</h3>
              <ul className="space-y-2">
                {['Fonctionnalités', 'Tarifs', 'Témoignages', 'FAQ'].map((item, i) => (
                  <li key={i}>
                    <a href={`#${item.toLowerCase()}`} className="text-gray-400 hover:text-blue-400 transition">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-bold mb-4">Solutions</h3>
              <ul className="space-y-2">
                {['Commerce de détail', 'Restauration', 'Beauté & Bien-être', 'Services'].map((item, i) => (
                  <li key={i}>
                    <a href="#" className="text-gray-400 hover:text-blue-400 transition">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-bold mb-4">Entreprise</h3>
              <ul className="space-y-2">
                {['À propos', 'Blog', 'Carrières', 'Contact', 'Partenaires'].map((item, i) => (
                  <li key={i}>
                    <a href="#" className="text-gray-400 hover:text-blue-400 transition">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-6 flex flex-col md:flex-row items-center justify-between">
            <p className="text-gray-400">&copy; {new Date().getFullYear()} GoFid. Tous droits réservés.</p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              {['Mentions légales', 'Politique de confidentialité', 'CGU'].map((item, i) => (
                <a key={i} href="#" className="text-gray-400 hover:text-blue-400 transition text-sm">
                  {item}
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Solution-specific features
const retailFeatures = [
  "Programme de fidélité basé sur les points avec récompenses pour chaque euro dépensé",
  "Campagnes personnalisées en fonction des préférences et de l'historique d'achat",
  "Intégration facile avec votre système de caisse et votre plateforme e-commerce"
];

const restaurantFeatures = [
  "Récompenses pour les réservations en ligne et commandes à emporter",
  "Promotions automatisées pendant les heures creuses pour optimiser le remplissage",
  "Offres spéciales pour les anniversaires et occasions importantes de vos clients"
];

const beautyFeatures = [
  "Système de réservation intégré avec rappels automatiques et fidélisation",
  "Recommandations de produits personnalisées basées sur les services utilisés",
  "Programme de parrainage pour attirer de nouveaux clients"
];

// How it works steps
const howItWorks = [
  {
    title: "Inscrivez-vous",
    description: "Créez votre compte et configurez votre profil d'entreprise en quelques minutes."
  },
  {
    title: "Personnalisez",
    description: "Définissez vos règles de fidélisation, récompenses et campagnes selon vos objectifs."
  },
  {
    title: "Intégrez",
    description: "Connectez GoFid à vos systèmes existants avec nos intégrations simples."
  },
  {
    title: "Lancez",
    description: "Invitez vos clients à rejoindre votre programme et commencez à les fidéliser."
  }
];

// Stats section data
const stats = [
  { value: "+32%", label: "Augmentation du taux de fidélisation" },
  { value: "+28%", label: "Hausse du panier moyen" },
  { value: "+46%", label: "Plus de visites répétées" },
  { value: "1000+", label: "Installations actives" }
];

// Pricing plans
const pricing = [
  {
    name: "Démarrage",
    description: "Parfait pour les petites entreprises",
    price: "29",
    features: [
      "Jusqu'à 500 clients",
      "Programme de points basique",
      "Application mobile personnalisée",
      "Support par email",
      "1 utilisateur admin"
    ],
    buttonText: "Essai gratuit de 14 jours",
    link: "/register",
    popular: false
  },
  {
    name: "Pro",
    description: "Pour les entreprises en croissance",
    price: "79",
    features: [
      "Jusqu'à 2000 clients",
      "Campagnes personnalisées",
      "Analytiques avancées",
      "Intégrations multiples",
      "Support prioritaire",
      "3 utilisateurs admin"
    ],
    buttonText: "Commencer maintenant",
    link: "/register",
    popular: true
  },
  {
    name: "Entreprise",
    description: "Solutions sur mesure",
    price: "249",
    features: [
      "Clients illimités",
      "API complète",
      "Multiple points de vente",
      "Intégrations personnalisées",
      "Support dédié 24/7",
      "Utilisateurs illimités"
    ],
    buttonText: "Contacter les ventes",
    link: "/contact",
    popular: false
  }
];

// FAQ items
const faqs = [
  {
    question: "Comment mes clients accèdent-ils au programme de fidélité ?",
    answer: "Vos clients peuvent rejoindre votre programme via notre application mobile, un QR code sur votre site ou en magasin, ou par inscription directe lors d'un achat."
  },
  {
    question: "GoFid s'intègre-t-il avec mon système de caisse existant ?",
    answer: "Oui, GoFid s'intègre avec la plupart des systèmes de caisse populaires, ainsi qu'avec les plateformes e-commerce comme Shopify, WooCommerce et Magento."
  },
  {
    question: "Puis-je personnaliser les règles de mon programme de fidélité ?",
    answer: "Absolument ! Vous pouvez définir vos propres règles d'attribution de points, créer des récompenses personnalisées et ajuster tous les paramètres selon vos besoins."
  },
  {
    question: "Comment mesurer le retour sur investissement de mon programme ?",
    answer: "Notre tableau de bord analytique fournit des métriques détaillées sur l'engagement client, la fréquence d'achat, le panier moyen et d'autres KPIs importants."
  }
];

// Social media links
const socialLinks = [
  {
    icon: (props: React.SVGProps<SVGSVGElement>) => (
      <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" >
        <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z" />
      </svg>
    ),
    link: "#"
  },
  {
    icon: (props: React.SVGProps<SVGSVGElement>) => (
      <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" >
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
      </svg>
    ),
    link: "#"
  },
  {
    icon: (props: React.SVGProps<SVGSVGElement>) => (
      <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" >
        <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
      </svg>
    ),
    link: "#"
  },
  {
    icon: (props: React.SVGProps<SVGSVGElement>) => (
      <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" >
        <path d="M22.675 0h-21.35c-.732 0-1.325.593-1.325 1.325v21.351c0 .731.593 1.324 1.325 1.324h11.495v-9.294h-3.128v-3.622h3.128v-2.671c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12v9.293h6.116c.73 0 1.323-.593 1.323-1.325v-21.35c0-.732-.593-1.325-1.325-1.325z" />
      </svg>
    ),
    link: "#"
  }
];

// Features data
const features = [
  {
    icon: LightningBoltIcon,
    title: "Programme de fidélité omnicanal",
    description: "Offrez une expérience cohérente à vos clients sur tous les points de contact - magasin physique, en ligne et mobile.",
  },
  {
    icon: GiftIcon,
    title: "Récompenses personnalisées",
    description: "Créez des offres sur mesure basées sur l'historique d'achat et les préférences de vos clients.",
  },
  {
    icon: ChartBarIcon,
    title: "Analytiques avancées",
    description: "Obtenez des insights précieux sur le comportement de vos clients et l'efficacité de votre programme.",
  },
  {
    icon: SmartphoneIcon,
    title: "Application mobile intégrée",
    description: "Permettez à vos clients de consulter leurs points, récompenses et offres directement depuis leur smartphone.",
  },
  {
    icon: MessageCircleIcon,
    title: "Engagement multicanal",
    description: "Communiquez avec vos clients via email, SMS, et notifications push pour des campagnes ciblées et efficaces.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Sécurité des données",
    description: "Protégez les informations de vos clients avec un système conforme au RGPD et des protocoles de sécurité avancés.",
  },]

const testimonials = [
  {
    quote: "GoFid nous a permis de fidéliser notre clientèle et d'augmenter significativement notre chiffre d'affaires.",
    name: "Marie D.",
    company: "Maduka-sp "
  },
  {
    quote: "Une solution simple à mettre en place et très appréciée par nos clients.",
    name: "Thomas R.",
    company: "Afroshop",
  },
  {
    quote: "Le support client est exceptionnel et l'application est incroyablement intuitive.",
    name: "Sophie M.",
    company: "Boutique Mode & Style",
  },
];

// "use client";
// import Link from 'next/link';
// import { GofidLogoLongDark } from "@/components/Gofid-logo";
// //import useAutoLogin from '@/hooks/useAutoLogin';
// export default function LandingPage() {
// //  useAutoLogin({ path: "/dashboard" });
//   return (
//     <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white">
//       {/* Navigation */}
//       <header className="fixed top-0 left-0 right-0 z-50 bg-gray-900/80 backdrop-blur-sm border-b border-gray-800">
//         <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
//           <Link href="/" className="flex items-center space-x-2 group">
//             <GofidLogoLongDark width={120} height={50} />
//           </Link>
//           <div className="hidden md:flex space-x-8">
//             <a href="#features" className="hover:text-blue-400 transition">Fonctionnalités</a>
//             <a href="#how-it-works" className="hover:text-blue-400 transition">Comment ça marche</a>
//             <a href="#testimonials" className="hover:text-blue-400 transition">Témoignages</a>
//           </div>
//           <Link href="/login" className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-6 py-2 transition-all">
//             Se connecter
//           </Link>
//         </nav>
//       </header>

//       {/* Hero Section */}
//       <section className="container mx-auto px-6 pt-24 pb-36 text-center">
//         <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight animate-fade-in">
//           Transformez chaque achat <br />
//           <span className="text-blue-400">en récompenses</span>
//         </h1>
//         <p className="text-xl text-gray-300 mb-12 max-w-3xl mx-auto">
//           GoFid révolutionne la fidélité client avec une plateforme intelligente qui récompense chaque interaction.
//         </p>
//         <div className="flex flex-col sm:flex-row justify-center gap-4">
//           <Link href="/register" className="px-8 py-4 bg-blue-600 hover:bg-blue-700 rounded-full text-lg font-medium transition">
//             Commencer gratuitement
//           </Link>
//           <a href="#demo" className="px-8 py-4 border border-gray-600 hover:border-blue-400 rounded-full text-lg font-medium transition">
//             Voir la démo
//           </a>
//         </div>
//       </section>

//       {/* Features Section */}
//       <section id="features" className="container mx-auto px-6 py-24">
//         <h2 className="text-4xl font-bold mb-16 text-center">Pourquoi choisir GoFid ?</h2>
//         <div className="grid md:grid-cols-3 gap-12">
//           {features.map((feature, index) => (
//             <div
//               key={index}
//               className="bg-gray-800 p-8 rounded-xl hover:bg-gray-700 transition transform hover:scale-105"
//             >
//               <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center mb-6">
//                 <feature.icon className="w-6 h-6 text-white" />
//               </div>
//               <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
//               <p className="text-gray-400">{feature.description}</p>
//             </div>
//           ))}
//         </div>
//       </section>

//       {/* Testimonials Section */}
//       <section id="testimonials" className="bg-gray-900 py-24">
//         <div className="container mx-auto px-6 text-center">
//           <h2 className="text-4xl font-bold mb-12">Ils nous font confiance</h2>
//           <div className="grid md:grid-cols-3 gap-8">
//             {testimonials.map((testimonial, index) => (
//               <div
//                 key={index}
//                 className="bg-gray-800 p-6 rounded-lg shadow-md hover:shadow-lg transition"
//               >
//                 <p className="text-gray-300 italic mb-4">"{testimonial.quote}"</p>
//                 <div className="flex items-center justify-center space-x-4">
//                   <div className="w-12 h-12 bg-blue-500 rounded-full"></div>
//                   <div>
//                     <p className="font-bold">{testimonial.name}</p>
//                     <p className="text-sm text-gray-400">{testimonial.company}</p>
//                   </div>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* CTA Section */}
//       <section className="bg-blue-600 py-24">
//         <div className="container mx-auto px-6 text-center text-white">
//           <h2 className="text-3xl md:text-4xl font-bold mb-6">Prêt à transformer votre expérience client ?</h2>
//           <p className="text-xl mb-8 max-w-2xl mx-auto">
//             Rejoignez des centaines de commerçants qui boostent leur fidélisation avec GoFid.
//           </p>
//           <Link href="/register" className="inline-block px-8 py-4 bg-white text-blue-600 hover:bg-gray-100 rounded-full text-lg font-medium transition">
//             Créer un compte gratuit
//           </Link>
//         </div>
//       </section>

//       {/* Footer */}
//       <footer className="bg-gray-900 py-6">
//         <div className="container mx-auto px-6 text-center text-gray-400">
//           <p>&copy; {new Date().getFullYear()} GoFid. Tous droits réservés.</p>
//         </div>
//       </footer>
//     </div>
//   );
// }

// const features = [
//   {
//     icon: LightningBoltIcon,
//     title: "Gain de temps",
//     description: "Automatisation complète du programme de fidélité avec gestion en temps réel.",
//   },
//   {
//     icon: ScaleIcon,
//     title: "Équitable",
//     description: "Système de points transparent et équitable pour vos clients.",
//   },
//   {
//     icon: ChartBarIcon,
//     title: "Analytiques",
//     description: "Tableaux de bord complets pour suivre l'engagement de vos clients.",
//   },
// ];

// const testimonials = [
//   {
//     quote: "GoFid nous a permis de fidéliser notre clientèle et d'augmenter significativement notre chiffre d'affaires.",
//     name: "Marie D.",
//     company: "Boulangerie Les Délices",
//   },
//   {
//     quote: "Une solution simple à mettre en place et très appréciée par nos clients.",
//     name: "Thomas R.",
//     company: "Restaurant Le Gourmet",
//   },
//   {
//     quote: "Le support client est exceptionnel et l'application est incroyablement intuitive.",
//     name: "Sophie M.",
//     company: "Boutique Mode & Style",
//   },
// ];

// function LightningBoltIcon(props: React.SVGProps<SVGSVGElement>) {
//   return (
//     <svg {...props} viewBox="0 0 20 20" fill="currentColor">
//       <path
//         fillRule="evenodd"
//         d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z"
//         clipRule="evenodd"
//       />
//     </svg>
//   );
// }

// function ScaleIcon(props: React.SVGProps<SVGSVGElement>) {
//   return (
//     <svg {...props} viewBox="0 0 20 20" fill="currentColor">
//       <path
//         fillRule="evenodd"
//         d="M10 2a1 1 0 011 1v1.323l3.954 1.582 1.599-.8a1 1 0 01.894 1.79l-1.233.616 1.738 5.42a1 1 0 01-.285 1.05A3.989 3.989 0 0115 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.715-5.349L11 6.477V16h2a1 1 0 110 2H7a1 1 0 110-2h2V6.477L6.237 7.582l1.715 5.349a1 1 0 01-.285 1.05A3.989 3.989 0 015 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.738-5.42-1.233-.617a1 1 0 01.894-1.788l1.599.799L9 4.323V3a1 1 0 011-1zm-5 8.274l-.818 2.552c.25.112.526.174.818.174.292 0 .569-.062.818-.174L5 10.274zm10 0l-.818 2.552c.25.112.526.174.818.174.292 0 .569-.062.818-.174L15 10.274z"
//         clipRule="evenodd"
//       />
//     </svg>
//   );
// }

// function ChartBarIcon(props: React.SVGProps<SVGSVGElement>) {
//   return (
//     <svg {...props} viewBox="0 0 20 20" fill="currentColor">
//       <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
//     </svg>
//   );
// }