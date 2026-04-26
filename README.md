# ATS Resume Pro

ATS Resume Pro is a premium, 100% client-side ATS (Applicant Tracking System) Resume Checker and Interview Preparation tool. It allows users to score their resumes against job descriptions and generate tailored interview preparation materials—all entirely within the browser using their own AI provider API keys (BYOK).

![App Preview](https://via.placeholder.com/1200x630.png?text=ATS+Resume+Pro)

## 🚀 Features

### 🎯 ATS Score vs Job Description
- **Comprehensive Scoring:** Upload your resume (PDF, DOCX, or TXT) and paste a job description.
- **Dimensional Analysis:** Get detailed scores for Keyword Match, Skills Alignment, Experience Fit, Education, and ATS Formatting.
- **Actionable Insights:** View matched keywords, missing keywords, strengths, and specific recommendations to improve your resume.
- **Exportable Reports:** Download your ATS score report as a text file.

### 🎤 Quick Interview Preparation
- **Targeted Questions:** Generate 10 highly relevant interview questions based on your specific resume and the job description.
- **STAR Method Guidance:** Each question includes detailed answer hints using the STAR (Situation, Task, Action, Result) format where applicable.
- **Study Guide:** Identifies key topics to study, preparation tips, and potential red flags or resume gaps the interviewer might ask about.
- **Exportable Guides:** Download your interview preparation guide as a text file.

### 🔑 Bring Your Own Key (BYOK) Secure
- **100% Private:** All parsing and AI processing happens directly in your browser. Your resume data and API keys are never sent to our servers.
- **Multiple Providers Supported:**
  - **Groq** (Recommended - Fast & Free tier available)
  - **OpenAI**
  - **Google Gemini**
  - **OpenRouter**
- **Live Key Validation:** The built-in API settings modal allows you to securely enter and test your API keys with a lightweight ping to ensure they are working before you start analyzing. Keys are stored locally in your browser's `localStorage`.

## 🛠️ Tech Stack

- **Framework:** React 18 + Vite
- **Styling:** Tailwind CSS v3
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **Document Parsing:**
  - `pdfjs-dist` (PDF text extraction)
  - `mammoth` (DOCX text extraction)

## 📦 Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn

### Installation

1.  **Clone the repository** (if applicable) or navigate to the project directory:
    ```bash
    cd ats-resume-pro
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Start the development server:**
    ```bash
    npm run dev
    ```

4.  **Open your browser:**
    Navigate to `http://localhost:5173/` (or the port specified in your terminal).

## ⚙️ How to Use

1.  **Configure API Key:** Click the "Add API Key" button in the top right corner. Select your preferred provider (e.g., Groq), paste your API key, click "Test Key" to verify it, and then click "Save Settings".
2.  **Upload Resume:** Drag and drop your resume file (PDF or DOCX) into the "Your Resume" drop zone.
3.  **Paste Job Description:** Copy and paste the full job description into the text area.
4.  **Analyze:** Click "Check ATS Score" to view your match report, or click "Interview Prep" to generate your study guide.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---
*Built with ❤️ for job seekers.*
