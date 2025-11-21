import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import {
  Activity,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  Trophy,
  Users2,
  PlayCircle,
} from "lucide-react";

type Highlight = {
  label: string;
  value: string;
  description: string;
  icon: LucideIcon;
  accentClass: string;
  badgeClass: string;
};

type Feature = {
  title: string;
  description: string;
  icon: LucideIcon;
  accentClass: string;
  badgeClass: string;
};

type WorkflowStep = {
  title: string;
  description: string;
  icon: LucideIcon;
  hint: string;
};

type Testimonial = {
  quote: string;
  author: string;
  role: string;
  roi: string;
};

const Index = () => {
  const navigate = useNavigate();

  const heroHighlights: Highlight[] = [
    {
      label: "ROI moyen",
      value: "+250%",
      description: "Calculé sur les 90 derniers jours",
      icon: TrendingUp,
      accentClass: "text-secondary",
      badgeClass: "border-secondary/30 bg-secondary/10",
    },
    {
      label: "Pronostics gagnants",
      value: "78%",
      description: "Taux de réussite vérifié",
      icon: Trophy,
      accentClass: "text-success",
      badgeClass: "border-success/30 bg-success/10",
    },
    {
      label: "Communauté active",
      value: "15K+",
      description: "Membres accompagnés",
      icon: Users2,
      accentClass: "text-warning",
      badgeClass: "border-warning/30 bg-warning/10",
    },
  ];

  const featureHighlights: Feature[] = [
    {
      title: "Pronostics d'experts",
      description: "Analyses rédigées par une équipe certifiée avec suivi détaillé.",
      icon: Trophy,
      accentClass: "text-success",
      badgeClass: "bg-success/10 border-success/30",
    },
    {
      title: "Statistiques en direct",
      description: "Tableaux de bord dynamiques pour suivre ROI, séries et bankroll.",
      icon: BarChart3,
      accentClass: "text-secondary",
      badgeClass: "bg-secondary/10 border-secondary/30",
    },
    {
      title: "Alertes instantanées",
      description: "Notifications dès qu'un nouveau pronostic premium est disponible.",
      icon: Sparkles,
      accentClass: "text-warning",
      badgeClass: "bg-warning/10 border-warning/30",
    },
    {
      title: "Historique transparent",
      description: "Chaque pari est archivé avec résultat vérifiable et cote d'origine.",
      icon: CheckCircle2,
      accentClass: "text-success",
      badgeClass: "bg-success/10 border-success/30",
    },
    {
      title: "Coaching personnalisé",
      description: "Nos experts répondent à vos questions et ajustent la stratégie.",
      icon: Users2,
      accentClass: "text-secondary",
      badgeClass: "bg-secondary/10 border-secondary/30",
    },
    {
      title: "Sécurité & conformité",
      description: "Données protégées et méthodes validées, sans promesses irréalistes.",
      icon: ShieldCheck,
      accentClass: "text-warning",
      badgeClass: "bg-warning/10 border-warning/30",
    },
  ];

  const workflowSteps: WorkflowStep[] = [
    {
      title: "Analyse Quotidienne",
      description: "Nos algorithmes croisent plus de 40 indicateurs (forme, blessures, météo...).",
      icon: Target,
      hint: "Étape 01",
    },
    {
      title: "Sélection Premium",
      description: "Les experts valident manuellement les côtes avec la meilleure value.",
      icon: ShieldCheck,
      hint: "Étape 02",
    },
    {
      title: "Suivi & Coaching",
      description: "Vous recevez le plan détaillé + conseils bankroll directement sur le dashboard.",
      icon: Activity,
      hint: "Étape 03",
    },
  ];

  const testimonials: Testimonial[] = [
    {
      quote: "Depuis que je suis les plans VIP, ma bankroll a doublé sans stress. Les analyses sont ultra claires.",
      author: "Paul M.",
      role: "Membre VIP",
      roi: "+182% sur 4 mois",
    },
    {
      quote: "J'apprécie surtout la transparence : tout est tracé, impossible de tricher sur les résultats.",
      author: "Sonia L.",
      role: "Abonnée Premium",
      roi: "+96% en 8 semaines",
    },
  ];

  const trustedLogos = ["Winamax", "Betclic", "Parions Sport", "Unibet", "Zebet"];

  return (
    <div className="min-h-screen bg-gradient-dark">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border/40">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(34,197,94,0.25),_transparent_55%)]" />
        <div className="absolute inset-y-0 right-0 w-1/3 bg-gradient-to-l from-success/10 to-transparent blur-3xl" />

        <div className="container mx-auto px-4 py-24 relative z-10">
          <div className="max-w-6xl mx-auto flex flex-col gap-12">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 bg-card/60 border border-success/30 rounded-full px-6 py-2 text-success">
                <Sparkles className="w-4 h-4" />
                <span className="text-sm font-semibold uppercase tracking-wide">
                  Plateforme #1 des parieurs ambitieux
                </span>
              </div>

              <div className="space-y-4">
                <h1 className="text-5xl md:text-7xl font-bold leading-tight text-foreground">
                  Passez au{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-primary">
                    niveau supérieur
                  </span>{" "}
                  avec nos pronostics d'experts
                </h1>
                <p className="text-lg md:text-xl text-muted-foreground max-w-2xl">
                  Recevez chaque jour des analyses exploitables, des plans bankroll précis et
                  un suivi complet pour sécuriser vos gains.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  size="lg"
                  className="bg-gradient-primary hover:shadow-success text-lg px-8 py-6 group"
                  onClick={() => navigate("/auth")}
                >
                  Commencer Maintenant
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-border hover:bg-card text-lg px-8 py-6 flex items-center justify-center gap-2"
                  onClick={() => navigate("/subscriptions")}
                >
                  Voir les Abonnements
                </Button>
                <Button
                  size="lg"
                  variant="ghost"
                  className="text-muted-foreground hover:text-success gap-2"
                  onClick={() => navigate("/history")}
                >
                  <PlayCircle className="w-5 h-5" />
                  Voir nos résultats
                </Button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center sm:text-left">
                {heroHighlights.map((item) => (
                  <Card key={item.label} className="p-5 bg-card/70 border-border/60">
                    <div className={`w-12 h-12 rounded-2xl border mx-auto sm:mx-0 flex items-center justify-center mb-4 ${item.badgeClass}`}>
                      <item.icon className={`w-5 h-5 ${item.accentClass}`} />
                    </div>
                    <p className="text-muted-foreground text-sm">{item.label}</p>
                    <p className="text-3xl font-semibold text-foreground">{item.value}</p>
                    <p className="text-xs text-muted-foreground mt-1">{item.description}</p>
                  </Card>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-16 border border-border/40 rounded-3xl bg-card/40 backdrop-blur px-8 py-6">
            <p className="text-xs uppercase tracking-[0.4em] text-muted-foreground text-center mb-4">
              Confiance des parieurs sur
            </p>
            <div className="flex flex-wrap items-center justify-center gap-6 text-muted-foreground/80 text-center">
              {trustedLogos.map((logo) => (
                <span key={logo} className="text-lg font-semibold tracking-wide">
                  {logo}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="p-6 text-center bg-card/60 border-success/30 hover:border-success/50 transition-colors">
              <p className="text-4xl font-bold text-success mb-2">78%</p>
              <p className="text-muted-foreground">Taux de réussite global</p>
            </Card>
            <Card className="p-6 text-center bg-card/60 border-secondary/30 hover:border-secondary/50 transition-colors">
              <p className="text-4xl font-bold text-secondary mb-2">+250%</p>
              <p className="text-muted-foreground">ROI moyen sur 3 mois</p>
            </Card>
            <Card className="p-6 text-center bg-card/60 border-warning/30 hover:border-warning/50 transition-colors">
              <p className="text-4xl font-bold text-warning mb-2">15K+</p>
              <p className="text-muted-foreground">Membres accompagnés</p>
            </Card>
          </div>
        </div>
      </section>

      {/* Feature Section */}
      <section className="py-20 border-y border-border/40 bg-card/20">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mb-12">
            <p className="text-sm uppercase tracking-[0.4em] text-success mb-2">Méthode éprouvée</p>
            <h2 className="text-4xl font-bold text-foreground mb-4">Tout ce qu'il vous faut pour parier sereinement</h2>
            <p className="text-lg text-muted-foreground">
              Notre plateforme combine expertise humaine, data intelligence et accompagnement personnalisé.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featureHighlights.map((feature) => (
              <Card
                key={feature.title}
                className="p-6 bg-card/70 border-border/60 hover:border-success/40 transition-all group text-center sm:text-left"
              >
                <div
                  className={`w-12 h-12 rounded-2xl border flex items-center justify-center mb-4 group-hover:scale-105 transition-transform mx-auto sm:mx-0 ${feature.badgeClass}`}
                >
                  <feature.icon className={`w-6 h-6 ${feature.accentClass}`} />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-sm uppercase tracking-[0.4em] text-secondary mb-2">Processus</p>
            <h2 className="text-4xl font-bold mb-4">Comment nous bâtissons chaque pronostic</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Transparence totale sur nos étapes pour que vous sachiez exactement d'où viennent les recommandations.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {workflowSteps.map((step) => (
              <Card key={step.title} className="p-6 bg-card/60 border-border/50 flex flex-col gap-4">
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>{step.hint}</span>
                  <step.icon className="w-5 h-5 text-success" />
                </div>
                <h3 className="text-2xl font-semibold text-foreground">{step.title}</h3>
                <p className="text-muted-foreground flex-1">{step.description}</p>
                <div className="h-1 w-full rounded-full bg-border/60 overflow-hidden">
                  <div className="h-full bg-gradient-primary" />
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 border-y border-border/40 bg-card/10">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-sm uppercase tracking-[0.4em] text-success mb-2">Avis</p>
              <h2 className="text-4xl font-bold">Ils ont franchi le cap</h2>
            </div>
            <Button variant="outline" className="border-success/40 text-success hover:bg-success/10" onClick={() => navigate("/subscriptions")}>
              Rejoindre la communauté
            </Button>
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            {testimonials.map((testimonial) => (
              <Card key={testimonial.author} className="p-6 bg-card/70 border-border/60 h-full flex flex-col">
                <Star className="w-8 h-8 text-warning mb-4" />
                <p className="text-lg text-foreground mb-6">&ldquo;{testimonial.quote}&rdquo;</p>
                <div className="mt-auto">
                  <p className="font-semibold text-foreground">{testimonial.author}</p>
                  <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                  <p className="text-sm text-success mt-1">{testimonial.roi}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-primary opacity-10" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <p className="text-sm uppercase tracking-[0.4em] text-muted-foreground">Passez à l'action</p>
            <h2 className="text-4xl md:text-5xl font-bold text-foreground">
              Prêt à sécuriser vos prochains gains ?
            </h2>
            <p className="text-xl text-muted-foreground">
              Accédez à l'intégralité des pronostics, historiques et outils dès aujourd'hui.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="bg-gradient-primary hover:shadow-success text-lg px-12 py-6"
                onClick={() => navigate("/auth")}
              >
                Créer un Compte Gratuit
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-border hover:bg-card text-lg px-10 py-6"
                onClick={() => navigate("/subscriptions")}
              >
                Voir les formules
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border/50">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Pronostics Pro. Tous droits réservés.</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
