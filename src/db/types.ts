export type Note = {
  id: number;
  content: string;
  createdAt: string; // ISO
  updatedAt: string; // ISO
  dayKey: string; // YYYY-MM-DD local
};

export type Analysis = {
  id: number;
  dayKey: string;
  createdAt: string;
  alignmentScore: number;
  scoreRationale: string;
  analysis: string;
  alignedActions: string[];
  misalignedActions: string[];
  blindSpot: string;
  compoundOneMonth: string;
  compoundOneYear: string;
  compoundFiveYears: string;
  tomorrowPriority: string;
  finalQuestion: string;
  rawJson: string;
};

export type AnalysisPayload = {
  alignment_score: number;
  score_rationale: string;
  analysis: string;
  aligned_actions: string[];
  misaligned_actions: string[];
  blind_spot: string;
  compound_effect: {
    one_month: string;
    one_year: string;
    five_years: string;
  };
  tomorrow_priority: string;
  final_question: string;
};

export type AppSettings = {
  apiKey: string | null;
  model: string | null;
};
