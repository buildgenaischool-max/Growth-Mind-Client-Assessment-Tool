/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronRight, 
  ChevronLeft, 
  CheckCircle2, 
  FileText, 
  User, 
  Briefcase, 
  AlertCircle, 
  Target, 
  Download,
  Loader2,
  Mail,
  Phone,
  MapPin,
  X
} from 'lucide-react';
import { FormData, BusinessStage, Timeline, AssessmentReport as ReportType } from './types';
import { generateAssessmentReport } from './services/ai';

const INITIAL_DATA: FormData = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  businessName: '',
  location: '',
  businessStage: '',
  serviceType: '',
  targetSegment: '',
  yearsInBusiness: '',
  challenges: [],
  biggestChallenge: '',
  currentSolution: '',
  goals3to6Months: '',
  budgetRange: '',
  timeline: '',
  referralSource: ''
};

export default function App() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<FormData>(INITIAL_DATA);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [report, setReport] = useState<ReportType | null>(null);
  const [error, setError] = useState<string | null>(null);

  const totalSteps = 4;
  const progress = ((step - 1) / totalSteps) * 100;

  const handleNext = () => {
    if (validateStep()) {
      setStep(s => Math.min(s + 1, totalSteps + 1));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBack = () => {
    setStep(s => Math.max(s - 1, 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const validateStep = () => {
    if (step === 1) {
      if (!formData.firstName || !formData.lastName || !formData.email || !formData.businessName) {
        alert("Please fill in all required fields.");
        return false;
      }
    }
    if (step === 2) {
      if (!formData.businessStage || !formData.serviceType) {
        alert("Please provide your business stage and service type.");
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError(null);
    try {
      const generatedReport = await generateAssessmentReport(formData);
      setReport(generatedReport);
      setStep(5); // Success/Report step
    } catch (err) {
      setError("Failed to generate report. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const loadingMessages = [
    "Analyzing your business stage...",
    "Identifying operational bottlenecks...",
    "Evaluating market positioning...",
    "Synthesizing strategic recommendations...",
    "Finalizing your scaling report..."
  ];

  const [loadingStep, setLoadingStep] = useState(0);

  useEffect(() => {
    if (isSubmitting) {
      const interval = setInterval(() => {
        setLoadingStep(curr => (curr + 1) % loadingMessages.length);
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [isSubmitting]);

  const updateField = (field: keyof FormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const toggleChallenge = (challenge: string) => {
    const current = formData.challenges;
    if (current.includes(challenge)) {
      updateField('challenges', current.filter(c => c !== challenge));
    } else {
      updateField('challenges', [...current, challenge]);
    }
  };

  return (
    <div className="min-h-screen gradient-bg selection:bg-violet selection:text-white pb-20">
      {/* Header */}
      <header className="py-6 px-4 mb-8 bg-white border-b border-gray-mist no-print">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 group cursor-pointer">
            <div className="w-10 h-10 bg-midnight rounded-xl flex items-center justify-center text-white font-bold text-xl group-hover:scale-110 transition-transform">
              G
            </div>
            <div className="hidden sm:block">
              <h1 className="font-display font-bold text-lg leading-tight uppercase tracking-wider text-midnight">
                Growth Minds
              </h1>
              <p className="text-[10px] uppercase tracking-[0.2em] text-violet font-semibold">Consulting</p>
            </div>
          </div>
          {step <= totalSteps && (
            <div className="text-right">
              <p className="text-xs font-semibold text-violet uppercase tracking-wider mb-1">Assessment Progress</p>
              <div className="w-32 h-2 bg-cloud rounded-full overflow-hidden border border-gray-mist">
                <motion.div 
                  className="h-full bg-coral" 
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4">
        <AnimatePresence mode="wait">
          {step <= totalSteps ? (
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="glass-card rounded-3xl p-8 md:p-10"
            >
              <StepContent 
                step={step} 
                formData={formData} 
                updateField={updateField} 
                toggleChallenge={toggleChallenge}
              />

              {error && (
                <div className="mt-6 p-4 bg-coral/10 text-coral rounded-xl text-sm font-bold flex items-center gap-2">
                  <AlertCircle size={18} />
                  {error}
                </div>
              )}

              <div className="mt-10 flex items-center justify-between pt-6 border-t border-gray-mist">
                {step > 1 ? (
                  <button 
                    onClick={handleBack}
                    className="flex items-center gap-2 text-midnight/60 font-semibold hover:text-midnight transition-colors"
                  >
                    <ChevronLeft size={20} />
                    Back
                  </button>
                ) : <div />}

                {step < totalSteps ? (
                  <button 
                    onClick={handleNext}
                    className="bg-midnight text-white px-8 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-violet transition-all hover:shadow-lg hover:shadow-violet/20 active:scale-95"
                  >
                    Continue
                    <ChevronRight size={20} />
                  </button>
                ) : (
                  <button 
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className="bg-coral text-white px-8 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-opacity-90 transition-all hover:shadow-lg hover:shadow-coral/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed min-w-[200px] justify-center"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="animate-spin" size={20} />
                        <span className="ml-2 text-sm">{loadingMessages[loadingStep]}</span>
                      </>
                    ) : (
                      <>
                        Get My Assessment
                        <CheckCircle2 size={20} />
                      </>
                    )}
                  </button>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="report"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full max-w-3xl mx-auto -mx-8 md:-mx-20"
            >
              {report && <AssessmentReportView report={report} formData={formData} />}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer Info */}
      <footer className="mt-20 text-center no-print">
        <p className="text-midnight/40 text-sm font-medium">
          &copy; 2026 Growth Minds Consulting. All rights reserved.
        </p>
      </footer>
    </div>
  );
}

function InputLabel({ label, required }: { label: string, required?: boolean }) {
  return (
    <label className="block text-xs font-bold uppercase tracking-wider text-midnight/60 mb-2">
      {label} {required && <span className="text-coral">*</span>}
    </label>
  );
}

function StepContent({ step, formData, updateField, toggleChallenge }: any) {
  switch (step) {
    case 1:
      return (
        <div className="space-y-6 text-left">
          <div className="mb-8">
            <div className="w-12 h-12 bg-cloud rounded-2xl flex items-center justify-center text-violet mb-4">
              <User size={24} />
            </div>
            <h2 className="text-3xl font-bold text-midnight mb-2">Basic Information</h2>
            <p className="text-midnight/60 font-medium font-sans">Let's start with who you are and where you're based.</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <InputLabel label="First Name" required />
              <input 
                type="text" 
                value={formData.firstName} 
                onChange={(e) => updateField('firstName', e.target.value)}
                className="w-full bg-cloud border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-violet outline-none transition-all font-medium"
                placeholder="John"
              />
            </div>
            <div>
              <InputLabel label="Last Name" required />
              <input 
                type="text" 
                value={formData.lastName} 
                onChange={(e) => updateField('lastName', e.target.value)}
                className="w-full bg-cloud border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-violet outline-none transition-all font-medium"
                placeholder="Doe"
              />
            </div>
          </div>
          <div>
            <InputLabel label="Email Address" required />
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-midnight/30" size={18} />
              <input 
                type="email" 
                value={formData.email} 
                onChange={(e) => updateField('email', e.target.value)}
                className="w-full bg-cloud border-none rounded-xl pl-12 pr-4 py-3 focus:ring-2 focus:ring-violet outline-none transition-all font-medium"
                placeholder="john@example.com"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
             <div>
              <InputLabel label="Phone Number" />
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-midnight/30" size={18} />
                <input 
                  type="tel" 
                  value={formData.phone} 
                  onChange={(e) => updateField('phone', e.target.value)}
                  className="w-full bg-cloud border-none rounded-xl pl-12 pr-4 py-3 focus:ring-2 focus:ring-violet outline-none transition-all font-medium"
                  placeholder="+1 (555) 000-0000"
                />
              </div>
            </div>
            <div>
              <InputLabel label="Location (City/Region)" />
              <div className="relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-midnight/30" size={18} />
                <input 
                  type="text" 
                  value={formData.location} 
                  onChange={(e) => updateField('location', e.target.value)}
                  className="w-full bg-cloud border-none rounded-xl pl-12 pr-4 py-3 focus:ring-2 focus:ring-violet outline-none transition-all font-medium"
                  placeholder="New York, NY"
                />
              </div>
            </div>
          </div>
          <div>
            <InputLabel label="Business Name" required />
            <input 
              type="text" 
              value={formData.businessName} 
              onChange={(e) => updateField('businessName', e.target.value)}
              className="w-full bg-cloud border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-violet outline-none transition-all font-medium"
              placeholder="e.g. Acme Growth Co."
            />
          </div>
        </div>
      );
    case 2:
      return (
        <div className="space-y-6 text-left">
          <div className="mb-8">
            <div className="w-12 h-12 bg-cloud rounded-2xl flex items-center justify-center text-violet mb-4">
              <Briefcase size={24} />
            </div>
            <h2 className="text-3xl font-bold text-midnight mb-2">Business Details</h2>
            <p className="text-midnight/60 font-medium">Help us understand the stage and scope of your venture.</p>
          </div>
          
          <div>
            <InputLabel label="Current Business Stage" required />
            <div className="grid grid-cols-2 gap-3">
              {Object.values(BusinessStage).map((stage) => (
                <button
                  key={stage}
                  onClick={() => updateField('businessStage', stage)}
                  className={`px-4 py-3 rounded-xl border-2 transition-all font-semibold text-sm text-left ${
                    formData.businessStage === stage 
                    ? 'border-violet bg-violet/5 text-violet' 
                    : 'border-transparent bg-cloud text-midnight/60 hover:bg-gray-mist'
                  }`}
                >
                  {stage}
                </button>
              ))}
            </div>
          </div>

          <div>
            <InputLabel label="Type of Service / Offering" required />
            <input 
              type="text" 
              value={formData.serviceType} 
              onChange={(e) => updateField('serviceType', e.target.value)}
              className="w-full bg-cloud border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-violet outline-none transition-all font-medium"
              placeholder="e.g. Digital Marketing, SaaS, Consulting"
            />
          </div>

          <div>
            <InputLabel label="Target Customer Segment" />
            <input 
              type="text" 
              value={formData.targetSegment} 
              onChange={(e) => updateField('targetSegment', e.target.value)}
              className="w-full bg-cloud border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-violet outline-none transition-all font-medium"
              placeholder="e.g. B2B Tech Startups, Local Retailers"
            />
          </div>

          <div>
            <InputLabel label="Years in Business" />
            <input 
              type="number" 
              min="0"
              value={formData.yearsInBusiness} 
              onChange={(e) => updateField('yearsInBusiness', e.target.value)}
              className="w-full bg-cloud border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-violet outline-none transition-all font-medium"
              placeholder="e.g. 2"
            />
          </div>
        </div>
      );
    case 3:
      const challengeOptions = [
        "Inconsistent Client Flow",
        "Overwhelming Operations",
        "Unclear Brand Position",
        "Lack of Systematization",
        "Team Management Issues",
        "Slow Revenue Growth",
        "Technical Debt",
        "Difficulty Scaling"
      ];
      return (
        <div className="space-y-6 text-left">
          <div className="mb-8">
            <div className="w-12 h-12 bg-cloud rounded-2xl flex items-center justify-center text-violet mb-4">
              <AlertCircle size={24} />
            </div>
            <h2 className="text-3xl font-bold text-midnight mb-2">Challenges</h2>
            <p className="text-midnight/60 font-medium">What's holding you back from the next level?</p>
          </div>

          <div>
            <InputLabel label="Select Key Challenges" />
            <div className="flex flex-wrap gap-2">
              {challengeOptions.map((option) => (
                <button
                  key={option}
                  onClick={() => toggleChallenge(option)}
                  className={`px-4 py-2 rounded-lg border-2 text-xs font-bold transition-all ${
                    formData.challenges.includes(option)
                    ? 'bg-midnight border-midnight text-white'
                    : 'bg-cloud border-transparent text-midnight/60 hover:bg-gray-mist'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div>
            <InputLabel label="Your Biggest Challenge (Describe briefly)" />
            <textarea 
              value={formData.biggestChallenge} 
              onChange={(e) => updateField('biggestChallenge', e.target.value)}
              rows={3}
              className="w-full bg-cloud border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-violet outline-none transition-all font-medium resize-none"
              placeholder="Tell us a bit more about what keeps you up at night..."
            />
          </div>

          <div>
            <InputLabel label="Current Workaround / Solution" />
            <input 
              type="text" 
              value={formData.currentSolution} 
              onChange={(e) => updateField('currentSolution', e.target.value)}
              className="w-full bg-cloud border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-violet outline-none transition-all font-medium"
              placeholder="How are you managing this now?"
            />
          </div>
        </div>
      );
    case 4:
      return (
        <div className="space-y-6 text-left">
          <div className="mb-8">
            <div className="w-12 h-12 bg-cloud rounded-2xl flex items-center justify-center text-violet mb-4">
              <Target size={24} />
            </div>
            <h2 className="text-3xl font-bold text-midnight mb-2">Goals & Expectations</h2>
            <p className="text-midnight/60 font-medium">Tell us where you want to go.</p>
          </div>

          <div>
            <InputLabel label="Outcome desired in 3-6 months" />
            <textarea 
              value={formData.goals3to6Months} 
              onChange={(e) => updateField('goals3to6Months', e.target.value)}
              rows={3}
              className="w-full bg-cloud border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-violet outline-none transition-all font-medium resize-none"
              placeholder="Where do you see the business after working with us?"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <InputLabel label="Budget Range / Investment" />
              <select 
                value={formData.budgetRange}
                onChange={(e) => updateField('budgetRange', e.target.value)}
                className="w-full bg-cloud border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-violet outline-none transition-all font-medium"
              >
                <option value="">Select range</option>
                <option value="<$1k/mo">&lt; $1,000 / mo</option>
                <option value="$1k-$3k/mo">$1,000 - $3,000 / mo</option>
                <option value="$3k-$10k/mo">$3,000 - $10,000 / mo</option>
                <option value="$10k+/mo">$10,000+ / mo</option>
              </select>
            </div>
            <div>
              <InputLabel label="Timeline" />
              <select 
                value={formData.timeline}
                onChange={(e) => updateField('timeline', e.target.value)}
                className="w-full bg-cloud border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-violet outline-none transition-all font-medium"
              >
                <option value="">Select timeline</option>
                {Object.values(Timeline).map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          <div>
            <InputLabel label="How did you hear about us?" />
            <input 
              type="text" 
              value={formData.referralSource} 
              onChange={(e) => updateField('referralSource', e.target.value)}
              className="w-full bg-cloud border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-violet outline-none transition-all font-medium"
              placeholder="LinkedIn, Referral, Search, etc."
            />
          </div>
        </div>
      );
    default:
      return null;
  }
}

function AssessmentReportView({ report, formData }: { report: ReportType, formData: FormData }) {
  const handlePrint = () => window.print();

  return (
    <div className="space-y-8 print:space-y-6 text-left">
      {/* Report Header */}
      <div className="text-center mb-12 no-print">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="inline-flex items-center justify-center w-20 h-20 bg-mint/20 text-mint rounded-3xl mb-6"
        >
          <CheckCircle2 size={40} />
        </motion.div>
        <h2 className="text-4xl font-bold text-midnight mb-3 tracking-tight">Your Scaling Assessment is Ready</h2>
        <p className="text-xl text-midnight/60 font-medium">We've analyzed your inputs using our core growth matrix.</p>
      </div>

      <div className="glass-card rounded-[2.5rem] overflow-hidden p-0">
        {/* Branded Paper Header (Visible on Print) */}
        <div className="bg-midnight p-10 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
             <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-midnight font-black text-xl">G</div>
              <div>
                <h3 className="font-display font-bold text-lg leading-tight uppercase tracking-wider">Growth Minds</h3>
                <p className="text-[10px] uppercase tracking-[0.2em] text-violet font-semibold">Consulting</p>
              </div>
            </div>
            <h1 className="text-3xl font-bold font-display leading-tight">Growth Assessment Report</h1>
            <p className="text-white/60 font-medium mt-1">Prepared for: <span className="text-white">{formData.firstName} {formData.lastName} ({formData.businessName})</span></p>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-2xl p-4 border border-white/10 flex flex-col items-center justify-center min-w-[140px]">
            <p className="text-xs uppercase tracking-widest text-violet font-bold mb-1">Scaling Score</p>
            <div className="text-5xl font-black font-display text-mint">{report.readinessScore}<span className="text-xl font-normal text-white/40 ml-1">/100</span></div>
          </div>
        </div>

        <div className="p-10 space-y-10">
          {/* Summary Section */}
          <section>
            <h4 className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-violet mb-4">
              <FileText size={16} />
              Strategic Summary
            </h4>
            <div className="text-lg leading-relaxed text-midnight/80 font-medium bg-cloud p-6 rounded-2xl italic border-l-4 border-violet">
              "{report.summary}"
            </div>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {/* Challenges */}
            <section>
               <h4 className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-coral mb-4">
                <AlertCircle size={16} />
                Identified Obstacles
              </h4>
              <ul className="space-y-3">
                {report.keyChallenges.map((challenge, i) => (
                  <li key={i} className="flex items-start gap-3 bg-white border border-gray-mist p-4 rounded-xl shadow-sm">
                    <div className="w-6 h-6 bg-coral/10 text-coral rounded-lg flex-shrink-0 flex items-center justify-center mt-0.5">
                      <X size={14} />
                    </div>
                    <span className="text-sm font-semibold text-midnight/80">{challenge}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Insights */}
            <section>
               <h4 className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-violet mb-4">
                <Target size={16} />
                Strategic Insights
              </h4>
              <ul className="space-y-4">
                {report.insights.map((insight, i) => (
                  <li key={i} className="relative pl-6 before:content-[''] before:absolute before:left-0 before:top-2 before:w-1.5 before:h-1.5 before:bg-violet before:rounded-full">
                    <p className="text-sm font-medium text-midnight/70 leading-relaxed">{insight}</p>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
             {/* Recommendations */}
             <section>
               <h4 className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-mint mb-4">
                <CheckCircle2 size={16} />
                Top Recommendations
              </h4>
               <div className="space-y-3">
                 {report.recommendations.map((rec, i) => (
                   <div key={i} className="bg-cloud p-4 rounded-xl border-l-4 border-mint">
                     <p className="text-sm font-bold text-midnight tracking-tight">{rec}</p>
                   </div>
                 ))}
               </div>
            </section>

            {/* Next Steps */}
            <section>
               <h4 className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-midnight mb-4">
                <Briefcase size={16} />
                Next Steps with Growth Minds
              </h4>
               <div className="space-y-3">
                 {report.nextSteps.map((step, i) => (
                   <div key={i} className="flex items-center gap-3 bg-midnight text-white p-4 rounded-xl">
                     <span className="text-violet font-bold font-display">{i + 1}.</span>
                     <span className="text-xs font-bold uppercase tracking-wider">{step}</span>
                   </div>
                 ))}
               </div>
            </section>
          </div>
          
          <div className="pt-10 border-t border-gray-mist text-center space-y-4">
            <h3 className="text-2xl font-bold">Ready to scale without the chaos?</h3>
            <p className="text-midnight/60 font-medium max-w-lg mx-auto">
              This assessment is just the beginning. Let's turn these insights into a concrete action plan for your business.
            </p>
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4 no-print">
               <button className="bg-coral text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-2 hover:shadow-xl hover:shadow-coral/20 transition-all hover:-translate-y-1">
                 Book My Strategy Session
                 <ChevronRight size={20} />
               </button>
               <button 
                 onClick={handlePrint}
                 className="bg-cloud text-midnight px-8 py-4 rounded-2xl font-bold flex items-center gap-2 hover:bg-gray-mist transition-all"
               >
                 <Download size={20} />
                 Download PDF Report
               </button>
            </div>
          </div>
        </div>
      </div>

       {/* Print specific footer */}
       <div className="hidden print:block text-center mt-10 text-xs text-midnight/40 border-t pt-4">
         Report generated by Growth Minds Assessment Tool. Visit us at growthminds.consulting
       </div>
    </div>
  );
}
