import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Trophy, TrendingUp } from "lucide-react";

const Stats = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate("/auth");
      return;
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-dark flex items-center justify-center">
        <Trophy className="w-12 h-12 text-success animate-pulse" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-dark">
      <header className="border-b border-border/50 bg-card/30 backdrop-blur">
        <div className="container mx-auto px-4 py-4">
          <Button 
            variant="ghost" 
            onClick={() => navigate("/dashboard")}
            className="text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour au Dashboard
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">
            Statistiques
          </h1>
          <p className="text-muted-foreground">
            Analysez vos performances en détail
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card className="p-6 bg-card/50 backdrop-blur border-success/20">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 rounded-lg bg-success/10">
                <Trophy className="w-6 h-6 text-success" />
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground">
                  Taux de Réussite
                </h3>
                <p className="text-3xl font-bold text-success">0%</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-card/50 backdrop-blur border-secondary/20">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 rounded-lg bg-secondary/10">
                <TrendingUp className="w-6 h-6 text-secondary" />
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground">
                  ROI Total
                </h3>
                <p className="text-3xl font-bold text-secondary">+0%</p>
              </div>
            </div>
          </Card>
        </div>

        <Card className="p-6 bg-card/50 backdrop-blur border-border/50">
          <h2 className="text-2xl font-bold text-foreground mb-4">
            Graphiques de Performance
          </h2>
          <div className="text-center py-12">
            <TrendingUp className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground">
              Les graphiques seront disponibles après vos premiers pronostics
            </p>
          </div>
        </Card>
      </main>
    </div>
  );
};

export default Stats;
