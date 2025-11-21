-- Table pour les paris combinés
CREATE TABLE public.prediction_combos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  total_odds NUMERIC NOT NULL,
  published_by UUID NOT NULL,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Table de liaison entre combos et pronostics
CREATE TABLE public.combo_predictions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  combo_id UUID NOT NULL REFERENCES public.prediction_combos(id) ON DELETE CASCADE,
  prediction_id UUID NOT NULL REFERENCES public.predictions(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(combo_id, prediction_id)
);

-- Enable RLS
ALTER TABLE public.prediction_combos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.combo_predictions ENABLE ROW LEVEL SECURITY;

-- Policies pour prediction_combos
CREATE POLICY "Anyone can view combos"
ON public.prediction_combos
FOR SELECT
USING (true);

CREATE POLICY "Only admins and experts can create combos"
ON public.prediction_combos
FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'expert'::app_role));

CREATE POLICY "Only admins and experts can update their combos"
ON public.prediction_combos
FOR UPDATE
USING ((has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'expert'::app_role)) AND published_by = auth.uid());

CREATE POLICY "Only admins can delete combos"
ON public.prediction_combos
FOR DELETE
USING (has_role(auth.uid(), 'admin'::app_role));

-- Policies pour combo_predictions
CREATE POLICY "Anyone can view combo predictions"
ON public.combo_predictions
FOR SELECT
USING (true);

CREATE POLICY "Only admins and experts can add predictions to combos"
ON public.combo_predictions
FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'expert'::app_role));

CREATE POLICY "Only admins can delete combo predictions"
ON public.combo_predictions
FOR DELETE
USING (has_role(auth.uid(), 'admin'::app_role));

-- Trigger pour updated_at
CREATE TRIGGER update_prediction_combos_updated_at
BEFORE UPDATE ON public.prediction_combos
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();