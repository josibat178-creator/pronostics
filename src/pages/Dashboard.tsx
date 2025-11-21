import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogOut, Trophy, TrendingUp, Calendar, UserRound, UserRoundPen, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const Dashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [predictions, setPredictions] = useState<any[]>([]);
  const [combos, setCombos] = useState<any[]>([]);
  const [hasActiveSubscription, setHasActiveSubscription] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [profileForm, setProfileForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
  });
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);

  useEffect(() => {
    checkUser();
    fetchPredictions();
    fetchCombos();
  }, []);

  const checkUser = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      navigate("/auth");
      return;
    }
    
    // Vérifier si l'utilisateur est admin et le rediriger
    const { data: roleData } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', session.user.id)
      .single();
    
    if (roleData?.role === 'admin') {
      navigate("/admin");
      return;
    }
    
    // Vérifier si l'utilisateur a un abonnement actif
    const { data: subscriptionData } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', session.user.id)
      .eq('status', 'active')
      .gte('end_date', new Date().toISOString())
      .maybeSingle();
    
    setHasActiveSubscription(!!subscriptionData);
    setUser(session.user);
    await fetchProfile(session.user.id, session.user.email);
    setLoading(false);
  };

  const fetchProfile = async (userId: string, fallbackEmail?: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      toast({
        variant: "destructive",
        title: "Erreur profil",
        description: "Impossible de récupérer vos informations.",
      });
      return;
    }

    if (data) {
      setProfile(data);
      setProfileForm({
        first_name: data.first_name || "",
        last_name: data.last_name || "",
        email: data.email || fallbackEmail || "",
      });
    } else {
      setProfileForm((prev) => ({
        ...prev,
        email: fallbackEmail || prev.email,
      }));
    }
  };

  const fetchPredictions = async () => {
    const { data } = await supabase
      .from('predictions')
      .select('*')
      .eq('prediction_date', new Date().toISOString().split('T')[0])
      .order('created_at', { ascending: false });
    
    if (data) setPredictions(data);
  };

  const fetchCombos = async () => {
    const { data: combosData } = await supabase
      .from('prediction_combos')
      .select(`
        *,
        combo_predictions (
          prediction_id,
          predictions (*)
        )
      `)
      .order('created_at', { ascending: false });
    
    if (combosData) setCombos(combosData);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast({
      title: "Déconnexion réussie",
      description: "À bientôt !",
    });
    navigate("/");
  };

  const handleProfileSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;
    setProfileSaving(true);

    const updates = {
      first_name: profileForm.first_name.trim(),
      last_name: profileForm.last_name.trim(),
    };

    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id);

    if (error) {
      toast({
        variant: "destructive",
        title: "Mise à jour impossible",
        description: "Veuillez réessayer plus tard.",
      });
    } else {
      setProfile((prev: any) => prev ? { ...prev, ...updates } : prev);
      toast({
        title: "Profil mis à jour",
        description: "Vos informations ont bien été enregistrées.",
      });
      setProfileDialogOpen(false);
    }

    setProfileSaving(false);
  };

  const initials = `${profileForm.first_name?.charAt(0) || user?.email?.charAt(0) || ""}${profileForm.last_name?.charAt(0) || ""}`.trim();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-dark flex items-center justify-center">
        <div className="text-center">
          <Trophy className="w-12 h-12 text-success animate-pulse mx-auto mb-4" />
          <p className="text-muted-foreground">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-dark">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/30 backdrop-blur">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Trophy className="w-6 h-6 text-success" />
            <span className="text-xl font-bold text-foreground">Pronostics Pro</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-sm font-semibold text-foreground">
                {profile?.first_name ? `${profile.first_name} ${profile.last_name}` : user?.email}
              </span>
              <span className="text-xs text-muted-foreground">
                {hasActiveSubscription ? "Abonné actif" : "Sans abonnement"}
              </span>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="border-border bg-card/70 hover:bg-card focus-visible:ring-2 focus-visible:ring-success/60"
                >
                  <UserRound className="w-5 h-5 text-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 bg-card/95 backdrop-blur border-border/60">
                <DropdownMenuLabel>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10 border border-border/50">
                      <AvatarFallback className="bg-success/10 text-success font-semibold">
                        {initials || "PP"}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {profile?.first_name ? `${profile.first_name} ${profile.last_name}` : "Profil"}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">{profileForm.email}</p>
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="gap-2 cursor-pointer"
                  onSelect={(event) => {
                    event.preventDefault();
                    setProfileDialogOpen(true);
                  }}
                >
                  <UserRoundPen className="w-4 h-4" />
                  Gérer le profil
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="gap-2 text-destructive focus:text-destructive cursor-pointer"
                  onSelect={(event) => {
                    event.preventDefault();
                    handleLogout();
                  }}
                >
                  <LogOut className="w-4 h-4" />
                  Se déconnecter
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">
            Tableau de Bord
          </h1>
          <p className="text-muted-foreground">
            Bienvenue sur votre espace personnel
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6 bg-card/50 backdrop-blur border-success/20">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-success/10">
                <Trophy className="w-6 h-6 text-success" />
              </div>
              <span className="text-3xl font-bold text-success">0</span>
            </div>
            <h3 className="text-sm font-medium text-muted-foreground">
              Pronostics Gagnants
            </h3>
          </Card>

          <Card className="p-6 bg-card/50 backdrop-blur border-secondary/20">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-secondary/10">
                <TrendingUp className="w-6 h-6 text-secondary" />
              </div>
              <span className="text-3xl font-bold text-secondary">0%</span>
            </div>
            <h3 className="text-sm font-medium text-muted-foreground">
              Taux de Réussite
            </h3>
          </Card>

          <Card className="p-6 bg-card/50 backdrop-blur border-warning/20">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-warning/10">
                <Calendar className="w-6 h-6 text-warning" />
              </div>
              <span className="text-3xl font-bold text-warning">0</span>
            </div>
            <h3 className="text-sm font-medium text-muted-foreground">
              Jours d'Abonnement
            </h3>
          </Card>
        </div>

        {/* Pronostics Today */}
        <Card className="p-6 bg-card/50 backdrop-blur border-border/50 mb-8">
          <h2 className="text-2xl font-bold text-foreground mb-4">
            Pronostics du Jour
          </h2>
          
          {predictions.length > 0 ? (
            <div className="space-y-4">
              {predictions.map((prediction) => (
                <div 
                  key={prediction.id}
                  className={`relative p-4 border rounded-lg ${
                    hasActiveSubscription 
                      ? 'border-border bg-background/50' 
                      : 'border-border/30 bg-background/20'
                  }`}
                >
                  <div className={hasActiveSubscription ? '' : 'blur-sm pointer-events-none select-none'}>
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <span className="text-xs text-muted-foreground bg-secondary/20 px-2 py-1 rounded">
                          {prediction.sport}
                        </span>
                        <h3 className="text-lg font-bold text-foreground mt-2">
                          {prediction.match}
                        </h3>
                      </div>
                      <span className="text-xl font-bold text-success">
                        {prediction.odds}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {prediction.analysis}
                    </p>
                  </div>
                  
                  {!hasActiveSubscription && (
                    <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm rounded-lg">
                      <div className="text-center">
                        <Trophy className="w-12 h-12 text-warning mx-auto mb-2" />
                        <p className="text-sm font-semibold text-foreground mb-2">
                          Abonnez-vous pour voir ce pronostic
                        </p>
                        <Button 
                          onClick={() => navigate("/subscriptions")}
                          size="sm"
                          className="bg-gradient-primary"
                        >
                          S'abonner
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Trophy className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">
                Aucun pronostic disponible pour le moment
              </p>
            </div>
          )}
        </Card>

        {/* Paris Combinés */}
        {combos.length > 0 && (
          <Card className="p-6 bg-card/50 backdrop-blur border-border/50 mb-8">
            <h2 className="text-2xl font-bold text-foreground mb-4">
              Paris Combinés
            </h2>
            
            <div className="space-y-6">
              {combos.map((combo) => (
                <div 
                  key={combo.id}
                  className={`relative p-4 border-2 rounded-lg ${
                    hasActiveSubscription 
                      ? 'border-warning/50 bg-warning/5' 
                      : 'border-warning/20 bg-warning/5'
                  }`}
                >
                  <div className={hasActiveSubscription ? '' : 'blur-sm pointer-events-none select-none'}>
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-xl font-bold text-foreground">
                        {combo.name}
                      </h3>
                      <div className="text-right">
                        <span className="text-2xl font-bold text-warning">
                          {combo.total_odds}
                        </span>
                        <p className="text-xs text-muted-foreground">Cote Totale</p>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      {combo.combo_predictions?.map((cp: any) => (
                        <div key={cp.prediction_id} className="pl-4 border-l-2 border-warning/30">
                          <div className="flex justify-between items-center">
                            <div>
                              <span className="text-xs text-muted-foreground">
                                {cp.predictions.sport}
                              </span>
                              <p className="font-semibold text-foreground">
                                {cp.predictions.match}
                              </p>
                            </div>
                            <span className="text-sm font-bold text-success">
                              {cp.predictions.odds}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  {!hasActiveSubscription && (
                    <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm rounded-lg">
                      <div className="text-center">
                        <Trophy className="w-12 h-12 text-warning mx-auto mb-2" />
                        <p className="text-sm font-semibold text-foreground mb-2">
                          Abonnez-vous pour voir ce combiné
                        </p>
                        <Button 
                          onClick={() => navigate("/subscriptions")}
                          size="sm"
                          className="bg-gradient-primary"
                        >
                          S'abonner
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          <Card className="p-6 bg-card/50 backdrop-blur border-border/50 hover:border-success/40 transition-colors cursor-pointer"
                onClick={() => navigate("/history")}>
            <h3 className="text-xl font-bold text-foreground mb-2">Historique</h3>
            <p className="text-muted-foreground">
              Consultez tous les pronostics passés et leurs résultats
            </p>
          </Card>

          <Card className="p-6 bg-card/50 backdrop-blur border-border/50 hover:border-success/40 transition-colors cursor-pointer"
                onClick={() => navigate("/stats")}>
            <h3 className="text-xl font-bold text-foreground mb-2">Statistiques</h3>
            <p className="text-muted-foreground">
              Analysez vos performances avec des graphiques détaillés
            </p>
          </Card>
        </div>
      </main>
      <Dialog open={profileDialogOpen} onOpenChange={setProfileDialogOpen}>
        <DialogContent className="bg-card/95 border-border/60 backdrop-blur">
          <DialogHeader>
            <DialogTitle>Profil utilisateur</DialogTitle>
            <DialogDescription>
              Mettez à jour vos informations personnelles pour une expérience personnalisée.
            </DialogDescription>
          </DialogHeader>

          <form className="space-y-4 mt-4" onSubmit={handleProfileSubmit}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="first_name">Prénom</Label>
                <Input
                  id="first_name"
                  value={profileForm.first_name}
                  onChange={(e) => setProfileForm((prev) => ({ ...prev, first_name: e.target.value }))}
                  required
                  className="bg-background/60 border-border"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="last_name">Nom</Label>
                <Input
                  id="last_name"
                  value={profileForm.last_name}
                  onChange={(e) => setProfileForm((prev) => ({ ...prev, last_name: e.target.value }))}
                  required
                  className="bg-background/60 border-border"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={profileForm.email}
                disabled
                className="bg-background/40 border-border text-muted-foreground cursor-not-allowed"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setProfileDialogOpen(false)}
                className="border-border"
              >
                Annuler
              </Button>
              <Button
                type="submit"
                className="bg-gradient-primary text-primary-foreground"
                disabled={profileSaving}
              >
                {profileSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Enregistrer
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Dashboard;
