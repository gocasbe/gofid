"use client";
import Link from 'next/link';
// import Image from 'next/image';
import {GofidLogoLongDark} from "@/components/Gofid-logo";
export default function LandingPage() {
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
          <Link href="/login"  className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-6 py-2 transition-all">
            Se connecter
          </Link>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-6 pt-24 pb-36 text-center">
        <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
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

      {/* App Preview */}
      {/* <div className="relative h-[600px] bg-gray-800 overflow-hidden">
        <div className="absolute inset-0 flex justify-center">
          <div className="relative w-full max-w-4xl">
            <Image
              src="/images/app-preview.png"
              alt="GoFid App Preview"
              fill
              className="object-contain"
            />
          </div>
        </div>
      </div> */}

      {/* Features Section */}
      <section id="features" className="container mx-auto px-6 py-24">
        <h2 className="text-4xl font-bold mb-16 text-center">Pourquoi choisir GoFid ?</h2>
        <div className="grid md:grid-cols-3 gap-12">
          {features.map((feature, index) => (
            <div key={index} className="bg-gray-800 p-8 rounded-xl hover:bg-gray-700 transition">
              <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center mb-6">
                <feature.icon className="w-6 h-6" />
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
              <div key={index} className="bg-gray-800 p-6 rounded-lg shadow-md">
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
    </div>
  );
}

const features = [
  {
    icon: LightningBoltIcon,
    title: "Gain de temps",
    description: "Automatisation complète du programme de fidélité avec gestion en temps réel."
  },
  {
    icon: ScaleIcon,
    title: "Équitable",
    description: "Système de points transparent et équitable pour vos clients."
  },
  {
    icon: ChartBarIcon,
    title: "Analytiques",
    description: "Tableaux de bord complets pour suivre l'engagement de vos clients."
  }
];

const testimonials = [
  {
    quote: "GoFid nous a permis de fidéliser notre clientèle et d'augmenter significativement notre chiffre d'affaires.",
    name: "Marie D.",
    company: "Boulangerie Les Délices"
  },
  {
    quote: "Une solution simple à mettre en place et très appréciée par nos clients.",
    name: "Thomas R.",
    company: "Restaurant Le Gourmet"
  },
  {
    quote: "Le support client est exceptionnel et l'application est incroyablement intuitive.",
    name: "Sophie M.",
    company: "Boutique Mode & Style"
  }
];

function LightningBoltIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} viewBox="0 0 20 20" fill="currentColor">
      <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
    </svg>
  );
}

function ScaleIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} viewBox="0 0 20 20" fill="currentColor">
      <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1.323l3.954 1.582 1.599-.8a1 1 0 01.894 1.79l-1.233.616 1.738 5.42a1 1 0 01-.285 1.05A3.989 3.989 0 0115 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.715-5.349L11 6.477V16h2a1 1 0 110 2H7a1 1 0 110-2h2V6.477L6.237 7.582l1.715 5.349a1 1 0 01-.285 1.05A3.989 3.989 0 015 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.738-5.42-1.233-.617a1 1 0 01.894-1.788l1.599.799L9 4.323V3a1 1 0 011-1zm-5 8.274l-.818 2.552c.25.112.526.174.818.174.292 0 .569-.062.818-.174L5 10.274zm10 0l-.818 2.552c.25.112.526.174.818.174.292 0 .569-.062.818-.174L15 10.274z" clipRule="evenodd" />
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


// "use client";
// import { Button } from "@/components/ui/button";
// import { Card } from "@/components/ui/card";
// import { ArrowRight, BarChart3, Check, ChevronRight, Shield, Smartphone, Star, Users } from "lucide-react";
// import Link from "next/link";
// import { GofidLogoShortLigth } from "@/components/Gofid-logo";
// import { motion } from "framer-motion";
// import { useInView } from "react-intersection-observer";

// // Couleur principale et palette dérivée


// const FeatureCard = ({ icon: Icon, title, description, index }: { icon: React.ComponentType<React.SVGProps<SVGSVGElement>>, title: string, description: string, index: number }) => {
//   const [ref, inView] = useInView({
//     triggerOnce: true,
//     threshold: 0.2,
//   });

