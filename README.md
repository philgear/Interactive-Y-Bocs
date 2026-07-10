# 🩺 Yale-Brown Obsessive-Compulsive Scale (Y-BOCS) Clinical Companion

An interactive, clinical-grade digital adaptation of the gold-standard **Yale-Brown Obsessive-Compulsive Scale (Y-BOCS)**, designed for clinicians, therapists, and patients to evaluate, score, and track OCD symptom severity over time.

Built with **React 18**, **Vite**, **TypeScript**, **Tailwind CSS**, and **Express**, featuring a calming low-stimulus visual layout ("Calm Mode") and the interactive **Zamecznik Oscillating Matrix** for kinetic thought trajectory calibration.

---

## 🔬 Scientific & Clinical Grounding

The **Yale-Brown Obsessive-Compulsive Scale (Y-BOCS)** was originally developed by *Goodman et al. (1989)* and remains the primary diagnostic instrument used by clinicians to assess the severity and type of symptoms in patients with Obsessive-Compulsive Disorder (OCD). 

This Clinical Companion faithfully adapts the dual-stage evaluation workflow:
1. **Target Symptom Checklist:** A comprehensive review mapping past and current occurrences of obsessions (e.g., contamination, aggressive, symmetry, hoarding) and compulsions (e.g., cleaning, checking, repeating, counting).
2. **Symptom Severity Rating Scale:** A 10-item scale evaluating the five primary vectors of OCD distress on a `0–4` Likert scale:
   - **Time Occupied** (Duration of intrusions/acts)
   - **Interference** (Social, occupational, and occupational impairment)
   - **Distress** (Subjective anxiety and discomfort)
   - **Resistance** (Effort put into fighting thoughts/behaviors)
   - **Degree of Control** (Ability to arrest thoughts or stop behaviors)

### 🎙️ Inspiration & Context
This digital application was highly inspired by the neurobiological insights and therapeutic protocols detailed in the [Huberman Lab Podcast](https://hubermanlab.com/). In his masterclass episode on [OCD (Obsessive-Compulsive Disorder): Biology & Treatments](https://hubermanlab.com/science-supported-tools-for-treating-ocd-and-intrusive-thoughts/), Dr. Andrew Huberman explores:
* **The Neurobiology of OCD:** How the cortico-striatal-thalamic-cortical (CSTC) loops fire repetitively to produce obsessions and compulsions.
* **Grounding & Kinetic Regulation:** The use of visual and sensory grounding to aid patients in managing acute intrusion distress.
* **ERP & CBT Protocols:** How standard clinical scoring systems like the Y-BOCS are vital to calibrating Exposure and Response Prevention (ERP) regimens.

### 📊 Clinical Scoring Breakdown
The final score determines the severity classification:
* **0 – 7:** Subclinical
* **8 – 15:** Mild
* **16 – 23:** Moderate
* **24 – 31:** Severe
* **32 – 40:** Extreme

---

## 🌟 Key Features

* **Calm Mode (Low-Stimulus Theme):** Toggle between standard medical-slate and a soothing paper-white and soft-stone "Calm Mode" theme, designed specifically to reduce sensory overstimulation during clinical evaluations.
* **Interactive Zamecznik Canvas:** A live, vector-drawn *Kinetic Thought Trajectory Calibrator* using Canvas API. It renders oscillating loops and mind-flow lines dynamically, providing grounding visual feedback during distress evaluation.
* **Granular Multi-Stage Workflow:** Follows the actual clinical protocol—initiating with patient metadata, going through the target symptom checkboxes, selecting the *single most distressing* obsession/compulsion, scoring the 10 core rating items, and answering the clinical insight questionnaire.
* **Longitudinal Progress Timeline:** Locally persisted assessment history, allowing clinicians to chart subtotal scores (Obsessions vs. Compulsions) over time to track response to Exposure and Response Prevention (ERP) therapy or pharmacological interventions.
* **Print-Ready Clinical Report:** Generating a beautiful, structured diagnostic report with subtotal profiles, dimensional analysis, and clinical insight classifications that can be printed or saved for clinical record-keeping.

---

## 🛠️ Architecture & Tech Stack

```
/src
├── components
│   ├── AssessmentReport.tsx   # Print-ready medical report & longitudinal chart
│   ├── SeverityScale.tsx      # 10 core Likert questions with descriptions
│   ├── SymptomChecklist.tsx   # Grouped past/current symptom grid
│   └── ZamecznikCanvas.tsx    # Live vector Canvas grounding tool
├── App.tsx                    # Main container, layout & local state manager
├── data.ts                    # Hardcoded clinical symptom banks & scale definitions
├── index.css                  # Tailwind styles and global font variables
├── main.tsx                   # React root mount point
├── types.ts                   # Deeply typed TS interfaces for diagnostic models
/server.ts                     # Full-stack Express production proxy with CSP hardening
```

* **Frontend:** React 18, Vite, Lucide React (Icons), Canvas API, Tailwind CSS
* **Backend:** Express, Node.js (`server.ts` handles asset serving, security headers, and mock API routes)
* **Security & Compliance:** Custom Content Security Policy (CSP), HSTS, and X-Content-Type-Options headers integrated directly into the Express pipeline for secure clinical deployment.

---

## ⚙️ Setup & Installation

### Prerequisites
* **Node.js** (v18 or higher recommended)
* **npm** or **yarn**

### Quick Start
1. Clone the repository and navigate to the project root:
   ```bash
   git clone <repository-url>
   cd ybocs-clinical-companion
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server (runs Express + Vite concurrently on port `3000`):
   ```bash
   npm run dev
   ```

4. Build the application for production deployment:
   ```bash
   npm run build
   ```

5. Start the production bundle:
   ```bash
   npm run start
   ```

---

## 🧪 TypeScript Data Models (`types.ts`)

```typescript
export interface PatientInfo {
  name: string;
  dob: string;
  date: string;
}

export interface Assessment {
  id: string;
  patientInfo: PatientInfo;
  checklistAnswers: Record<number, SymptomResponse>;
  upsettingObsessionId: number | null;
  upsettingCompulsionId: number | null;
  severityAnswers: Record<number, number>; // Question ID (1-11) -> Score (0-4)
  obsessionSubtotal: number;
  compulsiveSubtotal: number;
  totalScore: number;
  severityCategory: string; // "Subclinical" | "Mild" | "Moderate" | "Severe" | "Extreme"
  dateCreated: string;
}
```

---

## 📖 Citation & References

* **Goodman, W. K., Price, L. H., Rasmussen, S. A., et al. (1989).** *The Yale-Brown Obsessive Compulsive Scale. I. Development, use, and reliability.* Archives of General Psychiatry, 46(11), 1006-1011. [PubMed ID: 2684084](https://pubmed.ncbi.nlm.nih.gov/2684084/)
* **Goodman, W. K., Price, L. H., Rasmussen, S. A., et al. (1989).** *The Yale-Brown Obsessive Compulsive Scale. II. Validity.* Archives of General Psychiatry, 46(11), 1012-1016. [PubMed ID: 2510616](https://pubmed.ncbi.nlm.nih.gov/2510616/)
