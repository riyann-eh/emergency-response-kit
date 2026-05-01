# Emergency Response Kit 🚨

The **Emergency Response Kit** is an intelligent, dynamic cybersecurity and digital crisis management application. It provides users with immediate, highly personalized, and safe incident response plans when they face digital emergencies like ransomware attacks, account takeovers, phishing, financial fraud, and data theft.

Powered by a robust AI engine (LLaMA via Groq API) and built with a modern React frontend, the application is designed to be a calming, reliable guide during high-stress situations.

## ✨ Key Features

*   **Dynamic Response Generation:** Translates a user's situational answers into a structured, categorized, and easily digestible action plan.
*   **Strict Safety Logic:** Built-in safeguards ensure users are given correct, non-destructive advice (e.g., advising users *not* to power down a ransomware-infected machine to preserve evidence, or prioritizing freezing bank accounts over filing police reports in fraud cases).
*   **Smart Categorization:** Automatically splits tasks into three critical phases:
    *   🔴 **Immediate Actions** (First Hour Containment)
    *   🟡 **Short-Term Actions** (First 24 Hours)
    *   🟢 **Recovery Actions** (Long Term Prevention, e.g., 2FA setup)
*   **Context-Aware Chat Support:** Users who don't know how to complete a specific step can ask the "StepChat" assistant for micro-instructions tailored precisely to their tech literacy level and specific incident.
*   **Automated Document Suggestions:** Recommends necessary legal or procedural documents (e.g., Police Complaints, Breach Notifications) based on the specific incident severity.

## 🛠️ Technology Stack

*   **Frontend Framework:** React 18
*   **Build Tool:** Vite
*   **Styling:** Tailwind CSS (via App.css)
*   **AI Engine:** Groq API (`llama-3.3-70b-versatile`)

## 🚀 Getting Started

Follow these steps to set up the project locally.

### Prerequisites

*   Node.js (v16 or higher recommended)
*   npm or yarn
*   A valid [Groq API Key](https://console.groq.com/keys)

### Installation

1.  **Clone the repository** (if applicable) or navigate to the project directory:
    ```bash
    cd emergency-response-kit
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up Environment Variables:**
    Create a `.env` file in the root directory and add your Groq API key:
    ```env
    VITE_GROQ_API_KEY=your_groq_api_key_here
    ```

4.  **Start the Development Server:**
    ```bash
    npm run dev
    ```

5.  **Open the App:**
    Navigate to `http://localhost:5173/` in your browser.

## 🧠 How the Engine Works

The core intelligence of the Emergency Response Kit lies in its highly-tuned System Prompt (`ResponsePlan.jsx`). The engine operates under non-negotiable personalization and safety rules:
*   **No Generic Advice:** Every response is explicitly tied to the user's situation (e.g., specific platforms, specific compromised data).
*   **Tech-Level Adaptation:** Instructions are simplified for non-technical users and expanded for advanced users.
*   **Deduplication:** Acknowledges steps the user has *already* taken so they aren't told to repeat actions.
*   **Strict JSON Enforcement:** The AI is strictly constrained to output a valid JSON structure, guaranteeing stability and preventing frontend crashes.

## 💡 How to Use the Application

Using the **Emergency Response Kit** is designed to be simple and stress-free during high-pressure situations:

1.  **Start the Assessment:** On the homepage, click **"Start My Response Plan →"**.
2.  **Incident Interview:** Answer a series of dynamic, simple questions about the incident (e.g., type of attack, affected platforms, and actions already taken).
3.  **Review the Action Plan:** Once the interview is complete, the AI generates a structured response plan categorized into:
    *   🔴 **Immediate Actions** (First Hour Containment)
    *   🟡 **Short-Term Actions** (First 24 Hours Mitigation)
    *   🟢 **Recovery Actions** (Long Term Prevention & Recovery)
4.  **Use StepChat for Help:** If you're unsure how to perform a specific step, click on it to open the **"StepChat"** assistant for micro-instructions tailored to your technical skill level.
5.  **Generate Legal/Procedural Documents:** After reviewing the plan, proceed to the **"Generate Documents"** section to automatically create templates (like Police Complaints or Breach Notifications) tailored to your specific incident. You can download these as PDFs or copy the text.
6.  **Restart:** If you need to generate a plan for a different incident, click "Restart" to clear the session.
