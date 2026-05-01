import { useState } from "react";
import { askGroq } from "../../services/groq";
import jsPDF from "jspdf";

export default function Documents({ plan, answers, onRestart }) {
  const [docs, setDocs] = useState({});
  const [loading, setLoading] = useState({});

  const docPrompts = {
    "Police Complaint": `You are a legal document assistant. Based on the incident details, write a formal police complaint letter. Use plain English. Include: date, incident description, what was affected, what actions were taken, and a request for case registration. Sign off as "The Complainant".`,
    "Breach Notification Letter": `You are a legal document assistant. Write a formal data breach notification letter to be sent to affected customers. Include: what happened, what data was affected, what steps are being taken, and what customers should do. Keep it professional and calm.`,
    "Insurance Claim": `You are an insurance documentation assistant. Write a formal insurance claim document for a cybersecurity incident. Include: incident summary, timeline, affected systems or accounts, estimated impact, and actions taken. Keep it factual and structured.`,
    "Incident Log": `You are a cybersecurity analyst. Write a formal internal incident log entry. Include: incident classification, timeline, affected assets, actions taken, current status, and recommended next steps. Use a professional tone.`,
    "Bank Fraud Complaint": `You are a legal document assistant. Based on the incident details, write a formal bank fraud complaint letter addressed to the bank's fraud department. Include: date and time of fraud, transaction reference/ID, amount lost, how the fraud happened (e.g. OTP scam, phishing call), what evidence the user has (SMS, call logs), and a request for investigation and fund recovery. Use plain English. Sign off as "The Account Holder".`,
  };

  const generateDoc = async (docName) => {
    setLoading((prev) => ({ ...prev, [docName]: true }));

    const context = answers.map((a) => `Q: ${a.question}\nA: ${a.answer}`).join("\n\n");
    const planSummary = `Incident Type: ${plan.incidentType}\nSeverity: ${plan.severity}\nSummary: ${plan.summary}`;

    try {
      const content = await askGroq(
        [
          {
            role: "user",
            content: `Here is the incident information:\n\n${planSummary}\n\nUser answers:\n${context}\n\nGenerate the document now.`,
          },
        ],
        docPrompts[docName] || docPrompts["Incident Log"]
      );
      setDocs((prev) => ({ ...prev, [docName]: content }));
    } catch (err) {
      console.error(`Error generating ${docName}:`, err);
      setDocs((prev) => ({ ...prev, [docName]: `Error: ${err.message || "Please try again."}` }));
    } finally {
      setLoading((prev) => ({ ...prev, [docName]: false }));
    }
  };

  const downloadPDF = (docName, content) => {
    const doc = new jsPDF();
    const margin = 15;
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const maxWidth = pageWidth - margin * 2;
    const lineHeight = 5;
    const maxY = pageHeight - margin;

    doc.setFontSize(16);
    doc.setTextColor(40, 40, 40);
    doc.text(docName, margin, 20);

    doc.setFontSize(10);
    doc.setTextColor(80, 80, 80);
    const lines = doc.splitTextToSize(content, maxWidth);

    let y = 35;
    for (const line of lines) {
      if (y + lineHeight > maxY) {
        doc.addPage();
        y = margin;
      }
      doc.text(line, margin, y);
      y += lineHeight;
    }

    doc.save(`${docName.replace(/\s+/g, "_")}.pdf`);
  };

  const hasDocuments = plan.documentsNeeded && plan.documentsNeeded.length > 0;

  return (
    <div className="min-h-screen bg-gray-950 px-4 py-12">
      <div className="max-w-2xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <p className="text-red-500 text-xs font-bold uppercase tracking-widest mb-2">
            Document Generator
          </p>
          <h1 className="text-white text-3xl font-bold mb-2">Your Documents</h1>
          <p className="text-gray-400 text-sm">
            Generate and download any of the documents recommended for your incident.
          </p>
        </div>

        {/* Document cards */}
        {hasDocuments ? (
          <div className="flex flex-col gap-5">
            {plan.documentsNeeded.map((docName) => (
              <div
                key={docName}
                className="bg-gray-900 border border-gray-800 rounded-2xl p-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-white font-semibold">{docName}</h2>
                  {!docs[docName] && (
                    <button
                      onClick={() => generateDoc(docName)}
                      disabled={loading[docName]}
                      className="text-xs bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white px-4 py-2 rounded-lg transition-all duration-200"
                    >
                      {loading[docName] ? "Generating..." : "Generate"}
                    </button>
                  )}
                </div>

                {/* Document preview */}
                {docs[docName] && (
                  <>
                    <div className="bg-gray-950 border border-gray-700 rounded-xl p-4 mb-4 max-h-52 overflow-y-auto">
                      <p className="text-gray-300 text-xs whitespace-pre-wrap leading-relaxed">
                        {docs[docName]}
                      </p>
                    </div>
                    <button
                      onClick={() => downloadPDF(docName, docs[docName])}
                      className="w-full text-sm border border-gray-700 hover:border-red-500 text-gray-300 hover:text-white py-2 rounded-xl transition-all duration-200"
                    >
                      ⬇ Download as PDF
                    </button>
                  </>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 text-center">
            <p className="text-gray-400 text-sm mb-2">No documents were recommended for this type of incident.</p>
            <p className="text-gray-500 text-xs">Your response plan is sufficient for this case.</p>
          </div>
        )}

        {/* Restart button */}
        <button
          onClick={onRestart}
          className="w-full mt-8 border border-gray-700 hover:border-red-500 text-gray-400 hover:text-white font-semibold py-3 rounded-xl transition-all duration-200"
        >
          ← Start Over
        </button>

      </div>
    </div>
  );
}