export enum BusinessStage {
  PRE_LAUNCH = "Pre-launch",
  EARLY_STAGE = "Early stage",
  GROWING = "Growing",
  SCALING = "Scaling"
}

export enum Timeline {
  URGENT = "Urgent (Within 1 month)",
  FLEXIBLE = "Flexible (2-3 months)",
  EXPLORING = "Exploring (3+ months)"
}

export interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  businessName: string;
  location: string;
  
  businessStage: BusinessStage | "";
  serviceType: string;
  targetSegment: string;
  yearsInBusiness: string;
  
  challenges: string[];
  biggestChallenge: string;
  currentSolution: string;
  
  goals3to6Months: string;
  budgetRange: string;
  timeline: Timeline | "";
  referralSource: string;
}

export interface AssessmentReport {
  summary: string;
  keyChallenges: string[];
  readinessScore: number; // 0-100
  insights: string[];
  recommendations: string[];
  nextSteps: string[];
}