//   return (
//     <motion.div
//       ref={ref}
//       initial={{ opacity: 0, y: 20 }}
//       animate={inView ? { opacity: 1, y: 0 } : {}}
//       transition={{ duration: 0.5, delay: index * 0.1 }}
//       className="group p-8 rounded-xl border hover:border-primary/50 transition-all duration-300 hover:shadow-lg bg-background"
//     >
//       <div className="h-14 w-14 rounded-lg bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors duration-300">
//         <Icon className="h-6 w-6 text-primary" />
//       </div>
//       <h3 className="text-xl font-semibold mb-3 text-foreground">{title}</h3>
//       <p className="text-muted-foreground leading-relaxed">{description}</p>
//       <div className="mt-4 flex items-center text-primary font-medium">
//         En savoir plus <ChevronRight className="ml-1 h-4 w-4" />
//       </div>
//     </motion.div>
//   );
// };

// const StepItem = ({ number, title, description }: { number: number, title: string, description: string }) => {
//   const [ref, inView] = useInView({
//     triggerOnce: true,
//     threshold: 0.2,
//   });

//   return (
//     <motion.div
//       ref={ref}
//       initial={{ opacity: 0, x: -20 }}
//       animate={inView ? { opacity: 1, x: 0 } : {}}
//       transition={{ duration: 0.5 }}
//       className="relative pl-12"
//     >
//       <div className="absolute left-0 top-0 h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
//         <span className="text-xl font-bold text-primary">{number}</span>
//       </div>
//       <h3 className="text-xl font-semibold mb-3 text-foreground">{title}</h3>
//       <p className="text-muted-foreground leading-relaxed">{description}</p>
//     </motion.div>
//   );
// };

// export default function Home() {
//   const [heroRef, heroInView] = useInView({
//     triggerOnce: true,
//     threshold: 0.2,
//   });

//   return (
//     <div className="min-h-screen bg-background antialiased">
//       {/* Navigation améliorée */}
//       <nav className="fixed w-full bg-background/90 backdrop-blur-md z-50 border-b border-gray-100 dark:border-gray-800">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="flex justify-between items-center h-20">
//             <Link href="/" className="flex items-center space-x-2 group">
//               <GofidLogoShortLigth width={60} height={40} />
//               <span className="ml-2 text-xl font-bold bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
//                 GoFid
//               </span>
//             </Link>
            
//             <div className="hidden md:flex items-center gap-8 text-sm">
//               <Link href="#features" className="text-muted-foreground hover:text-primary transition-colors duration-200 font-medium">
//                 Fonctionnalités
//               </Link>
//               <Link href="#how-it-works" className="text-muted-foreground hover:text-primary transition-colors duration-200 font-medium">
//                 Fonctionnement
//               </Link>
//               <Link href="#pricing" className="text-muted-foreground hover:text-primary transition-colors duration-200 font-medium">
//                 Tarifs
//               </Link>
//               <Link href="#testimonials" className="text-muted-foreground hover:text-primary transition-colors duration-200 font-medium">
//                 Témoignages
//               </Link>
//             </div>
            
//             <div className="flex items-center gap-3">
//               <Link href="/login">
//                 <Button variant="ghost" className="font-medium">
//                   Connexion
//                 </Button>
//               </Link>
//               <Link href="/register">
//                 <Button className="bg-primary hover:bg-primary/90 shadow-md shadow-primary/20">
//                   Essai gratuit
//                 </Button>
//               </Link>
//             </div>
//           </div>
//         </div>
//       </nav>

//       {/* Hero Section avec animations */}
//       <motion.section 
//         ref={heroRef}
//         initial={{ opacity: 0 }}
//         animate={heroInView ? { opacity: 1 } : {}}
//         transition={{ duration: 0.8 }}
//         className="relative pt-36 pb-28 px-4 sm:px-6 lg:px-8 overflow-hidden"
//       >
//         <div className="absolute inset-0 -z-10">
//           <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-primary/10 to-transparent" />
//           <div className="absolute right-0 top-0 w-1/2 h-full bg-gradient-to-l from-primary/5 to-transparent" />
//         </div>
        
