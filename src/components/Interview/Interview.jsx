import { useState } from "react";
import { questions } from "../../data/questions";

export default function Interview({ onComplete }) {
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [textInput, setTextInput] = useState("");

  const q = questions[current];

  const handleAnswer = (answer) => {
    if (!answer.trim()) return;
    const updated = [...answers, { question: q.text, answer }];
    setAnswers(updated);
    setTextInput("");

    if (current + 1 < questions.length) {
      setCurrent(current + 1);
    } else {
      onComplete(updated);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
      <div className="w-full max-w-xl">

        {/* Progress bar */}
        <div className="mb-6">
          <div className="flex justify-between text-xs text-gray-500 mb-1">
            <span>Question {current + 1} of {questions.length}</span>
            <span>{Math.round(((current + 1) / questions.length) * 100)}%</span>
          </div>
          <div className="w-full bg-gray-800 rounded-full h-1.5">
            <div
              className="bg-red-500 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${((current + 1) / questions.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Question card */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 shadow-xl">
          <span className="text-red-500 text-xs font-bold uppercase tracking-widest">
            Incident Assessment
          </span>
          <h2 className="text-white text-xl font-semibold mt-3 mb-6 leading-snug">
            {q.text}
          </h2>

          {/* Text input */}
          {q.type === "text" && (
            <div className="flex flex-col gap-3">
              <textarea
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder={q.placeholder}
                rows={4}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-gray-200 text-sm placeholder-gray-600 focus:outline-none focus:border-red-500 resize-none transition-all duration-200"
              />
              <button
                onClick={() => handleAnswer(textInput)}
                disabled={!textInput.trim()}
                className="self-end bg-red-600 hover:bg-red-500 disabled:opacity-30 disabled:cursor-not-allowed text-white text-sm font-semibold px-6 py-2.5 rounded-xl transition-all duration-200"
              >
                Continue →
              </button>
            </div>
          )}

          {/* Options */}
          {q.type === "options" && (
            <div className="flex flex-col gap-3">
              {q.options.map((option, i) => (
                <button
                  key={i}
                  onClick={() => handleAnswer(option)}
                  className="text-left px-4 py-3 rounded-xl border border-gray-700 text-gray-300 hover:border-red-500 hover:text-white hover:bg-red-500/10 transition-all duration-200 text-sm"
                >
                  {option}
                </button>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}