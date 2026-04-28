"use client";
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { XIcon, Menu as MenuIcon, ArrowRightIcon, CheckCircleIcon, StarIcon, ChartBarIcon, GiftIcon, SmartphoneIcon, MessageCircleIcon, ShieldCheckIcon } from 'lucide-react';
import Image from "next/image";
import { HelpCircle as QuestionMarkCircleIcon } from 'lucide-react';
import { LightningBoltIcon } from '@radix-ui/react-icons';
import { motion } from "framer-motion";
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { colors, orange } from '@/utils/colors';
import { usePwaInstallPrompt } from "@/hooks/usePwaInstallPrompt";

// Animation variants
const sectionVariants = {
  hidden: { opacity: 0, y: 50 },
  visible: { opacity: 1, y: 0 }
  
};

function LandingPageClient() {

  // useEffect(() => {
  //   // Initialiser OneSignal quand l'application démarre
  //   // initializeOneSignal();
  //   OneSignalInitializer()
  // }, []);
  // useEffect(() => {
  //   OneSignal.init({
  //     appId: "52fe795c-986f-4ea3-8c10-5dae2fa3d255",
  //     notifyButton: {
  //       enable: true,
  //       prenotify: true,
  //       showCredit: false,
  //       text: {
  //         'tip.state.unsubscribed': 'Recevez les notifications',
  //         'tip.state.subscribed': "Vous êtes abonné aux notifications",
  //         'tip.state.blocked': "Vous avez bloqué les notifications",
  //         'message.prenotify': "Cliquez pour vous abonner aux notifications",
  //         'message.action.subscribed': "Merci pour votre abonnement !",
  //         "dialog.blocked.message": "",
  //         "dialog.blocked.title": "",
  //         "dialog.main.button.subscribe": "",
  //         "dialog.main.button.unsubscribe": "",
  //         "dialog.main.title": "",
  //         "message.action.resubscribed": "",
  //         "message.action.subscribing": "",
  //         "message.action.unsubscribed": ""
  //       }
  //     },
  //     // Permet d'autoriser l'utilisation de OneSignal sur localhost comme si c'était une origine sécurisée (HTTPS).
  //     allowLocalhostAsSecureOrigin: true,
  //   });
  // }, []);

  // useEffect(() => {
  //   initializeOneSignal();
  // }, []);
  
  const [isClient, setIsClient] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeTab, setActiveTab] = useState('retail');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const promptEvent = usePwaInstallPrompt();
  const [hidden, setHidden] = useState(false);

  const handleNavigation = (href: string) => {
    setLoading(true);
    router.push(href);
  };

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleInstallClick = async () => {
    if (promptEvent) {
      await promptEvent.prompt();
      const result = await promptEvent.userChoice;
      if (result.outcome === "accepted") {
        setHidden(true);
      }
    }
  };

  // Ajoute une fonction utilitaire pour détecter iOS
  function isIOS() {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
    return /iphone|ipad|ipod/i.test(navigator.userAgent);
  }

  return (
    <div className="min-h-screen bg-white text-gray-900">
      {loading && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70">
          <div className="flex flex-col items-center space-y-4 animate-pulse">
            <Loader2 className="h-10 w-10 text-white animate-spin" />
            <p className="text-white text-sm">Chargement en cours...</p>
          </div>
        </div>
      )}
      
      {/* Navigation */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-white shadow-sm' : `bg-[${colors.orange}10]`}`}>
        <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div onClick={() => router.push('/')} className="flex items-center space-x-0 cursor-pointer">
            {/* <GofidLogoLongDark width={120} height={50} /> */}
            <Image
              src="/images/logoMaduka.png"
              alt="Logo"
              width={100}
              height={100}
              className="ml-0 md:w-[100px] md:h-[100px] w-[80px] h-[80px]"
              loading="eager"
              style={{ width: 'auto', height: 'auto' }}
            />
            {/* <span className="text-2xl font-bold" style={{ color: colors.orange }}>Maduka</span>
            <span className="text-2xl font-bold" style={{ color: colors.darkGray }}>SP</span> */}
          </div>
          <div className="hidden md:flex space-x-8">
            <a href="#solutions" className="text-lg font-medium hover:text-orange-600 transition-all duration-300 relative after:content-[''] after:absolute after:w-0 after:h-0.5 after:bg-orange-600 after:left-0 after:-bottom-1 after:transition-all after:duration-300 hover:after:w-full" style={{ color: colors.darkGray }}>Solutions</a>
            <a href="#features" className="text-lg font-medium hover:text-orange-600 transition-all duration-300 relative after:content-[''] after:absolute after:w-0 after:h-0.5 after:bg-orange-600 after:left-0 after:-bottom-1 after:transition-all after:duration-300 hover:after:w-full" style={{ color: colors.darkGray }}>Fonctionnalités</a>
            <a href="#how-it-works" className="text-lg font-medium hover:text-orange-600 transition-all duration-300 relative after:content-[''] after:absolute after:w-0 after:h-0.5 after:bg-orange-600 after:left-0 after:-bottom-1 after:transition-all after:duration-300 hover:after:w-full" style={{ color: colors.darkGray }}>Comment ça marche</a>
          </div>
          <div className="md:hidden">
            <button style={{ color: colors.darkGray }} onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <XIcon className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
            </button>
          </div>
          <div className="hidden md:flex space-x-4">
            <div onClick={() => handleNavigation('/login')} className="text-lg font-medium hover:text-orange-600 transition-all duration-300 relative after:content-[''] after:absolute after:w-0 after:h-0.5 after:bg-orange-600 after:left-0 after:-bottom-1 after:transition-all after:duration-300 hover:after:w-full hover:text-orange-600 transition px-4 py-2 cursor-pointer" style={{ color: colors.darkGray }}>Se connecter</div>
            <div onClick={() => handleNavigation('/register')} className={`hover:bg-[${colors.orange}]  text-white text-lg font-bold rounded-full px-6 py-2 transition-all shadow-md cursor-pointer`} style={{ backgroundColor: colors.orange }}>S'inscrire</div>
          </div>
        </nav>
        {mobileMenuOpen && (
          <div className="md:hidden bg-white py-4 px-6 shadow-md h-screen">
            <div className="flex flex-col space-y-4">
              <a href="#solutions" className="hover:text-orange-600 transition py-2" style={{ color: colors.darkGray }} onClick={() => setMobileMenuOpen(false)}>Solutions</a>
              <a href="#features" className="hover:text-orange-600 transition py-2" style={{ color: colors.darkGray }} onClick={() => setMobileMenuOpen(false)}>Fonctionnalités</a>
              <a href="#how-it-works" className="hover:text-orange-600 transition py-2" style={{ color: colors.darkGray }} onClick={() => setMobileMenuOpen(false)}>Comment ça marche</a>
              <div className="flex flex-col space-y-2 pt-4 border-t border-gray-200 justify-center items-center">
                <div onClick={() => handleNavigation('/login')} className="py-2 text-[18px] font-semibold hover:text-orange-600 transition-colors duration-400 cursor-pointer" style={{ color: colors.darkGray }}>Se connecter</div>
                <div onClick={() => handleNavigation('/register')} className={`hover:bg-[${colors.orangeDark}] font-bold text-white rounded-full px-6 py-2 text-center transition-all shadow-md cursor-pointer`} style={{ backgroundColor: colors.orange }}>S'inscrire</div>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <motion.section className="pt-28 pb-24 md:pt-40 md:pb-32 relative bg-gradient-to-b" style={{ backgroundImage: `linear-gradient(to bottom, ${colors.orange}10, ${colors.orange}05, white)` }}
        initial="hidden"
        whileInView="visible"
        variants={sectionVariants}
        transition={{ duration: 0.5 }}>
        <div className="container mx-auto px-6 relative z-10">
          <div className="flex flex-col md:flex-row items-center">
            <div className="md:w-2/3 text-center md:text-left">
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight md:pt-0 " style={{ color: colors.darkGray }}>
                Fidélisez vos clients <span style={{ color: colors.orange }}>intelligemment</span>
              </h1>
              <p className="text-xl mb-8 max-w-xl" style={{ color: colors.darkGray }}>
                Maduka SP transforme chaque achat en expérience engageante avec une plateforme de fidélisation moderne et efficace.
              </p>  
              <div className="flex flex-col sm:flex-row justify-center md:justify-start gap-4">
                <div onClick={() => handleNavigation('/login')} className={`mb-3 w-full sm:w-1/3 justify-center px-8 py-4 hover:bg-[${colors.orangeDark}] rounded-full text-lg font-medium text-white transition shadow-md cursor-pointer flex items-center`} style={{ backgroundColor: colors.orange }}>
                  <span>Se connecter</span>
                  <ArrowRightIcon className="ml-2 w-5 h-5" />
                </div>
                {/* <div onClick={() => handleNavigation('/register')} className={`md:hidden mb-8 w-full sm:w-1/5 justify-center px-8 py-0 hover:bg-[${colors.orangeDark}] rounded-full text-lg font-medium text-white transition shadow-md cursor-pointer flex items-center`} style={{ backgroundColor: colors.orange }}>
                  <span>S'inscrire</span>
                </div> */}
              </div>
            </div>
            <div className="md:w-1/3 mt-12 md:mt-0 flex justify-center">
              <div className="relative">
                <div className="relative z-10 rounded-2xl shadow-lg overflow-hidden transform transition-all duration-500 hover:scale-[1.02] group">
                  <Image
                    src="/images/carteFideliteMadukasp.png"
                    alt="Maduka SP Carte de Fidélité"
                    width={300}
                    height={100}
                    loading="eager"
                    style={{ width: 'auto', height: 'auto' }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Solutions Section */}
      <motion.section id="solutions" className="py-24 bg-gray-50"
        initial="hidden"
        whileInView="visible"
        variants={sectionVariants}
        transition={{ duration: 0.5 }}>
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-bold mb-4 text-center" style={{ color: colors.darkGray }}>Solutions adaptées</h2>
          <p className="text-center max-w-3xl mx-auto mb-16" style={{ color: colors.darkGray }}>
            Maduka SP s'adapte à votre domaine d'activité avec des fonctionnalités spécifiques.
          </p>
          <div className="mb-12 flex justify-center">
            <div className="inline-flex rounded-full p-1 bg-gray-200">
              <button className={`px-6 py-3 text-white rounded-full text-sm font-medium transition ${activeTab === 'retail' ?  `bg-[${orange}] text-white shadow-sm` : 'text-white hover:text-white'}`} onClick={() => setActiveTab('retail')} style={{backgroundColor: activeTab === 'retail' ? colors.orange : colors.gray1, color: activeTab === 'retail' ? colors.white : colors.darkGray}}>
                Commerce
              </button>
              <button className={`px-6 py-3 text-white rounded-full text-sm font-medium transition ${activeTab === 'restaurant' ? `bg-[${orange}] text-white shadow-sm` : 'text-white hover:text-white'}`} onClick={() => setActiveTab('restaurant')} style={{backgroundColor: activeTab === 'restaurant' ? colors.orange : colors.gray1, color: activeTab === 'restaurant' ? colors.white : colors.darkGray}}>
                Restauration
              </button>
              <button className={`px-6 py-3 text-white rounded-full text-sm font-medium transition ${activeTab === 'beauty' ? `bg-[${orange}] text-white shadow-sm` : 'text-white hover:text-white'}`} onClick={() => setActiveTab('beauty')} style={{backgroundColor: activeTab === 'beauty' ? colors.orange : colors.gray1, color: activeTab === 'beauty' ? colors.white : colors.darkGray}}>
                Beauté
              </button>
            </div>
          </div>
          <div className="grid md:grid-cols-1 gap-12 items-center justify-center">
            <div className="order-2 md:order-1 max-w-3xl mx-auto text-center">
              <h3 className="text-2xl font-bold mb-4" style={{ color: colors.darkGray }}>
                {activeTab === 'retail' && "Solution complète pour les commerces"}
                {activeTab === 'restaurant' && "Fidélisation pour restaurants"}
                {activeTab === 'beauty' && "Solution beauté & bien-être"}
              </h3>
              <p className="mb-6" style={{ color: colors.darkGray }}>
                {activeTab === 'retail' && "Augmentez la fidélité de vos clients avec des programmes personnalisés et des récompenses attractives."}
                {activeTab === 'restaurant' && "Fidélisez vos clients avec des offres spéciales et un programme de récompenses adapté."}
                {activeTab === 'beauty' && "Créez une expérience client unique avec des avantages personnalisés pour vos clients fidèles."}
              </p>
              <ul className="space-y-4 mb-8">
                {[1, 2, 3].map((item) => (
                  <li key={item} className="flex items-start">
                    <div className="flex-shrink-0 mt-1">
                      <CheckCircleIcon className="h-5 w-5" style={{ color: colors.orange }} />
                    </div>
                    <p className="ml-3" style={{ color: colors.darkGray }}>
                      {activeTab === 'retail' && retailFeatures[item - 1]}
                      {activeTab === 'restaurant' && restaurantFeatures[item - 1]}
                      {activeTab === 'beauty' && beautyFeatures[item - 1]}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Features Section */}
      <motion.section id="features" className="py-24 bg-white"
        initial="hidden"
        whileInView="visible"
        variants={sectionVariants}
        transition={{ duration: 0.5 }}>
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-bold mb-4 text-center" style={{ color: colors.darkGray }}>Fonctionnalités clés</h2>
          <p className="text-center max-w-3xl mx-auto mb-16" style={{ color: colors.darkGray }}>
            Découvrez les fonctionnalités qui font la puissance de Maduka SP.
          </p>
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                className="bg-gray-50 p-8 rounded-xl border border-gray-200 hover:border-orange-200 transition transform hover:-translate-y-1 group"
                initial="hidden"
                whileInView="visible"
                variants={sectionVariants}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-orange-50 transition" style={{ backgroundColor: `${colors.orange}20` }}>
                  <feature.icon className="w-7 h-7" style={{ color: colors.orange }} />
                </div>
                <h3 className="text-xl font-bold mb-3" style={{ color: colors.darkGray }}>{feature.title}</h3>
                <p style={{ color: colors.darkGray }}>{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* How It Works Section */}
      <motion.section id="how-it-works" className="py-24 bg-gray-50"
        initial="hidden"
        whileInView="visible"
        variants={sectionVariants}
        transition={{ duration: 0.5 }}>
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-bold mb-4 text-center" style={{ color: colors.darkGray }}>Comment ça marche</h2>
          <p className="text-center max-w-3xl mx-auto mb-16" style={{ color: colors.darkGray }}>
            Mettez en place Maduka SP en seulement quelques étapes simples.
          </p>
          <div className="grid md:grid-cols-4 gap-8">
            {howItWorks.map((step, index) => (
              <motion.div key={index} className="relative"
                initial="hidden"
                whileInView="visible"
                variants={sectionVariants}
                transition={{ duration: 0.5, delay: index * 0.1 }}>
                {index < howItWorks.length - 1 && (
                  <div className="hidden md:block absolute top-12 left-full w-full h-0.5 bg-gradient-to-r from-orange-500 to-transparent" style={{ width: 'calc(100% - 3rem)' }}></div>
                )}
                <div className="flex flex-col items-center text-center">
                  <div className={`w-24 h-24 rounded-full bg-[${colors.orange}] flex items-center justify-center mb-6 relative z-10`}>
                    <span className="text-3xl font-bold" style={{ color: colors.white }}>{index + 1}</span>
                  </div>
                  <h3 className="text-xl font-bold mb-3" style={{ color: colors.darkGray }}>{step.title}</h3>
                  <p style={{ color: colors.darkGray }}>{step.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Stats Section */}
      <motion.section className="container mx-auto px-6 py-24"
        initial="hidden"
        whileInView="visible"
        variants={sectionVariants}
        transition={{ duration: 0.5 }}>
        <div className="bg-white rounded-2xl p-12 shadow-sm">
          <h2 className="text-3xl font-bold mb-12 text-center" style={{ color: colors.darkGray }}>Impact sur votre activité</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <p className="text-4xl md:text-5xl font-bold mb-2" style={{ color: colors.orange }}>{stat.value}</p>
                <p style={{ color: colors.darkGray }}>{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </motion.section>
     
      {/* CTA Section */}
      <motion.section className={`relative py-24 overflow-hidden bg-[${colors.lightGrayDark}] text-white`}
      style={{ backgroundColor: colors.darkGray }}
        initial="hidden"
        whileInView="visible"
        variants={sectionVariants}
        transition={{ duration: 0.5 }}>
        <div className="container mx-auto px-6 text-center relative z-10">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Prêt à transformer votre commerce ?</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto text-gray-300">
            Rejoignez les commerçants qui utilisent déjà Maduka SP.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <div onClick={() => handleNavigation('/register')} className={`px-8 py-4 hover:bg-[${colors.darkGray}] rounded-full text-lg font-medium text-white transition shadow-md cursor-pointer`} style={{ backgroundColor: colors.orange }}>
              S'inscrire 
            </div>
          </div>
        </div>
      </motion.section>

      {/* Footer */}
      <footer className="bg-white pt-16 pb-6 border-t border-gray-200">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16">
            <div className="col-span-2">
              <div className="flex items-center space-x-2 mb-6">
              <Image
              src="/images/logoMaduka2.png"
              alt="Logo"
              width={100}
              height={100}
              loading="eager"
              style={{ width: 'auto', height: 'auto' }}
            />
                {/* <span className="text-2xl font-bold" style={{ color: colors.orange }}>Maduka</span>
                <span className="text-2xl font-bold" style={{ color: colors.darkGray }}>SP</span> */}
              </div>
              <p className="mb-4" style={{ color: colors.darkGray }}>
                La solution moderne de fidélisation client pour les commerçants exigeants.
              </p>
            </div>
            <div>
              <h3 className="font-bold mb-4" style={{ color: colors.darkGray }}>Produit</h3>
              <ul className="space-y-2">
                {['Solution', 'Fonctionnalités', 'Comment ça marche'].map((item, i) => (
                  <li key={i}>
                    <a href={`#${item.toLowerCase().replace(' ', '-')}`} className="hover:text-orange-600 transition" style={{ color: colors.darkGray }}>
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-bold mb-4" style={{ color: colors.darkGray }}>Contact</h3>
              <ul className="space-y-2">
                <li className="hover:text-orange-600 transition" style={{ color: colors.darkGray }}>contact@madukasp.com</li>
                <li className="hover:text-orange-600 transition" style={{ color: colors.darkGray }}>+32 494 11 69 67</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-200 pt-6 flex flex-col md:flex-row items-center justify-between">
            <div className="flex flex-col md:flex-row items-center">
              <p className="mb-2 md:mb-0 md:mr-2" style={{ color: colors.darkGray }}>&copy; {new Date().getFullYear()} Maduka SP. Tous droits réservés.</p>
              <p className="text-gray-400 md:ml-2">Développé par <a href="https://gocas.be" className="text-blue-400 hover:text-blue-300 transition" style={{ color: colors.orange }}>Gocas.be</a></p>
            </div>

            

          </div>
          
        </div>
      </footer>

      {/* Bouton d'installation PWA ou instructions iOS */}
      {isClient && !hidden && (
        isIOS() ? (
          <button
            onClick={() => alert("Pour installer l'application sur iOS :\n1. Ouvrez le menu de partage de Safari (icône carré avec flèche).\n2. Sélectionnez 'Sur l'écran d'accueil'.\n3. Validez l'ajout.")}
            className="fixed bottom-6 right-6 z-50 px-4 py-2 rounded-full bg-orange-500 text-white shadow-lg hover:bg-orange-600 transition-all"
            style={{ opacity: 0.85, fontSize: '1rem' }}
          >
            Installer l'application (iOS)
          </button>
        ) : (
          promptEvent && (
            <button
              onClick={handleInstallClick}
              className="fixed bottom-6 right-6 z-50 px-4 py-2 rounded-full bg-orange-500 text-white shadow-lg hover:bg-orange-600 transition-all"
              style={{ opacity: 0.85, fontSize: '1rem' }}
            >
              Installer l'application
            </button>
          )
        )
      )}
    </div>
  );
}

// Solution-specific featuress
const retailFeatures = [ 
  "Programme de fidélité personnalisable",
  "Cartes de fidélité digitales",
  "Analytics en temps réel"
];

const restaurantFeatures = [
  "Gestion des points de fidélité",
  "Offres spéciales personnalisées",
  "Notifications push pour les clients"
];

const beautyFeatures = [
  "Réservations intégrées",
  "Suivi des préférences clients",
  "Programme de parrainage"
];

// How it works steps
const howItWorks = [
  {
    title: "Inscription",
    description: "Créez votre compte en quelques minutes"
  },
  {
    title: "Configuration",
    description: "Personnalisez votre programme de fidélité"
  },
  {
    title: "Intégration",
    description: "Connectez Maduka SP à votre système"
  },
  {
    title: "Lancement",
    description: "Activez votre programme et fidélisez"
  }
];

// Stats section data
const stats = [
  { value: "+30%", label: "Augmentation de la fidélisation" },
  { value: "+25%", label: "Hausse du panier moyen" },
  { value: "4.8/5", label: "Satisfaction clients" }
];

// Features data with assigned colors
const features = [
  {
    icon: LightningBoltIcon,
    title: "Interface intuitive",
    description: "Une plateforme facile à utiliser pour vous et vos clients.",
    color: colors.orange
  },
  {
    icon: GiftIcon,
    title: "Récompenses flexibles",
    description: "Créez des programmes de fidélité sur mesure.",
    color: colors.orange
  },
  {
    icon: ChartBarIcon,
    title: "Analytics",
    description: "Suivez les performances de votre programme en temps réel.",
    color: colors.darkGray
  },
  {
    icon: SmartphoneIcon,
    title: "Mobile-friendly",
    description: "Accessible sur tous les appareils mobiles.",
    color: colors.darkGray
  },
  {
    icon: MessageCircleIcon,
    title: "Communication",
    description: "Envoyez des notifications à vos clients.",
    color: colors.darkGray
  },
  {
    icon: ShieldCheckIcon,
    title: "Sécurité",
    description: "Protection des données de vos clients.",
    color: colors.darkGray
  },
];

export default function Page() {
  return <LandingPageClient />;
}

//   "use client";
//   // This is the server component
//   export default function Page() {
//     return <LandingPageClient />;
//   }

//   // This is the client component

//   import Link from 'next/link';
//   import { useState, useEffect } from 'react';
//   import { GofidLogoLongDark } from "@/components/Gofid-logo";
//   import { XIcon, Menu as MenuIcon, ArrowRightIcon, PlayIcon, CheckCircleIcon, StarIcon, ChartBarIcon, GiftIcon, SmartphoneIcon, MessageCircleIcon, ShieldCheckIcon } from 'lucide-react';
//   import Image from "next/image";
//   import { HelpCircle as QuestionMarkCircleIcon } from 'lucide-react';
//   import { LightningBoltIcon } from '@radix-ui/react-icons';
//   import { ScrollArea } from "@/components/ui/scroll-area";
//   import { AnimatePresence, motion } from "framer-motion";
// import { useRouter } from 'next/navigation';
// import { Loader2 } from 'lucide-react';
// import { mainColor } from '@/utils/colors';
//   // Animation variants
//   const sectionVariants = {
//     hidden: { opacity: 0, y: 50 },
//     visible: { opacity: 1, y: 0 }
//   };

//   function LandingPageClient() {
//     const [isClient, setIsClient] = useState(false);
//     const [isScrolled, setIsScrolled] = useState(false);
//     const [activeTab, setActiveTab] = useState('retail');
//     const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
//     const [loading, setLoading] = useState(false);
//     const router = useRouter();
  
//     const handleNavigation = (href: string) => {
//       setLoading(true);
//       router.push(href);
//     };


//     useEffect(() => {
//       setIsClient(true);
//     }, []);

//     useEffect(() => {
//       const handleScroll = () => {
//         setIsScrolled(window.scrollY > 10);
//       };
//       window.addEventListener('scroll', handleScroll);
//       return () => window.removeEventListener('scroll', handleScroll);
//     }, []);

//     const logos = [1, 2, 3, 4, 5, 6];

//     return (
//       <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-850 to-gray-800 text-white">
//          {loading && (
//         <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70">
//           <div className="flex flex-col items-center space-y-4 animate-pulse">
//             <Loader2 className="h-10 w-10 text-white animate-spin" />
//             <p className="text-white text-sm">Chargement en cours...</p>
//           </div>
//         </div>
//       )}
//         {/* Navigation */}
//         <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-gray-900/90 backdrop-blur-md shadow-lg' : 'bg-transparent'}`}>
//           <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
//             <div onClick={() =>  router.push('/')} className="flex items-center space-x-2 cursor-pointer">
//               <GofidLogoLongDark width={120} height={50} />
//             </div>
//             <div className="hidden md:flex space-x-8">
//               <a href="#solutions" className="hover:text-blue-400 transition">Solutions</a>
//               <a href="#features" className="hover:text-blue-400 transition">Fonctionnalités</a>
//               <a href="#how-it-works" className="hover:text-blue-400 transition">Comment ça marche</a>
//               {/* <a href="#testimonials" className="hover:text-blue-400 transition">Témoignages</a>
//               <a href="#contact" className="hover:text-blue-400 transition">Contact</a> */}
//             </div>
//             <div className="md:hidden">
//               <button className="text-white" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
//                 {mobileMenuOpen ? <XIcon className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
//               </button>
//             </div>
//             <div className="hidden md:flex space-x-4">
//               <div onClick={() => handleNavigation('/login')} className="text-white hover:text-blue-400 transition px-4 py-2 cursor-pointer">Se connecter</div>
//               <div onClick={() => handleNavigation('/register')} className={`bg-[${mainColor}] hover:bg-blue-700 text-white rounded-full px-6 py-2 transition-all shadow-lg hover:shadow-blue-500/20 cursor-pointer`}>S'inscrire</div>
//             </div>
//           </nav>
//           {mobileMenuOpen && (
//             <div className="md:hidden bg-gray-800 py-4 px-6 shadow-md h-screen ">
//               <div className="flex flex-col space-y-4">
//                 <a href="#solutions" className="hover:text-blue-400 transition py-2" onClick={() => setMobileMenuOpen(false)}>Solutions</a>
//                 <a href="#features" className="hover:text-blue-400 transition py-2" onClick={() => setMobileMenuOpen(false)}>Fonctionnalités</a>
//                 <a href="#how-it-works" className="hover:text-blue-400 transition py-2" onClick={() => setMobileMenuOpen(false)}>Comment ça marche</a>
//                 {/* <a href="#testimonials" className="hover:text-blue-400 transition py-2" onClick={() => setMobileMenuOpen(false)}>Témoignages</a>
//                 <a href="#contact" className="hover:text-blue-400 transition py-2" onClick={() => setMobileMenuOpen(false)}>Contact</a> */}
//                 <div className="flex flex-col  space-y-2 pt-4 border-t border-gray-700">
//                   <div onClick={() => handleNavigation('/login')} className=" relative py-2 text-[18px] font-bold  text-[#e1e1e1] transition-colors duration-400 cursor-pointer justify-center items-center">Se connecter</div>
//                   <div onClick={() => handleNavigation('/register')} className={`bg-[${mainColor}] hover:bg-blue-700 font-bold text-white rounded-full px-6 py-2 text-center transition-all shadow-lg cursor-pointer`}>S'inscrire</div>
//                 </div>
//               </div>
//             </div>
//           )}
//         </header>

//         {/* Hero Section */}
//         <motion.section className="pt-28 pb-24 md:pt-40 md:pb-32 relative overflow-hidden"
//           initial="hidden"
//           whileInView="visible"
//           variants={sectionVariants}
//           transition={{ duration: 0.5 }}>
//           <div className="absolute inset-0 bg-gradient-radial from-blue-600/10 to-transparent opacity-70"></div>
//           <div className="container mx-auto px-6 relative z-10">
//             <div className="flex flex-col md:flex-row items-center">
//               <div className="md:w-2/3 text-center md:text-left">
//                 <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
//                   Fidélisez vos clients <span className={`text-[${mainColor}]`}>intelligemment</span>
//                 </h1>
//                 <p className="text-xl text-gray-300 mb-8 max-w-xl">
//                   GoFid transforme chaque achat en expérience engageante avec une plateforme de fidélisation moderne, personnalisée et efficace.
//                 </p>  
//                 <div className="flex flex-col sm:flex-row justify-center md:justify-start gap-4">
                   
                  
//                   <div onClick={() => handleNavigation('/login')} className={` mb-3 w-full sm:w-1/3 justify-center px-8 py-4 bg-[${mainColor}] hover:bg-blue-700 rounded-full text-lg font-medium transition shadow-lg hover:shadow-blue-500/30 cursor-pointer flex items-center`}>
//                     <span>Se connecter</span>
//                     <ArrowRightIcon className="ml-2 w-5 h-5" />
//                     </div>
//                     <div onClick={() => handleNavigation('/register')} className={` md:hidden mb-8 w-full sm:w-1/5 justify-center px-8 py-0 bbg-[${mainColor}] hover:text-[${mainColor}] rounded-full text-lg font-medium transition shadow-lg hover:shadow-blue-500/30 cursor-pointer flex items-center`}>
//                     <span>S'inscrire</span>
//                     </div>
//                   {/* <a href="#demo" className="px-8 py-4 border border-gray-600 hover:border-blue-400 hover:bg-gray-800/50 rounded-full text-lg font-medium transition flex items-center justify-center">
//                     <PlayIcon className="mr-2 w-5 h-5" />
//                     <span>Voir la démo</span>
//                   </a> */}
//                 </div>
//               </div>
//               <div className="md:w-1/3 mt-1 md:mt-0 flex justify-center">
//                 <div className="relative">
//                   <div className="absolute -inset-8 md:-inset-12 z-0 overflow-hidden rounded-3xl">
//                     <div className="absolute inset-0 bg-[conic-gradient(from_90deg_at_50%_50%,#3b82f620_0%,#6366f120_25%,#ec489920_50%,#3b82f620_75%,#6366f120_100%)] opacity-60 animate-[spin_6s_linear_infinite]"></div>
//                     <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-purple-500/10 rounded-full blur-xl animate-[float_8s_ease-in-out_infinite]"></div>
//                     <div className="absolute bottom-1/4 right-1/4 w-40 h-40 bg-blue-500/15 rounded-full blur-xl animate-[float_10s_ease-in-out_infinite_reverse]"></div>
//                     <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#00000010_100%)] opacity-20"></div>
//                   </div>
//                   <div className="absolute -inset-4 md:-inset-6 bg-blue-500/10 rounded-3xl blur-2xl z-0 animate-[pulse_4s_ease-in-out_infinite]"></div>
//                   <div className="relative z-10 rounded-2xl shadow-2xl overflow-hidden transform transition-all duration-500 hover:scale-[1.02] group">
//                     <Image
//                       src="/images/carteFideliteMadukasp.png"
//                       alt="GoFid App Demo"
//                       width={300}
//                       height={100}
//                       className="relative z-1 w-full h-auto"
//                     />
//                     <div className="absolute inset-0 bg-gradient-to-b from-white/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
//                       <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-r from-transparent via-white/40 to-transparent opacity-0 group-hover:opacity-100 animate-[shine_2s_infinite]"></div>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </motion.section>


//         {/* Solutions Section */}
//         <motion.section id="solutions" className="container mx-auto px-6 py-24"
//           initial="hidden"
//           whileInView="visible"
//           variants={sectionVariants}
//           transition={{ duration: 0.5 }}>
//           <h2 className="text-4xl font-bold mb-4 text-center">Solutions adaptées à tous les secteurs</h2>
//           <p className="text-gray-300 text-center max-w-3xl mx-auto mb-16">
//             GoFid s'adapte parfaitement à votre domaine d'activité avec des fonctionnalités spécifiques pour maximiser l'engagement client.
//           </p>
//           <div className="mb-12 flex justify-center">
//             <div className="inline-flex rounded-full p-1 bg-gray-800">
//               <button className={`px-6 py-3 rounded-full text-sm font-medium transition ${activeTab === 'retail' ? `bg-[${mainColor}] text-white` : 'text-gray-300 hover:text-white'}`} onClick={() => setActiveTab('retail')}>
//                 Commerce de détail
//               </button>
//               <button className={`px-6 py-3 rounded-full text-sm font-medium transition ${activeTab === 'restaurant' ? `bg-[${mainColor}] text-white` : 'text-gray-300 hover:text-white'}`} onClick={() => setActiveTab('restaurant')}>
//                 Restauration
//               </button>
//               <button className={`px-6 py-3 rounded-full text-sm font-medium transition ${activeTab === 'beauty' ? `bg-[${mainColor}] text-white` : 'text-gray-300 hover:text-white'}`} onClick={() => setActiveTab('beauty')}>
//                 Beauté & Bien-être
//               </button>
//             </div>
//           </div>
//           <div className="grid md:grid-cols-1 nogap-12 items-center justify-center">
//             <div className="order-2 md:order-1 max-w-3xl mx-auto text-center">
//               <h3 className="text-2xl font-bold mb-4">
//                 {activeTab === 'retail' && "Transformez vos clients en ambassadeurs de marque"}
//                 {activeTab === 'restaurant' && "Remplissez vos tables et fidélisez vos gourmets"}
//                 {activeTab === 'beauty' && "Créez une communauté fidèle autour de votre salon"}
//               </h3>
//               <p className="text-gray-300 mb-6">
//                 {activeTab === 'retail' && "Avec GoFid, offrez une expérience de fidélisation omnicanale. Récompensez vos clients pour leurs achats, leurs visites et leurs partages sur les réseaux sociaux."}
//                 {activeTab === 'restaurant' && "GoFid aide votre restaurant à fidéliser la clientèle avec des offres personnalisées, des récompenses pour les réservations et des promotions ciblées pendant les heures creuses."}
//                 {activeTab === 'beauty' && "Fidélisez votre clientèle avec des programmes de fidélité qui récompensent les visites régulières, encouragent les réservations en ligne et stimulent les ventes de produits."}
//               </p>
//               <ul className="space-y-4 mb-8">
//                 {[1, 2, 3].map((item) => (
//                   <li key={item} className="flex items-start">
//                     <div className="flex-shrink-0 mt-1">
//                       <CheckCircleIcon className="h-5 w-5 text-blue-400" />
//                     </div>
//                     <p className="ml-3 text-gray-300">
//                       {activeTab === 'retail' && retailFeatures[item - 1]}
//                       {activeTab === 'restaurant' && restaurantFeatures[item - 1]}
//                       {activeTab === 'beauty' && beautyFeatures[item - 1]}
//                     </p>
//                   </li>
//                 ))}
//               </ul>
             
//             </div>
           
//           </div>
//         </motion.section>

//         {/* Features Section */}
//         <motion.section id="features" className="container mx-auto px-6 py-24"
//           initial="hidden"
//           whileInView="visible"
//           variants={sectionVariants}
//           transition={{ duration: 0.5 }}>
//           <h2 className="text-4xl font-bold mb-4 text-center">Fonctionnalités puissantes et intuitives</h2>
//           <p className="text-gray-300 text-center max-w-3xl mx-auto mb-16">
//             GoFid combine technologie avancée et simplicité d'utilisation pour offrir une expérience de fidélisation exceptionnelle.
//           </p>
//           <div className="grid md:grid-cols-3 gap-8">
//             {features.map((feature, index) => (
//               <motion.div
//                 key={index}
//                 className="bg-gray-800/50 backdrop-blur-sm p-8 rounded-xl border border-gray-700/50 hover:border-blue-500/30 transition transform hover:-translate-y-1 group"
//                 initial="hidden"
//                 whileInView="visible"
//                 variants={sectionVariants}
//                 transition={{ duration: 0.5, delay: index * 0.1 }}
//               >
//                 <div className="w-14 h-14 bg-blue-600/20 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-blue-600/30 transition">
//                   <feature.icon className="w-7 h-7 text-blue-400" />
//                 </div>
//                 <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
//                 <p className="text-gray-400">{feature.description}</p>
//               </motion.div>
//             ))}
//           </div>
//         </motion.section>

//         {/* How It Works Section */}
//         <motion.section id="how-it-works" className="py-24 bg-gradient-to-b from-gray-800 to-gray-900"
//           initial="hidden"
//           whileInView="visible"
//           variants={sectionVariants}
//           transition={{ duration: 0.5 }}>
//           <div className="container mx-auto px-6">
//             <h2 className="text-4xl font-bold mb-4 text-center">Comment ça marche</h2>
//             <p className="text-gray-300 text-center max-w-3xl mx-auto mb-16">
//               Mettre en place GoFid est simple et rapide. Suivez ces étapes pour transformer votre programme de fidélité.
//             </p>
//             <div className="grid md:grid-cols-4 gap-8">
//               {howItWorks.map((step, index) => (
//                 <motion.div key={index} className="relative"
//                   initial="hidden"
//                   whileInView="visible"
//                   variants={sectionVariants}
//                   transition={{ duration: 0.5, delay: index * 0.1 }}>
//                   {index < howItWorks.length - 1 && (
//                     <div className="hidden md:block absolute top-12 left-full w-full h-0.5 bg-gradient-to-r from-blue-500 to-transparent" style={{ width: 'calc(100% - 3rem)' }}></div>
//                   )}
//                   <div className="flex flex-col items-center text-center">
//                     <div className="w-24 h-24 rounded-full bg-blue-600/20 flex items-center justify-center mb-6 relative z-10">
//                       <span className="text-3xl font-bold text-blue-400">{index + 1}</span>
//                     </div>
//                     <h3 className="text-xl font-bold mb-3">{step.title}</h3>
//                     <p className="text-gray-400">{step.description}</p>
//                   </div>
//                 </motion.div>
//               ))}
//             </div>
//           </div>
         
//         </motion.section>

//         {/* Stats Section */}
//         <motion.section className="container mx-auto px-6 py-24"
//           initial="hidden"
//           whileInView="visible"
//           variants={sectionVariants}
//           transition={{ duration: 0.5 }}>
//           <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-12">
//             <h2 className="text-3xl font-bold mb-12 text-center">Impact previsionel sur votre activité</h2>
//             <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
//               {stats.map((stat, index) => (
//                 <div key={index} className="text-center">
//                   <p className="text-blue-400 text-4xl md:text-5xl font-bold">{stat.value}</p>
//                   <p className="text-gray-300 mt-2">{stat.label}</p>
//                 </div>
//               ))}
//             </div>
//           </div>
//         </motion.section>

       
//         {/* CTA Section */}
//         <motion.section className="relative py-24 overflow-hidden"
//           initial="hidden"
//           whileInView="visible"
//           variants={sectionVariants}
//           transition={{ duration: 0.5 }}>
//           <div className="absolute inset-0 bg-blue-600 opacity-10"></div>
//           <div className="absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-500 to-transparent"></div>
//           <div className="absolute left-0 right-0 bottom-0 h-px bg-gradient-to-r from-transparent via-blue-500 to-transparent"></div>
//           <div className="container mx-auto px-6 text-center relative z-10">
//             <h2 className="text-3xl md:text-4xl font-bold mb-6">Prêt à transformer votre expérience client ?</h2>
//             <p className="text-xl mb-8 max-w-2xl mx-auto text-gray-300">
//               Rejoignez des centaines de commerçants qui boostent leur fidélisation avec GoFid.
//             </p>
//             <div className="flex flex-col sm:flex-row justify-center gap-4">
//               <div onClick={() => handleNavigation('/register')} className={`px-8 py-4 bg-[${mainColor}] hover:bg-blue-700 rounded-full text-lg font-medium transition shadow-lg hover:shadow-blue-500/30 cursor-pointer`}>
//                 S'inscrire 
//               </div>
             
//             </div>
//           </div>
//         </motion.section>

       

//         {/* ajoute une section sur la reglementationsur les donnees Europeennes pour preciser que les donnees des utilisateur ne serons pas utiliser a des fins commerciales */}
//         <motion.section className="py-16 bg-gray-900/50 backdrop-blur-sm border-y border-gray-800"
//           initial="hidden"
//           whileInView="visible"
//           variants={sectionVariants}
//           transition={{ duration: 0.5 }}>
//           <div className="container mx-auto px-6">
//             <div className="flex flex-col md:flex-row items-center gap-12">
//               <div className="md:w-1/2">
//                 <div className="flex items-center gap-4 mb-6">
//                   <ShieldCheckIcon className="w-8 h-8 text-blue-400" />
//                   <h2 className="text-2xl font-bold">Protection des données</h2>
//                 </div>
//                 <p className="text-gray-300 mb-6">
//                   Conformément au Règlement Général sur la Protection des Données (RGPD) de l'Union Européenne, nous nous engageons à :
//                 </p>
//                 <ul className="space-y-4">
//                   <li className="flex items-start gap-3">
//                     <CheckCircleIcon className="w-6 h-6 text-blue-400 shrink-0 mt-1" />
//                     <span className="text-gray-300">Ne jamais vendre ou commercialiser vos données personnelles à des tiers</span>
//                   </li>
//                   <li className="flex items-start gap-3">
//                     <CheckCircleIcon className="w-6 h-6 text-blue-400 shrink-0 mt-1" />
//                     <span className="text-gray-300">Utiliser vos données uniquement pour améliorer votre expérience et nos services</span>
//                   </li>
//                   <li className="flex items-start gap-3">
//                     <CheckCircleIcon className="w-6 h-6 text-blue-400 shrink-0 mt-1" />
//                     <span className="text-gray-300">Assurer la sécurité et la confidentialité de vos informations personnelles</span>
//                   </li>
//                   <li className="flex items-start gap-3">
//                     <CheckCircleIcon className="w-6 h-6 text-blue-400 shrink-0 mt-1" />
//                     <span className="text-gray-300">Vous permettre d'accéder, modifier ou supprimer vos données à tout moment</span>
//                   </li>
//                 </ul>
//               </div>
//               <div className="md:w-1/2 flex justify-center">
//                 <div className="relative w-full max-w-md">
//                   <div className="absolute inset-0 bg-blue-500/10 rounded-2xl blur-xl"></div>
//                   <div className="relative bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-8">
//                     <div className="flex items-center gap-4 mb-6">
//                       <LightningBoltIcon className="w-6 h-6 text-blue-400" />
//                       <h3 className="text-xl font-semibold">Hébergement sécurisé en Europe</h3>
//                     </div>
//                     <p className="text-gray-300 mb-6">
//                       Toutes vos données sont hébergées sur des serveurs sécurisés situés dans l'Union Européenne, en conformité avec les normes les plus strictes de protection des données.
//                     </p>
//                     <div className="flex items-center gap-2 text-sm text-gray-400">
//                       <ShieldCheckIcon className="w-5 h-5 text-green-400" />
//                       <span>Certifié conforme RGPD</span>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </motion.section>

//         {/* Footer */}
//         <footer className="bg-gray-900 pt-16 pb-6 border-t border-gray-800">
//           <div className="container mx-auto px-6">
//             <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-16">
//               <div className="col-span-2">
//                 <Link href="/" className="inline-block mb-6">
//                   <GofidLogoLongDark width={120} height={50} />
//                 </Link>
//                 <p className="text-gray-400 mb-4">
//                   GoFid révolutionne la fidélisation client avec une plateforme intelligente qui récompense chaque interaction.
//                 </p>
//               </div>
//               <div>
//                 <h3 className="font-bold mb-4">Produit</h3>
//                 <ul className="space-y-2">
//                   {['Solution', 'Fonctionnalités', 'Comment ça marche'].map((item, i) => (
//                     <li key={i}>
//                       <Link href={`#${item.toLowerCase().replace(' ', '-')}`} className="text-gray-400 hover:text-blue-400 transition">
//                         {item}
//                       </Link>
//                     </li>
//                   ))}
//                 </ul>
//               </div>
             
//             </div>
//             <div className="border-t border-gray-800 pt-6 flex flex-col md:flex-row items-center justify-between">
//               <div className="flex flex-col md:flex-row items-center">
//                 <p className="text-gray-400">&copy; {new Date().getFullYear()} GoFid. Tous droits réservés.</p>
//                 <p className="text-gray-400 md:ml-2">Développé par <a href="https://gocas.be" className="text-blue-400 hover:text-blue-300 transition">Gocas.be</a></p>
//               </div>
             
//             </div>
//           </div>
//         </footer>
//       </div>
//     );
//   }

//   // Solution-specific features
//   const retailFeatures = [
//     "Programme de fidélité basé sur les points avec récompenses pour chaque euro dépensé",
//     "Campagnes personnalisées en fonction des préférences et de l'historique d'achat",
//     "Intégration facile avec votre système de caisse et votre plateforme e-commerce"
//   ];

//   const restaurantFeatures = [
//     "Récompenses pour les réservations en ligne et commandes à emporter",
//     "Promotions automatisées pendant les heures creuses pour optimiser le remplissage",
//     "Offres spéciales pour les anniversaires et occasions importantes de vos clients"
//   ];

//   const beautyFeatures = [
//     "Système de réservation intégré avec rappels automatiques et fidélisation",
//     "Recommandations de produits personnalisées basées sur les services utilisés",
//     "Programme de parrainage pour attirer de nouveaux clients"
//   ];

//   // How it works steps
//   const howItWorks = [
//     {
//       title: "Inscrivez-vous",
//       description: "Créez votre compte et configurez votre profil d'entreprise en quelques minutes."
//     },
//     {
//       title: "Personnalisez",
//       description: "Définissez vos règles de fidélisation, récompenses et campagnes selon vos objectifs."
//     },
//     {
//       title: "Intégrez",
//       description: "Connectez GoFid à vos systèmes existants avec nos intégrations simples."
//     },
//     {
//       title: "Lancez",
//       description: "Invitez vos clients à rejoindre votre programme et commencez à les fidéliser."
//     }
//   ];

//   // Stats section data
//   const stats = [
//     { value: "+32%", label: "Augmentation du taux de fidélisation" },
//     { value: "+28%", label: "Hausse du panier moyen" },
//     { value: "+46%", label: "Plus de visites répétées" },
//     // { value: "1000+", label: "Installations actives" }
//   ];

//   // Testimonials data
//   const testimonials = [
//     {
//       quote: "GoFid nous a permis de fidéliser notre clientèle et d'augmenter significativement notre chiffre d'affaires.",
//       name: "Marie D.",
//       company: "Maduka-sp "
//     },
//     {
//       quote: "Une solution simple à mettre en place et très appréciée par nos clients.",
//       name: "Thomas R.",
//       company: "Afroshop",
//     },
//     {
//       quote: "Le support client est exceptionnel et l'application est incroyablement intuitive.", name: "Sophie M.",
//       company: "Boutique Mode & Style",
//     },
//   ];

//   // Features data
//   const features = [
//     {
//       icon: LightningBoltIcon,
//       title: "Programme de fidélité omnicanal",
//       description: "Offrez une expérience cohérente à vos clients sur tous les points de contact - magasin physique, en ligne et mobile.",
//     },
//     {
//       icon: GiftIcon,
//       title: "Récompenses personnalisées",
//       description: "Créez des offres sur mesure basées sur l'historique d'achat et les préférences de vos clients.",
//     },
//     {
//       icon: ChartBarIcon,
//       title: "Analytiques avancées",
//       description: "Obtenez des insights précieux sur le comportement de vos clients et l'efficacité de votre programme.",
//     },
//     {
//       icon: SmartphoneIcon,
//       title: "Application mobile intégrée",
//       description: "Permettez à vos clients de consulter leurs points, récompenses et offres directement depuis leur smartphone.",
//     },
//     {
//       icon: MessageCircleIcon,
//       title: "Engagement multicanal",
//       description: "Communiquez avec vos clients via email, SMS, et notifications push pour des campagnes ciblées et efficaces.",
//     },
//     {
//       icon: ShieldCheckIcon,
//       title: "Sécurité des données",
//       description: "Protégez les informations de vos clients avec un système conforme au RGPD et des protocoles de sécurité avancés.",
//     },
//   ];