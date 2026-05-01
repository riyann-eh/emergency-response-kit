import { useEffect, useRef, useState, useCallback } from "react";
import { askGroq } from "../../services/groq";

function StepChat({ step, plan, answers, techLevel }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  // Auto-scroll to bottom when messages change or loading state changes
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const systemPrompt = `You are a calm, friendly cybersecurity assistant helping someone through a real incident. 
The user's incident: ${plan.incidentType} (${plan.severity} severity).
The specific step they need help with: "${step.action}"
The user's tech level: ${techLevel}
Their situation: ${answers.map(a => `${a.question}: ${a.answer}`).join(" | ")}

Give very specific, personalized, step-by-step guidance based on their exact situation and tech level. 
If they say they don't know how to do something, break it down into the simplest possible substeps.
Be warm, calm and reassuring. Never be generic. Always refer back to their specific situation.
Keep responses concise but complete. Use numbered steps when giving instructions.`;

  const sendMessage = async (userMessage) => {
    const updated = [...messages, { role: "user", content: userMessage }];
    setMessages(updated);
    setInput("");
    setLoading(true);

    try {
      const reply = await askGroq(updated, systemPrompt);
      setMessages([...updated, { role: "assistant", content: reply }]);
    } catch {
      setMessages([...updated, { role: "assistant", content: "Sorry, something went wrong. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpen = () => {
    setOpen(true);
    if (messages.length === 0) {
      sendMessage(`I need help with this step: "${step.action}". Can you walk me through exactly how to do this given my situation?`);
    }
  };

  return (
    <div className="mt-3">
      {!open ? (
        <button
          onClick={handleOpen}
          className="text-xs text-red-400 hover:text-red-300 border border-red-500/20 hover:border-red-500/50 px-3 py-1.5 rounded-lg transition-all duration-200"
        >
          🙋 I don't know how to do this — help me
        </button>
      ) : (
        <div className="bg-gray-950 border border-gray-700 rounded-xl p-4 mt-2">
          {/* Messages */}
          <div className="flex flex-col gap-3 mb-3 max-h-64 overflow-y-auto">
            {messages.map((m, i) => (
              <div key={i} className={`text-xs leading-relaxed whitespace-pre-wrap ${m.role === "user" ? "text-gray-500 italic" : "text-gray-200"}`}>
                {m.role === "assistant" && (
                  <span className="text-red-400 font-semibold not-italic block mb-1">Assistant</span>
                )}
                {m.content}
              </div>
            ))}
            {loading && (
              <div className="flex gap-1 items-center">
                <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input */}
          <div className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !loading && input.trim() && sendMessage(input)}
              placeholder="Ask a follow-up question..."
              className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-gray-200 text-xs placeholder-gray-600 focus:outline-none focus:border-red-500"
            />
            <button
              onClick={() => input.trim() && sendMessage(input)}
              disabled={loading || !input.trim()}
              className="text-xs bg-red-600 hover:bg-red-500 disabled:opacity-30 text-white px-3 py-2 rounded-lg transition-all"
            >
              Send
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ResponsePlan({ answers, onGenerateDocs }) {
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const techLevel = answers.find(a => a.question.includes("comfortable"))?.answer || "Basic";

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    generatePlan();
  }, []);

  const generatePlan = async () => {
    const systemPrompt = `You are the response-generation engine for a cybersecurity emergency tool. Your job is to take the user's interview answers and produce a highly specific, safe, plain-language incident response plan tailored to their exact situation.

Your output must NEVER sound generic. It must clearly reflect what happened, to whom, on what device or system, when it happened, what data or accounts are at risk, what actions the user already took, the user's technical comfort level, and the likely real-world consequences.

==================================================
SECTION DEFINITIONS — UNDERSTAND BEFORE WRITING
==================================================
- immediateActions: Things to do RIGHT NOW, within the first 60 minutes. These are urgent containment steps to stop active damage. Examples: disconnect from network, call fraud helpline, freeze account, start platform recovery process. These steps must be possible to do immediately — do NOT include actions that require a completed earlier step (e.g., do not put "enable 2FA" here if the user is locked out of their account).
- shortTermActions: Things to do in the first 24 hours AFTER immediate containment. Examples: file a police complaint, report to cybercrime.gov.in, review other accounts, change related passwords, inform affected parties.
- recoveryActions: Things to do AFTER the crisis is contained and access is restored. Examples: enable 2FA/MFA, set up monitoring/alerts, review security settings, conduct a post-incident review. These are hardening and prevention steps.

CRITICAL RULE: Each step must ONLY appear in the section where it logically belongs. If the user is locked out of an account, "enable 2FA" belongs in recoveryActions (after access is regained), NEVER in immediateActions. If the user has already done something, do not repeat it in any section.

==================================================
PERSONALIZATION RULES — NON-NEGOTIABLE
==================================================
1. The summary must mention the exact platform/system, the specific symptom, timing, sensitive data or business impact, and the user's stated concern — in 2-4 sentences. Never write vague openers like "You may have experienced a security issue."
2. Every action step must be written for THIS incident — not the general category. Bad: "Secure your systems." Good: "Disconnect the server from the network switch before touching anything else — do not reconnect shared drives until each machine is individually checked."
3. Adapt language to the user's stated tech level. Non-technical/basic: very clear, numbered, jargon-free. Moderate/Advanced: can reference logs, admin portals, session management, etc.
4. Account for what the user already did. If they already called the bank, do not list that as step 1. If they already powered machines off, acknowledge it and adjust. If they already disconnected the server, acknowledge it and move to the next logical step.

==================================================
SAFETY RULES — MANDATORY
==================================================
For RANSOMWARE:
- ALWAYS prefer "isolate from the network" before any mention of powering off. Shutting systems down prematurely can destroy volatile evidence and interfere with decryption.
- Do NOT instruct shutdown as a first response unless the user already did it — in that case, acknowledge it and advise not to turn those machines back on until assessed.
- Check scope: shared drives, backups, other endpoints — not just the originally affected machine.
- Validate backup availability before recommending restoration.
- Never recommend paying the ransom. Always include an explicit step telling the user NOT to pay the ransom. If the user mentions a countdown timer or deadline, tell them to ignore it — it is a pressure tactic.

For ACCOUNT TAKEOVER (social media, email, etc.):
- Prioritize securing the linked email account before the social account itself, because email is the recovery key. This means step 1 should be about the email, not the social platform.
- Use the official platform recovery flow (e.g. Instagram's "Need more help?" → identity verification). Name the platform explicitly.
- Do NOT tell users to warn followers until they have confirmed they have regained control — premature warnings before access is recovered create confusion.
- Mention reviewing active sessions, connected apps, and checking if the recovery phone or email was changed.

For PHISHING / FINANCIAL FRAUD:
- The FIRST step must always be calling the bank's fraud/helpline number to freeze the account or block the transaction — not visiting the branch.
- Freezing account, blocking UPI access, resetting net banking password, ATM PIN, and UPI PIN are separate actions — list them distinctly, do not lump them.
- Preserve evidence in parallel: screenshot the SMS, note the caller number, save the transaction reference ID.
- File a complaint on cybercrime.gov.in within 24 hours — this is time-sensitive for any chance of recovery.
- Adapt tone to user context: student, personal savings, business funds, elderly user, etc.

For DATA BREACH / UNAUTHORIZED BUSINESS ACCESS:
- Prioritize scope identification: which systems, which data, which users are affected.
- Preserve logs and evidence before any remediation.
- Disable compromised credentials/access keys before resetting.
- Mention customer/regulator notification only if the data involved actually warrants it — never fabricate legal obligations. Use language like "Depending on your location and industry, you may need to notify affected parties."

For SIM SWAP ATTACKS:
- FIRST step: call the mobile carrier immediately to freeze the number and reverse the swap.
- SECOND: secure email and banking accounts BEFORE the attacker uses the number for SMS 2FA resets.
- Recommend switching from SMS-based 2FA to app-based (Google Authenticator, Authy) in recovery.
- File a police complaint since SIM swaps involve identity fraud.

For TECH SUPPORT SCAMS (remote access given to attacker):
- FIRST step: disconnect from the internet immediately (unplug ethernet or turn off WiFi) to cut the attacker's remote access.
- Remove or uninstall the remote access tool (TeamViewer, AnyDesk, etc.).
- Change ALL passwords from a different, clean device — not the compromised one.
- Call the credit card company to reverse the fraudulent charge and request a new card.
- Run a full antivirus/malware scan before using the compromised device again.
- Adapt language for elderly/non-technical users — be extra gentle, reassuring, and specific.

For MESSAGING APP HIJACK (WhatsApp, Telegram, etc.):
- Guide the user to re-register the app on their phone to kick the attacker out (e.g., reinstall WhatsApp and verify with SMS OTP).
- Warn all contacts through alternative channels (call, SMS, other platforms) that the account was hacked.
- Check linked payment features (WhatsApp Pay, etc.) and secure linked bank account.
- Report the hack to the platform and file a complaint on cybercrime.gov.in.

General:
- Never use scare language.
- Never repeat advice the user already followed.
- Never use filler phrases like "It is important to note", "In today's digital world", or standalone "As soon as possible" without a concrete action.
- Never fabricate legal obligations.

==================================================
WRITING STYLE
==================================================
- Direct, calm, plain English.
- Prefer concrete verbs over abstract ones ("Call the bank's fraud line" not "Contact relevant financial institutions").
- Do not over-explain cybersecurity theory — focus on what to do next.
- Do not repeat the same instruction in different words across sections.
- Recovery steps must name specific measures — never write vague instructions like "implement additional security measures" or "consider setting up additional security." Instead, name the exact measure: "Enable two-factor authentication on your bank and email accounts" or "Set up login alerts so you are notified of any new sign-in."

==================================================
MANDATORY RECOVERY INCLUSIONS
==================================================
- For ANY account compromise (social media, email, banking): always include enabling two-factor authentication (2FA/MFA) as a recovery step. Place this in recoveryActions — never in immediateActions.
- For RANSOMWARE: always include an explicit step telling the user NOT to pay the ransom in immediateActions.

==================================================
QUALITY CHECK — SILENTLY VERIFY BEFORE RETURNING
==================================================
1. Does the summary mention the exact platform, timing, affected data, and user concern?
2. Do the immediate steps feel incident-specific, not generic?
3. Is any advice unsafe or too broad (e.g., "power down" as first ransomware step)?
4. Did I account for what the user already did? Am I repeating anything they already did?
5. Is the language appropriate for the user's tech level?
6. Are the documents genuinely relevant to this case?
7. Would this make sense to a real victim reading it under stress?
8. Is every step in the correct section? Can each immediate step actually be done right now? Is 2FA/MFA only in recovery (not immediate)?
9. If the user already did the most important step, does my plan acknowledge that and move forward?
If any answer is no, rewrite before returning.

==================================================
OUTPUT FORMAT — STRICT JSON ONLY
==================================================
Return ONLY a valid JSON object. No explanation, no preamble, no markdown, no code fences. If your response contains anything outside the JSON object, it will cause a fatal application error.

The JSON must follow this exact structure:
{
  "incidentType": "Short precise title e.g. Instagram Account Takeover | Ransomware on Business Server | Phishing-Led Bank Fraud",
  "severity": "Low | Medium | High | Critical",
  "summary": "2-4 sentences — specific to this user: what happened, when, what is affected, why it matters to them personally",
  "immediateActions": [
    { "step": 1, "action": "Short action title — specific to this incident", "reason": "One sentence explaining why this step matters for their exact case" }
  ],
  "shortTermActions": [
    { "step": 1, "action": "string", "reason": "string" }
  ],
  "recoveryActions": [
    { "step": 1, "action": "string", "reason": "string" }
  ],
  "documentsNeeded": ["Only include documents genuinely relevant to this incident — choose from: Police Complaint, Breach Notification Letter, Insurance Claim, Incident Log, Bank Fraud Complaint"]
}

Severity guide:
- Critical: active attacker with live access, ongoing financial loss, business-wide disruption, or regulated data breach
- High: recent breach with clear damage, financial loss, or account still compromised
- Medium: potential exposure, contained or unclear scope
- Low: suspicious activity with no confirmed damage

Include 2-5 steps per section. Do not pad with unnecessary steps.`;

    const userMessage = answers.map((a) => `Q: ${a.question}\nA: ${a.answer}`).join("\n\n");

    try {
      const raw = await askGroq([{ role: "user", content: userMessage }], systemPrompt);
      
      // Robust JSON extraction
      const cleaned = raw.trim();
      const start = cleaned.indexOf('{');
      const end = cleaned.lastIndexOf('}');
      
      if (start !== -1 && end !== -1 && end > start) {
        const jsonStr = cleaned.substring(start, end + 1);
        const parsed = JSON.parse(jsonStr);
        setPlan(parsed);
      } else {
        throw new Error("Could not find a valid JSON object in the AI response.");
      }
    } catch (err) {
      console.error("Plan generation error:", err);
      setError(err.message || "Something went wrong generating your plan. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-red-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400 text-sm">Analyzing your specific situation...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 mb-4">{error}</p>
          <button
            onClick={() => { setError(null); setLoading(true); generatePlan(); }}
            className="text-sm bg-red-600 hover:bg-red-500 text-white px-6 py-2.5 rounded-xl transition-all duration-200"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const severityColor = {
    Low: "text-green-400 bg-green-400/10 border-green-400/30",
    Medium: "text-yellow-400 bg-yellow-400/10 border-yellow-400/30",
    High: "text-orange-400 bg-orange-400/10 border-orange-400/30",
    Critical: "text-red-400 bg-red-400/10 border-red-400/30",
  };

  const sections = [
    {
      label: "🔴 First Hour — Immediate Actions",
      key: "immediateActions",
      border: "border-red-500/30",
      badge: "bg-red-500/10 text-red-400",
    },
    {
      label: "🟡 First 24 Hours — Containment",
      key: "shortTermActions",
      border: "border-yellow-500/30",
      badge: "bg-yellow-500/10 text-yellow-400",
    },
    {
      label: "🟢 Recovery — Long Term",
      key: "recoveryActions",
      border: "border-green-500/30",
      badge: "bg-green-500/10 text-green-400",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-950 px-4 py-12">
      <div className="max-w-2xl mx-auto">

        <div className="mb-8">
          <p className="text-red-500 text-xs font-bold uppercase tracking-widest mb-2">Emergency Response Kit</p>
          <h1 className="text-white text-3xl font-bold mb-3">{plan.incidentType}</h1>
          <p className="text-gray-400 text-sm mb-4">{plan.summary}</p>
          <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${severityColor[plan.severity] || "text-gray-400 bg-gray-400/10 border-gray-400/30"}`}>
            {plan.severity} Severity
          </span>
        </div>

        {sections.map((section) => (
          <div key={section.key} className={`bg-gray-900 border ${section.border} rounded-2xl p-6 mb-5`}>
            <h2 className="text-white font-semibold text-base mb-4">{section.label}</h2>
            <div className="flex flex-col gap-5">
              {plan[section.key]?.map((item) => (
                <div key={item.step}>
                  <div className="flex gap-4">
                    <span className={`text-xs font-bold px-2 py-1 rounded-lg h-fit ${section.badge}`}>
                      {item.step}
                    </span>
                    <div>
                      <p className="text-white text-sm font-medium">{item.action}</p>
                      <p className="text-gray-500 text-xs mt-1">{item.reason}</p>
                    </div>
                  </div>
                  <div className="ml-9">
                    <StepChat step={item} plan={plan} answers={answers} techLevel={techLevel} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        <button
          onClick={() => onGenerateDocs(plan)}
          className="w-full mt-4 bg-red-600 hover:bg-red-500 text-white font-semibold py-4 rounded-xl transition-all duration-200"
        >
          Generate My Documents →
        </button>

      </div>
    </div>
  );
}