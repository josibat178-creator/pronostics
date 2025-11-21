import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useUserRole } from '@/hooks/useUserRole';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, TrendingDown, Users as UsersIcon, ShieldCheck, Sparkles, Activity, BarChart3, LogOut } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';

interface Prediction {
  id: string;
  sport: string;
  match: string;
  odds: number;
  analysis: string;
  status: string;
  prediction_date: string;
  created_at: string;
}

interface Profile {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  created_at: string;
}

interface UserWithRole extends Profile {
  role?: string;
}

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { isAdmin, loading: roleLoading } = useUserRole();
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [users, setUsers] = useState<UserWithRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalPredictions: 0,
    winRate: 0,
    avgROI: 0,
    monthlyData: [] as { month: string; wins: number; losses: number; total: number }[],
    statusData: [] as { name: string; value: number }[],
  });
  const [formData, setFormData] = useState({
    sport: '',
    match: '',
    odds: '',
    analysis: '',
  });
  const [comboFormData, setComboFormData] = useState({
    name: '',
    selectedPredictions: [] as string[],
  });
  const [combos, setCombos] = useState<any[]>([]);

  useEffect(() => {
    if (!roleLoading && !isAdmin) {
      navigate('/dashboard');
      toast.error('Accès refusé');
    }
  }, [isAdmin, roleLoading, navigate]);

  useEffect(() => {
    if (isAdmin) {
      fetchPredictions();
      fetchUsers();
      fetchCombos();
      calculateStats();
    }
  }, [isAdmin]);

  const calculateStats = async () => {
    try {
      const { data: allPredictions, error } = await supabase
        .from('predictions')
        .select('*')
        .order('prediction_date', { ascending: false });

      if (error) throw error;

      const total = allPredictions.length;
      const wins = allPredictions.filter((p) => p.status === 'win').length;
      const winRate = total > 0 ? (wins / total) * 100 : 0;

      // Calculate ROI
      const totalStake = allPredictions.length * 10; // Assuming 10 units per bet
      const totalReturn = allPredictions.reduce((acc, p) => {
        if (p.status === 'win') return acc + (Number(p.odds) * 10);
        if (p.status === 'refund') return acc + 10;
        return acc;
      }, 0);
      const roi = totalStake > 0 ? ((totalReturn - totalStake) / totalStake) * 100 : 0;

      // Monthly data (last 6 months)
      const monthlyMap = new Map<string, { wins: number; losses: number; total: number }>();
      const now = new Date();
      for (let i = 5; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = date.toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' });
        monthlyMap.set(key, { wins: 0, losses: 0, total: 0 });
      }

      allPredictions.forEach((p) => {
        const date = new Date(p.prediction_date);
        const key = date.toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' });
        if (monthlyMap.has(key)) {
          const stats = monthlyMap.get(key)!;
          stats.total++;
          if (p.status === 'win') stats.wins++;
          if (p.status === 'lose') stats.losses++;
        }
      });

      const monthlyData = Array.from(monthlyMap.entries()).map(([month, data]) => ({
        month,
        ...data,
      }));

      // Status distribution
      const statusMap = new Map<string, number>();
      allPredictions.forEach((p) => {
        statusMap.set(p.status, (statusMap.get(p.status) || 0) + 1);
      });

      const statusData = [
        { name: 'Gagnés', value: statusMap.get('win') || 0 },
        { name: 'Perdus', value: statusMap.get('lose') || 0 },
        { name: 'En attente', value: statusMap.get('pending') || 0 },
        { name: 'Remboursés', value: statusMap.get('refund') || 0 },
      ].filter((d) => d.value > 0);

      setStats({
        totalPredictions: total,
        winRate: Number(winRate.toFixed(2)),
        avgROI: Number(roi.toFixed(2)),
        monthlyData,
        statusData,
      });
    } catch (error) {
      console.error('Error calculating stats:', error);
    }
  };

  const fetchPredictions = async () => {
    try {
      const { data, error } = await supabase
        .from('predictions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;
      setPredictions(data || []);
    } catch (error) {
      console.error('Error fetching predictions:', error);
      toast.error('Erreur lors du chargement des pronostics');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const { data: profiles, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;

      const usersWithRoles = await Promise.all(
        profiles.map(async (profile) => {
          const { data: roleData } = await supabase
            .from('user_roles')
            .select('role')
            .eq('user_id', profile.id)
            .single();

          return {
            ...profile,
            role: roleData?.role || 'user',
          };
        })
      );

      setUsers(usersWithRoles);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { error } = await supabase.from('predictions').insert({
        sport: formData.sport,
        match: formData.match,
        odds: Number(formData.odds),
        analysis: formData.analysis,
        published_by: user.id,
      });

      if (error) throw error;

      toast.success('Pronostic publié avec succès');
      setFormData({ sport: '', match: '', odds: '', analysis: '' });
      fetchPredictions();
      calculateStats();
    } catch (error) {
      console.error('Error creating prediction:', error);
      toast.error('Erreur lors de la publication du pronostic');
    }
  };

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      const { error } = await supabase
        .from('predictions')
        .update({ status })
        .eq('id', id);

      if (error) throw error;

      toast.success('Statut mis à jour avec succès');
      fetchPredictions();
      calculateStats();
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Erreur lors de la mise à jour du statut');
    }
  };

  const fetchCombos = async () => {
    try {
      const { data, error } = await supabase
        .from('prediction_combos')
        .select(`
          *,
          combo_predictions (
            prediction_id,
            predictions (*)
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCombos(data || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching combos:', error);
      setLoading(false);
    }
  };

  const handleComboSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (comboFormData.selectedPredictions.length < 2) {
      toast.error('Sélectionnez au moins 2 pronostics pour créer un combiné');
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Calculate total odds
      const selectedPreds = predictions.filter(p => 
        comboFormData.selectedPredictions.includes(p.id)
      );
      const totalOdds = selectedPreds.reduce((acc, p) => acc * Number(p.odds), 1);

      // Create combo
      const { data: comboData, error: comboError } = await supabase
        .from('prediction_combos')
        .insert({
          name: comboFormData.name,
          total_odds: totalOdds,
          published_by: user.id,
        })
        .select()
        .single();

      if (comboError) throw comboError;

      // Link predictions to combo
      const comboLinks = comboFormData.selectedPredictions.map(predId => ({
        combo_id: comboData.id,
        prediction_id: predId,
      }));

      const { error: linkError } = await supabase
        .from('combo_predictions')
        .insert(comboLinks);

      if (linkError) throw linkError;

      toast.success('Pari combiné créé avec succès');
      setComboFormData({ name: '', selectedPredictions: [] });
      fetchCombos();
    } catch (error) {
      console.error('Error creating combo:', error);
      toast.error('Erreur lors de la création du combiné');
    }
  };

  const handleTogglePrediction = (predictionId: string) => {
    setComboFormData(prev => ({
      ...prev,
      selectedPredictions: prev.selectedPredictions.includes(predictionId)
        ? prev.selectedPredictions.filter(id => id !== predictionId)
        : [...prev.selectedPredictions, predictionId],
    }));
  };

  const handleUpdateComboStatus = async (id: string, status: string) => {
    try {
      const { error } = await supabase
        .from('prediction_combos')
        .update({ status })
        .eq('id', id);

      if (error) throw error;

      toast.success('Statut du combiné mis à jour');
      fetchCombos();
    } catch (error) {
      console.error('Error updating combo status:', error);
      toast.error('Erreur lors de la mise à jour');
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success('Déconnexion réussie');
    navigate('/');
  };

  if (roleLoading || loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Chargement...</p>
      </div>
    );
  }

  if (!isAdmin) return null;

  const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))'];

  return (
    <div className="min-h-screen bg-gradient-dark py-10 px-4">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="rounded-3xl border border-border/60 bg-card/70 backdrop-blur px-6 py-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-6 h-6 text-success" />
              <p className="text-sm uppercase tracking-[0.4em] text-muted-foreground">
                Administration
              </p>
            </div>
            <h1 className="text-3xl font-bold text-foreground mt-3">
              Command Center
            </h1>
            <p className="text-muted-foreground mt-1">
              Gérez les pronostics, utilisateurs et performances en un coup d'œil.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className="border-success/40 text-success bg-success/10">
              Administrateur
            </Badge>
            <Button
              onClick={() => navigate('/admin/users')}
              variant="secondary"
              className="bg-secondary/20 border border-border/60"
            >
              Gestion utilisateurs
            </Button>
            <Button
              onClick={handleLogout}
              variant="outline"
              className="border-destructive/40 text-destructive hover:bg-destructive/10"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Déconnexion
            </Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <Card className="bg-card/70 border-border/60 backdrop-blur shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Pronostics</CardTitle>
              <Sparkles className="h-4 w-4 text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalPredictions}</div>
              <p className="text-xs text-muted-foreground mt-1">Historique complet</p>
            </CardContent>
          </Card>

          <Card className="bg-card/70 border-border/60 backdrop-blur shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Taux de Réussite</CardTitle>
              {stats.winRate >= 50 ? (
                <TrendingUp className="h-4 w-4 text-success" />
              ) : (
                <TrendingDown className="h-4 w-4 text-destructive" />
              )}
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.winRate}%</div>
              <p className="text-xs text-muted-foreground mt-1">Comparé aux 30 derniers jours</p>
            </CardContent>
          </Card>

          <Card className="bg-card/70 border-border/60 backdrop-blur shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">ROI Moyen</CardTitle>
              {stats.avgROI >= 0 ? (
                <TrendingUp className="h-4 w-4 text-success" />
              ) : (
                <TrendingDown className="h-4 w-4 text-destructive" />
              )}
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.avgROI}%</div>
              <p className="text-xs text-muted-foreground mt-1">Basé sur mise fixe 10u</p>
            </CardContent>
          </Card>

          <Card className="bg-card/70 border-border/60 backdrop-blur shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Utilisateurs</CardTitle>
              <UsersIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{users.length}</div>
              <p className="text-xs text-muted-foreground mt-1">10 plus récents affichés</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Card className="bg-card/70 border-border/60 backdrop-blur shadow-lg">
            <CardHeader>
              <CardTitle>Évolution Mensuelle</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={stats.monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="wins" stroke="hsl(var(--chart-1))" name="Gagnés" strokeWidth={2} />
                  <Line type="monotone" dataKey="losses" stroke="hsl(var(--chart-2))" name="Perdus" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="bg-card/70 border-border/60 backdrop-blur shadow-lg">
            <CardHeader>
              <CardTitle>Distribution des Statuts</CardTitle>
            </CardHeader>
            <CardContent className="flex justify-center">
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={stats.statusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="hsl(var(--primary))"
                    dataKey="value"
                  >
                    {stats.statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="simple" className="space-y-4">
          <TabsList className="grid w-full max-w-md grid-cols-2 bg-card/70 border border-border/60 rounded-2xl">
            <TabsTrigger value="simple">Pronostics Simples</TabsTrigger>
            <TabsTrigger value="combo">Paris Combinés</TabsTrigger>
          </TabsList>

          <TabsContent value="simple" className="space-y-6">
            <Card className="bg-card/70 border-border/60 backdrop-blur shadow-lg">
              <CardHeader>
                <CardTitle>Publier un nouveau pronostic</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Rédigez une analyse précise avant publication.
                </p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="sport">Sport</Label>
                      <Input
                        id="sport"
                        value={formData.sport}
                        onChange={(e) => setFormData({ ...formData, sport: e.target.value })}
                        placeholder="Football, Basketball, etc."
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="match">Match</Label>
                      <Input
                        id="match"
                        value={formData.match}
                        onChange={(e) => setFormData({ ...formData, match: e.target.value })}
                        placeholder="Team A vs Team B"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="odds">Cote</Label>
                      <Input
                        id="odds"
                        type="number"
                        step="0.01"
                        value={formData.odds}
                        onChange={(e) => setFormData({ ...formData, odds: e.target.value })}
                        placeholder="1.50"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="analysis">Analyse</Label>
                    <Textarea
                      id="analysis"
                      value={formData.analysis}
                      onChange={(e) => setFormData({ ...formData, analysis: e.target.value })}
                      placeholder="Analyse détaillée du pronostic..."
                      rows={4}
                      required
                    />
                  </div>

                  <Button type="submit" className="w-full">
                    Publier le pronostic
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card className="bg-card/70 border-border/60 backdrop-blur shadow-lg">
              <CardHeader>
                <CardTitle>Pronostics récents</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Sport</TableHead>
                      <TableHead>Match</TableHead>
                      <TableHead>Cote</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {predictions.map((prediction) => (
                      <TableRow key={prediction.id}>
                        <TableCell>{prediction.sport}</TableCell>
                        <TableCell>{prediction.match}</TableCell>
                        <TableCell>{prediction.odds}</TableCell>
                        <TableCell>
                          {new Date(prediction.prediction_date).toLocaleDateString('fr-FR')}
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={
                              prediction.status === 'win'
                                ? 'bg-success/15 text-success'
                                : prediction.status === 'lose'
                                ? 'bg-destructive/15 text-destructive'
                                : 'bg-warning/15 text-warning'
                            }
                          >
                            {prediction.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Select
                            value={prediction.status}
                            onValueChange={(value) => handleUpdateStatus(prediction.id, value)}
                          >
                            <SelectTrigger className="w-32">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="win">Win</SelectItem>
                              <SelectItem value="lose">Lose</SelectItem>
                              <SelectItem value="refund">Refund</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="combo" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Créer un pari combiné</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleComboSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="comboName">Nom du combiné</Label>
                    <Input
                      id="comboName"
                      value={comboFormData.name}
                      onChange={(e) => setComboFormData({ ...comboFormData, name: e.target.value })}
                      placeholder="Ex: Combiné du weekend"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Sélectionnez les pronostics (min. 2)</Label>
                    <div className="max-h-64 overflow-y-auto space-y-2 border rounded-md p-4">
                      {predictions.filter(p => p.status === 'pending').map((prediction) => (
                        <div key={prediction.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={prediction.id}
                            checked={comboFormData.selectedPredictions.includes(prediction.id)}
                            onCheckedChange={() => handleTogglePrediction(prediction.id)}
                          />
                          <label
                            htmlFor={prediction.id}
                            className="flex-1 text-sm cursor-pointer"
                          >
                            <span className="font-semibold">{prediction.match}</span>
                            {' '}
                            <span className="text-muted-foreground">({prediction.sport})</span>
                            {' - Cote: '}
                            <span className="text-success font-semibold">{prediction.odds}</span>
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {comboFormData.selectedPredictions.length >= 2 && (
                    <div className="p-4 bg-success/10 border border-success/20 rounded-md">
                      <p className="text-sm font-semibold">
                        Cote totale: {' '}
                        <span className="text-success text-lg">
                          {predictions
                            .filter(p => comboFormData.selectedPredictions.includes(p.id))
                            .reduce((acc, p) => acc * Number(p.odds), 1)
                            .toFixed(2)}
                        </span>
                      </p>
                    </div>
                  )}

                  <Button type="submit" className="w-full">
                    Créer le pari combiné
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Paris combinés récents</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {combos.map((combo) => (
                    <div key={combo.id} className="border border-border/60 rounded-xl p-4 space-y-3 bg-background/40">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-bold text-lg">{combo.name}</h4>
                          <p className="text-sm text-muted-foreground">
                            {new Date(combo.created_at).toLocaleDateString('fr-FR')}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-warning">{combo.total_odds}</p>
                          <p className="text-xs text-muted-foreground">Cote totale</p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        {combo.combo_predictions?.map((cp: any) => (
                          <div key={cp.prediction_id} className="text-sm pl-4 border-l-2 border-warning/30">
                            <span className="font-semibold">{cp.predictions.match}</span>
                            <span className="text-muted-foreground"> - {cp.predictions.odds}</span>
                          </div>
                        ))}
                      </div>

                      <div className="flex justify-between items-center pt-2">
                        <Badge
                          className={
                            combo.status === 'win'
                              ? 'bg-success/15 text-success'
                              : combo.status === 'lose'
                              ? 'bg-destructive/15 text-destructive'
                              : 'bg-warning/15 text-warning'
                          }
                        >
                          {combo.status}
                        </Badge>
                        <Select
                          value={combo.status}
                          onValueChange={(value) => handleUpdateComboStatus(combo.id, value)}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="win">Win</SelectItem>
                            <SelectItem value="lose">Lose</SelectItem>
                            <SelectItem value="refund">Refund</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminDashboard;
