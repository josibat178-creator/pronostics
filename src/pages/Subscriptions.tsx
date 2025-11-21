import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Check, Trophy, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Subscriptions = () => {
  const navigate = useNavigate();

  const plans = [
    {
      name: "Hebdomadaire",
      price: "9.99€",
      period: "/semaine",
      features: [
        "Accès à tous les pronostics",
        "Analyses détaillées",
        "Support par email",
        "Historique complet",
      ],
      popular: false,
    },
    {
      name: "Mensuel",
      price: "29.99€",
      period: "/mois",
      features: [
        "Tous les avantages Hebdo",
        "Notifications en temps réel",
        "Statistiques avancées",
        "Support prioritaire",
      ],
      popular: true,
    },
    {
      name: "VIP",
      price: "79.99€",
      period: "/3 mois",
      features: [
        "Tous les avantages Mensuel",
        "Accès anticipé aux pronostics",
        "Support WhatsApp direct",
        "Conseils personnalisés",
        "ROI garanti ou remboursé",
      ],
      popular: false,
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-dark">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/30 backdrop-blur">
        <div className="container mx-auto px-4 py-4">
          <Button 
            variant="ghost" 
            onClick={() => navigate("/")}
            className="text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-success/10 border border-success/20 rounded-full px-6 py-2 text-success mb-6">
            <Trophy className="w-4 h-4" />
            <span className="text-sm font-semibold">Choisissez Votre Formule</span>
          </div>
          
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Plans & Tarifs
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Sélectionnez l'abonnement qui correspond le mieux à vos besoins
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan, index) => (
            <Card 
              key={index}
              className={`p-8 bg-card/50 backdrop-blur relative ${
                plan.popular 
                  ? "border-success/50 shadow-success/20 shadow-2xl scale-105" 
                  : "border-border/50"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="bg-gradient-primary text-foreground px-4 py-1 rounded-full text-sm font-semibold">
                    Le Plus Populaire
                  </span>
                </div>
              )}

              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-foreground mb-2">
                  {plan.name}
                </h3>
                <div className="flex items-baseline justify-center gap-1">
                  <span className="text-5xl font-bold text-success">
                    {plan.price}
                  </span>
                  <span className="text-muted-foreground">
                    {plan.period}
                  </span>
                </div>
              </div>

              <ul className="space-y-4 mb-8">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-success flex-shrink-0 mt-0.5" />
                    <span className="text-foreground">{feature}</span>
                  </li>
                ))}
              </ul>

              <Button 
                className={`w-full ${
                  plan.popular 
                    ? "bg-gradient-primary hover:shadow-success" 
                    : "bg-secondary hover:bg-secondary/90"
                }`}
                onClick={() => {
                  // Payment integration will be added here
                  navigate("/auth");
                }}
              >
                Choisir ce Plan
              </Button>
            </Card>
          ))}
        </div>

        {/* Trust Section */}
        <div className="mt-16 text-center">
          <p className="text-muted-foreground mb-4">
            Paiement sécurisé via Flutterwave
          </p>
          <div className="flex justify-center gap-8 items-center flex-wrap">
            <div className="text-success font-semibold">✓ Paiement sécurisé</div>
            <div className="text-success font-semibold">✓ Annulation à tout moment</div>
            <div className="text-success font-semibold">✓ Garantie satisfaction</div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Subscriptions;