//         <div className="max-w-7xl mx-auto relative">
//           <div className="max-w-2xl">
//             <motion.h1 
//               initial={{ y: 20, opacity: 0 }}
//               animate={heroInView ? { y: 0, opacity: 1 } : {}}
//               transition={{ duration: 0.6, delay: 0.2 }}
//               className="text-5xl md:text-6xl font-bold tracking-tight leading-tight"
//             >
//               Fidélisez vos clients{" "}
//               <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary/80">
//                 intelligemment
//               </span>
//             </motion.h1>
            
//             <motion.p 
//               initial={{ y: 20, opacity: 0 }}
//               animate={heroInView ? { y: 0, opacity: 1 } : {}}
//               transition={{ duration: 0.6, delay: 0.4 }}
//               className="mt-6 text-xl text-muted-foreground leading-relaxed"
//             >
//               La solution tout-en-un pour créer et gérer un programme de fidélité qui booste vos ventes et renforce l'engagement de vos clients.
//             </motion.p>
            
//             <motion.div 
//               initial={{ y: 20, opacity: 0 }}
//               animate={heroInView ? { y: 0, opacity: 1 } : {}}
//               transition={{ duration: 0.6, delay: 0.6 }}
//               className="mt-10 flex flex-wrap gap-4"
//             >
//               <Link href="/register">
//                 <Button size="lg" className="bg-primary hover:bg-primary/90 shadow-lg shadow-primary/30">
//                   Essai gratuit 14 jours
//                   <ArrowRight className="ml-2 h-5 w-5" />
//                 </Button>
//               </Link>
//               <Button variant="outline" size="lg" className="border-primary text-primary hover:bg-primary/5">
//                 Voir la démo
//               </Button>
//             </motion.div>
//           </div>
//         </div>
//       </motion.section>

//       {/* Stats Section avec animations */}
//       <motion.section 
//         initial={{ opacity: 0 }}
//         whileInView={{ opacity: 1 }}
//         transition={{ duration: 0.8 }}
//         viewport={{ once: true, margin: "-100px" }}
//         className="py-16 bg-gradient-to-b from-primary/5 to-transparent"
//       >
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-16">
//             {[
//               { value: "1000+", label: "Commerces nous font confiance" },
//               { value: "50k+", label: "Clients fidélisés" },
//               { value: "2M+", label: "Points générés" }
//             ].map((stat, index) => (
//               <motion.div
//                 key={index}
//                 initial={{ y: 20, opacity: 0 }}
//                 whileInView={{ y: 0, opacity: 1 }}
//                 transition={{ duration: 0.5, delay: index * 0.1 }}
//                 viewport={{ once: true }}
//                 className="text-center p-6 bg-background rounded-xl shadow-sm border"
//               >
//                 <div className="text-4xl font-bold text-primary mb-2">{stat.value}</div>
//                 <div className="text-muted-foreground">{stat.label}</div>
//               </motion.div>
//             ))}
//           </div>
//         </div>
//       </motion.section>

