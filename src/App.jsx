import { useState } from "react";
import Interview from "./components/Interview/Interview";
import ResponsePlan from "./components/ResponsePlan/ResponsePlan";
import Documents from "./components/Documents/Documents";

const STAGES = {
  LANDING: "landing",
  INTERVIEW: "interview",
  PLAN: "plan",
  DOCUMENTS: "documents",
};

export default function App() {
  const [stage, setStage] = useState(STAGES.LANDING);
  const [answers, setAnswers] = useState([]);
  const [plan, setPlan] = useState(null);

  const handleInterviewComplete = (collectedAnswers) => {
    setAnswers(collectedAnswers);
    setStage(STAGES.PLAN);
  };

  const handleGenerateDocs = (generatedPlan) => {
    setPlan(generatedPlan);
    setStage(STAGES.DOCUMENTS);
  };

  const handleRestart = () => {
    setAnswers([]);
    setPlan(null);
    setStage(STAGES.LANDING);
  };

  if (stage === STAGES.INTERVIEW) {
    return <Interview onComplete={handleInterviewComplete} />;
  }

  if (stage === STAGES.PLAN) {
    return (
      <ResponsePlan
        answers={answers}
        onGenerateDocs={handleGenerateDocs}
      />
    );
  }

  if (stage === STAGES.DOCUMENTS) {
    return (
      <Documents
        plan={plan}
        answers={answers}
        onRestart={handleRestart}
      />
    );
  }

  // Landing page
  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
      <div className="max-w-xl w-full text-center">

        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-full px-4 py-1.5 mb-8">
          <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
          <span className="text-red-400 text-xs font-semibold uppercase tracking-widest">
            Cybersecurity Emergency Tool
          </span>
        </div>

        {/* Heading */}
        <h1 className="text-white text-5xl font-bold mb-4 leading-tight">
          Incident Response <br />
          <span className="text-red-500">Kit Generator</span>
        </h1>

        <p className="text-gray-400 text-base mb-10 leading-relaxed">
          Something went wrong? Don't panic. Answer a few quick questions and
          get a step-by-step response plan and ready-to-use documents in seconds.
        </p>

        {/* Feature pills */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {[
            "Account Compromise",
            "Ransomware",
            "Data Breach",
            "Malware",
            "Financial Fraud",
            "Phishing",
          ].map((tag) => (
            <span
              key={tag}
              className="text-xs text-gray-400 border border-gray-700 rounded-full px-3 py-1"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* CTA */}
        <button
          onClick={() => setStage(STAGES.INTERVIEW)}
          className="bg-red-600 hover:bg-red-500 text-white font-semibold text-base px-10 py-4 rounded-xl transition-all duration-200 shadow-lg shadow-red-500/20"
        >
          Start My Response Plan →
        </button>

        <p className="text-gray-600 text-xs mt-6">
          Free · No account needed · Takes under 2 minutes
        </p>

      </div>
    </div>
  );
}