//       {/* Features Section */}
//       <section id="features" className="py-24 px-4 sm:px-6 lg:px-8">
//         <div className="max-w-7xl mx-auto">
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             whileInView={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.6 }}
//             viewport={{ once: true }}
//             className="text-center mb-16"
//           >
//             <h2 className="text-3xl md:text-4xl font-bold mb-4">
//               Une solution <span className="text-primary">complète</span>
//             </h2>
//             <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
//               Tout ce dont vous avez besoin pour fidéliser vos clients efficacement
//             </p>
//           </motion.div>
          
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
//             {[
//               {
//                 icon: Smartphone,
//                 title: "Scan intelligent",
//                 description: "Vos clients scannent leurs factures en quelques secondes. Les points sont crédités automatiquement."
//               },
//               {
//                 icon: BarChart3,
//                 title: "Analyses détaillées",
//                 description: "Suivez vos performances en temps réel. Prenez des décisions basées sur des données concrètes."
//               },
//               {
//                 icon: Users,
//                 title: "Multi-commerces",
//                 description: "Gérez plusieurs points de vente depuis une interface unique et centralisée."
//               },
//               {
//                 icon: Shield,
//                 title: "Sécurité renforcée",
//                 description: "Protection des données et transactions sécurisées pour une expérience sans risque."
//               },
//               {
//                 icon: Star,
//                 title: "Récompenses flexibles",
//                 description: "Créez des programmes de récompenses personnalisés adaptés à votre clientèle."
//               }
//             ].map((feature, index) => (
//               <FeatureCard key={index} {...feature} index={index} />
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* How it works */}
//       <section id="how-it-works" className="py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-primary/5 to-transparent">
//         <div className="max-w-7xl mx-auto">
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             whileInView={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.6 }}
//             viewport={{ once: true }}
//             className="text-center mb-16"
//           >
//             <h2 className="text-3xl md:text-4xl font-bold mb-4">
//               Simple et <span className="text-primary">efficace</span>
//             </h2>
//             <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
//               Une mise en place rapide, une utilisation intuitive
//             </p>
//           </motion.div>
          
//           <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
//             <StepItem 
//               number={1} 
//               title="Configuration rapide" 
//               description="Créez votre compte et configurez votre programme en quelques minutes seulement." 
//             />
//             <StepItem 
//               number={2} 
//               title="Automatisation intelligente" 
//               description="Les points sont automatiquement calculés et crédités après chaque achat." 
//             />
//             <StepItem 
//               number={3} 
//               title="Fidélisation optimisée" 
//               description="Vos clients accumulent et utilisent leurs points en toute simplicité." 
//             />
//           </div>
//         </div>
//       </section>

//       {/* Pricing Section */}
//       <section id="pricing" className="py-24 px-4 sm:px-6 lg:px-8">
//         <div className="max-w-7xl mx-auto">
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             whileInView={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.6 }}
//             viewport={{ once: true }}
//             className="text-center mb-16"
//           >
//             <h2 className="text-3xl md:text-4xl font-bold mb-4">
//               Des tarifs <span className="text-primary">adaptés</span>
//             </h2>
//             <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
//               Choisissez le plan qui correspond à votre activité
//             </p>
//           </motion.div>
          
//           <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
//             {[
//               {
//                 title: "Starter",
//                 price: "29€",
//                 period: "/mois",
//                 features: ["Jusqu'à 500 clients", "Scan illimité", "Support par email"],
//                 cta: "Commencer",
//                 popular: false
//               },
//               {
//                 title: "Pro",
//                 price: "79€",
//                 period: "/mois",
//                 features: ["Clients illimités", "Multi-commerces", "Support prioritaire"],
//                 cta: "Essai gratuit",
//                 popular: true
//               },
//               {
//                 title: "Enterprise",
//                 price: "Sur mesure",
//                 period: "",
//                 features: ["Solutions personnalisées", "API dédiée", "Account manager"],
//                 cta: "Nous contacter",
//                 popular: false
//               }
//             ].map((plan, index) => (
//               <motion.div
//                 key={index}
//                 initial={{ opacity: 0, y: 20 }}
//                 whileInView={{ opacity: 1, y: 0 }}
//                 transition={{ duration: 0.5, delay: index * 0.1 }}
//                 viewport={{ once: true }}
//                 className={`relative ${plan.popular ? "z-10" : ""}`}
//               >
//                 {plan.popular && (
//                   <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-white px-4 py-1 rounded-full text-sm font-medium shadow-md">
//                     Populaire
//                   </div>
//                 )}
//                 <Card className={`h-full p-8 flex flex-col ${plan.popular ? "border-2 border-primary shadow-xl" : "hover:border-primary/50"}`}>
//                   <div className="mb-6">
//                     <h3 className="text-xl font-semibold mb-2">{plan.title}</h3>
//                     <div className="text-3xl font-bold">
//                       {plan.price} <span className="text-base font-normal text-muted-foreground">{plan.period}</span>
//                     </div>
//                   </div>
                  
//                   <ul className="space-y-3 mb-8 flex-grow">
//                     {plan.features.map((feature, i) => (
//                       <li key={i} className="flex items-start">
//                         <Check className="h-5 w-5 text-primary mr-2 mt-0.5 flex-shrink-0" />
//                         <span className="text-muted-foreground">{feature}</span>
//                       </li>
//                     ))}
//                   </ul>
                  
//                   <Button 
//                     size="lg" 
//                     className={`w-full ${plan.popular ? "bg-primary hover:bg-primary/90" : "bg-gray-900 hover:bg-gray-800"}`}
//                   >
//                     {plan.cta}
//                   </Button>
//                 </Card>
//               </motion.div>
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* CTA Section */}
//       <section className="py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-primary to-primary/90">
//         <div className="max-w-4xl mx-auto text-center">
//           <motion.h2
//             initial={{ opacity: 0, y: 20 }}
//             whileInView={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.6 }}
//             viewport={{ once: true }}
//             className="text-3xl md:text-4xl font-bold text-white mb-6"
//           >
//             Prêt à transformer votre fidélisation client ?
//           </motion.h2>
          
//           <motion.p
//             initial={{ opacity: 0, y: 20 }}
//             whileInView={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.6, delay: 0.2 }}
//             viewport={{ once: true }}
//             className="text-xl text-white/90 mb-8 max-w-2xl mx-auto"
//           >
//             Rejoignez les milliers de commerces qui font confiance à GoFid
//           </motion.p>
          
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             whileInView={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.6, delay: 0.4 }}
//             viewport={{ once: true }}
//             className="flex flex-wrap gap-4 justify-center"
//           >
//             <Link href="/register">
//               <Button
//                 size="lg"
//                 className="bg-white text-primary hover:bg-white/90 shadow-lg"
//               >
//                 Commencer gratuitement
//                 <ArrowRight className="ml-2 h-5 w-5" />
//               </Button>
//             </Link>
//             <Button
//               size="lg"
//               variant="outline"
//               className="border-white text-white hover:bg-white/10 hover:text-white"
//             >
//               Voir une démo
//             </Button>
//           </motion.div>
//         </div>
//       </section>

//       {/* Footer */}
//       <footer className="py-16 px-4 sm:px-6 lg:px-8 bg-background">
//         <div className="max-w-7xl mx-auto">
//           <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 mb-12">
//             <div>
//               <div className="flex items-center mb-6">
//                 <GofidLogoShortLigth width={60} height={40} />
//                 <span className="ml-2 text-lg font-bold">GoFid</span>
//               </div>
//               <p className="text-sm text-muted-foreground">
//                 La solution de fidélisation nouvelle génération pour les commerces.
//               </p>
//             </div>
            
//             {[
//               {
//                 title: "Produit",
//                 links: ["Fonctionnalités", "Tarifs", "Cas d'usage", "Guide"]
//               },
//               {
//                 title: "Entreprise",
//                 links: ["À propos", "Blog", "Carrières", "Contact"]
//               },
//               {
//                 title: "Légal",
//                 links: ["Confidentialité", "CGU", "Mentions légales", "RGPD"]
//               }
//             ].map((section, index) => (
//               <div key={index}>
//                 <h3 className="font-semibold mb-4 text-foreground">{section.title}</h3>
//                 <ul className="space-y-3">
//                   {section.links.map((link, i) => (
//                     <li key={i}>
//                       <Link href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors">
//                         {link}
//                       </Link>
//                     </li>
//                   ))}
//                 </ul>
//               </div>
//             ))}
//           </div>
          
//           <div className="pt-8 border-t border-gray-100 dark:border-gray-800 text-sm text-muted-foreground">
//             <p>© {new Date().getFullYear()} GoFid. Tous droits réservés.</p>
//           </div>
//         </div>
//       </footer>
//     </div>
//   );
// }