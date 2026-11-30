import type { Scheme } from "./types";

export const SCHEMES: Scheme[] = [
  {
    id: "pm-kisan",
    name: "PM-KISAN",
    fullName: "Pradhan Mantri Kisan Samman Nidhi",
    ministry: "Ministry of Agriculture & Farmers Welfare",
    category: "Agriculture",
    icon: "🌾",
    color: "emerald",
    summary:
      "Direct income support of ₹6,000/year to small & marginal farmer families in three equal installments.",
    benefit: "₹6,000/year (₹2,000 × 3 installments)",
    deadline: "Rolling — Apply anytime throughout the year",
    eligibility: { maxAge: 99, minAge: 18, maxIncome: 200000 },
    criteria: [
      "Small/marginal farmer",
      "Age 18+",
      "Annual income < ₹2 Lakh",
      "Own agricultural land",
      "Valid Aadhaar linked to bank",
    ],
    documents: [
      "Aadhaar Card",
      "Land Ownership Records (Khatauni)",
      "Bank Passbook / Account Details",
      "Passport-size Photo",
      "Mobile Number",
    ],
    steps: [
      {
        label: "Register on PM-KISAN Portal",
        desc: 'Visit pmkisan.gov.in → click "Farmers Corner" → "New Farmer Registration"',
      },
      {
        label: "Enter Aadhaar & State Details",
        desc: "Provide your 12-digit Aadhaar number, select state, and complete OTP verification",
      },
      {
        label: "Upload Land Documents",
        desc: "Upload Khatauni / Patta documents as proof of land ownership (PDF/JPG < 2MB)",
      },
      {
        label: "Link Bank Account",
        desc: "Enter your IFSC code and account number for Direct Benefit Transfer (DBT)",
      },
      {
        label: "e-KYC & Await Approval",
        desc: "Complete OTP-based e-KYC; await state government verification (7–21 working days)",
      },
    ],
    tags: ["Farmer", "DBT", "Income Support", "Agriculture"],
    link: "https://pmkisan.gov.in",
  },
  {
    id: "ayushman",
    name: "Ayushman Bharat",
    fullName: "Pradhan Mantri Jan Arogya Yojana (PM-JAY)",
    ministry: "Ministry of Health & Family Welfare",
    category: "Health",
    icon: "🏥",
    color: "rose",
    summary:
      "₹5 lakh/year health insurance for secondary & tertiary care hospitalization — fully cashless at empaneled hospitals.",
    benefit: "₹5,00,000/year per family (health cover)",
    deadline: "Rolling — Apply anytime",
    eligibility: { maxAge: 99, minAge: 0, maxIncome: 100000 },
    criteria: [
      "Identified under SECC/PMJAY list",
      "No existing government health cover",
      "All family members included",
      "No cap on family size or age",
    ],
    documents: [
      "Aadhaar Card",
      "Ration Card or SECC-listed ID",
      "Mobile Number for OTP",
      "Passport-size Photo",
    ],
    steps: [
      {
        label: "Check Eligibility Online",
        desc: "Visit mera.pmjay.gov.in → check using Ration Card number or Aadhaar",
      },
      {
        label: "Locate Empaneled Hospital",
        desc: "Use the PMJAY hospital locator app to find the nearest empaneled hospital",
      },
      {
        label: "Get Golden Card Issued",
        desc: "Visit hospital help desk with Aadhaar & Ration Card; your Golden Card is issued free",
      },
      {
        label: "Avail Cashless Treatment",
        desc: "Show Golden Card at any empaneled hospital; treatment up to ₹5L is fully cashless per year",
      },
    ],
    tags: ["Health", "Insurance", "BPL", "Cashless", "Hospitalization"],
    link: "https://pmjay.gov.in",
  },
  {
    id: "mudra",
    name: "PM Mudra Yojana",
    fullName: "Pradhan Mantri MUDRA Yojana (PMMY)",
    ministry: "Ministry of Finance",
    category: "Business",
    icon: "💼",
    color: "amber",
    summary:
      "Collateral-free business loans from ₹50,000 to ₹10 lakh for non-farm micro & small enterprises.",
    benefit: "Shishu (≤₹50K) · Kishore (≤₹5L) · Tarun (≤₹10L)",
    deadline: "Rolling — Apply at any bank/NBFC/MFI",
    eligibility: { maxAge: 65, minAge: 18, maxIncome: 1500000 },
    criteria: [
      "Age 18–65 years",
      "Non-farm micro/small business",
      "No existing NPA with any bank",
      "Viable business plan required",
    ],
    documents: [
      "Aadhaar Card",
      "PAN Card",
      "Business Plan / Proposal",
      "Bank Statements (last 6 months)",
      "Proof of Business (GST/trade license)",
      "Passport Photo",
    ],
    steps: [
      {
        label: "Choose Loan Category",
        desc: "Select Shishu, Kishore or Tarun based on your business funding requirement",
      },
      {
        label: "Approach Bank / NBFC",
        desc: "Visit any PSB, RRB, MFI or NBFC with your business plan and KYC documents",
      },
      {
        label: "Fill MUDRA Loan Application",
        desc: "Complete PMMY application form; submit with all supporting documents",
      },
      {
        label: "Bank Appraisal Process",
        desc: "Bank evaluates business viability and creditworthiness within 5–15 working days",
      },
      {
        label: "Loan Disbursement",
        desc: "On approval, funds disbursed to your account along with MUDRA Debit Card",
      },
    ],
    tags: ["Business", "Loan", "MSME", "Collateral-Free", "Entrepreneur"],
    link: "https://mudra.org.in",
  },
  {
    id: "nmms",
    name: "National Merit Scholarship",
    fullName: "National Means-cum-Merit Scholarship Scheme (NMMS)",
    ministry: "Ministry of Education",
    category: "Education",
    icon: "🎓",
    color: "violet",
    summary:
      "₹12,000/year scholarship for meritorious students from economically weaker sections continuing education in Class 9–12.",
    benefit: "₹12,000/year (₹1,000/month) for 4 years",
    deadline: "September 30 each academic year",
    eligibility: { maxAge: 18, minAge: 13, maxIncome: 350000 },
    criteria: [
      "Class 8 passed with minimum 55% marks",
      "Age between 13–18 years",
      "Family income < ₹3.5 Lakh/year",
      "Currently enrolled in Class 9–12 in government school",
    ],
    documents: [
      "Aadhaar Card",
      "Class 8 Marksheet (55%+)",
      "Family Income Certificate",
      "Bank Passbook (student name)",
      "School Bonafide Certificate",
      "Caste Certificate (if applicable)",
    ],
    steps: [
      {
        label: "Register on NSP Portal",
        desc: 'Visit scholarships.gov.in → "New Registration" → select NMMS scholarship',
      },
      {
        label: "Fill Application Form",
        desc: "Enter personal details, school information, family income, and bank account details",
      },
      {
        label: "Upload Required Documents",
        desc: "Upload all documents in prescribed format (JPG/PDF, file size < 500KB each)",
      },
      {
        label: "Institute Verification",
        desc: "Your school/college verifies your application online (must be done within 30 days)",
      },
      {
        label: "District Office Approval",
        desc: "District Education Officer gives final approval; scholarship credited to bank account",
      },
    ],
    tags: ["Education", "Scholarship", "Students", "EWS", "Class 9-12"],
    link: "https://scholarships.gov.in",
  },
  {
    id: "jan-dhan",
    name: "Jan Dhan Yojana",
    fullName: "Pradhan Mantri Jan Dhan Yojana (PMJDY)",
    ministry: "Ministry of Finance — Department of Financial Services",
    category: "Banking",
    icon: "🏦",
    color: "sky",
    summary:
      "Zero-balance savings bank account with RuPay debit card, ₹2 lakh accident insurance cover, and ₹10,000 overdraft facility.",
    benefit: "₹2L accident cover · ₹10K overdraft · RuPay Card",
    deadline: "Rolling — Open anytime at any bank",
    eligibility: { maxAge: 99, minAge: 10, maxIncome: 9999999 },
    criteria: [
      "Indian citizen 10 years or older",
      "No existing bank account (or upgrading existing)",
      "Valid ID proof (Aadhaar preferred)",
      "Any resident of India qualifies",
    ],
    documents: [
      "Aadhaar Card (or any valid ID proof)",
      "Passport-size Photo",
      "Mobile Number for OTP",
    ],
    steps: [
      {
        label: "Visit Nearest Bank Branch",
        desc: "Go to any bank branch or Business Correspondent (BC) agent near you",
      },
      {
        label: "Request PMJDY Form",
        desc: "Ask for Pradhan Mantri Jan Dhan Yojana account opening form; fill in personal details",
      },
      {
        label: "Submit KYC Documents",
        desc: "Provide Aadhaar (for full KYC) or any valid ID for small account; submit with photo",
      },
      {
        label: "Account Activated",
        desc: "Account opens instantly or within 1 working day; RuPay debit card issued in 10 days",
      },
    ],
    tags: ["Banking", "Financial Inclusion", "Zero Balance", "RuPay", "Insurance"],
    link: "https://pmjdy.gov.in",
  },
  {
    id: "beti-bachao",
    name: "Sukanya Samriddhi",
    fullName: "Beti Bachao Beti Padhao — Sukanya Samriddhi Yojana",
    ministry: "Ministry of Women & Child Development",
    category: "Women & Child",
    icon: "👧",
    color: "pink",
    summary:
      "Government-backed savings scheme for girl children offering 8.2% interest per annum, fully tax-free on maturity.",
    benefit: "Sukanya Samriddhi: 8.2% p.a. + fully tax-free maturity",
    deadline: "Account must be opened before the girl child turns 10",
    eligibility: { maxAge: 10, minAge: 0, maxIncome: 9999999 },
    criteria: [
      "Girl child below 10 years of age",
      "Indian resident / citizen",
      "Minimum deposit ₹250/year",
      "Maximum 2 accounts per family (1 per girl, up to 2 girls)",
    ],
    documents: [
      "Girl Child's Birth Certificate",
      "Parent's / Guardian's Aadhaar Card",
      "Parent's PAN Card",
      "Passport Photo of girl child",
      "Address Proof",
    ],
    steps: [
      {
        label: "Visit Post Office or Bank",
        desc: "Go to any post office or authorized bank (SBI, HDFC, ICICI, Axis, etc.)",
      },
      {
        label: "Fill SSA Opening Form",
        desc: "Request Sukanya Samriddhi Account (SSA) form and fill all parent + child details",
      },
      {
        label: "Submit Documents",
        desc: "Submit girl's birth certificate, parent KYC documents, and passport photos",
      },
      {
        label: "Make Initial Deposit",
        desc: "Deposit minimum ₹250 to activate the account; maximum ₹1.5 lakh/year allowed",
      },
      {
        label: "Receive Passbook",
        desc: "Get SSA passbook; keep depositing annually until girl turns 15; account matures at 21",
      },
    ],
    tags: ["Girl Child", "Savings", "Education", "Tax Benefit", "Long-term"],
    link: "https://www.indiapost.gov.in",
  },
  {
    id: "pmay",
    name: "PM Awas Yojana",
    fullName: "Pradhan Mantri Awas Yojana — Urban & Rural (PMAY)",
    ministry: "Ministry of Housing & Urban Affairs",
    category: "Housing",
    icon: "🏠",
    color: "orange",
    summary:
      "Interest subsidy and direct financial assistance for constructing or buying affordable homes for EWS, LIG, and MIG families.",
    benefit: "Subsidy ₹1.5L–₹2.67L · Credit-linked subsidy on home loans",
    deadline: "December 31 (current phase) — check state portal",
    eligibility: { maxAge: 99, minAge: 18, maxIncome: 1800000 },
    criteria: [
      "Must not own a pucca house anywhere in India",
      "Age 18+ (eldest adult female preferred as co-owner)",
      "Income: EWS (≤₹3L) / LIG (≤₹6L) / MIG-I (≤₹12L) / MIG-II (≤₹18L)",
      "First-time homebuyer (no prior PMAY benefit)",
    ],
    documents: [
      "Aadhaar Card (all adult members)",
      "Income Certificate",
      "Property documents or allotment letter",
      "Bank Account Statement (6 months)",
      "Self-declaration (no pucca house owned)",
    ],
    steps: [
      {
        label: "Identify Income Category",
        desc: "Determine your category: EWS / LIG / MIG-I / MIG-II based on annual family income",
      },
      {
        label: "Apply at CLSS-linked Bank",
        desc: "Visit a bank or Housing Finance Company (HFC) registered under Credit Linked Subsidy Scheme",
      },
      {
        label: "Submit PMAY Application",
        desc: "Fill PMAY form with all KYC and income documents; apply online at pmaymis.gov.in too",
      },
      {
        label: "Verification & Sanction",
        desc: "Central/State government verifies eligibility and sanctions subsidy (30–60 days)",
      },
      {
        label: "Subsidy Credited to Loan",
        desc: "Approved subsidy is credited directly to your home loan account, reducing EMI burden",
      },
    ],
    tags: ["Housing", "Subsidy", "EWS", "LIG", "First Home", "Affordable"],
    link: "https://pmaymis.gov.in",
  },
  {
    id: "startup-seed",
    name: "Startup India Seed Fund",
    fullName: "Startup India Seed Fund Scheme (SISFS)",
    ministry: "DPIIT — Ministry of Commerce & Industry",
    category: "Business",
    icon: "🚀",
    color: "indigo",
    summary:
      "Seed funding up to ₹20 lakh for concept validation and ₹50 lakh for prototype/go-to-market for DPIIT-recognized startups.",
    benefit: "₹20L (validation) + ₹50L (prototype/market launch)",
    deadline: "Rolling — Apply via SISFS portal to empaneled incubators",
    eligibility: { maxAge: 45, minAge: 21, maxIncome: 9999999 },
    criteria: [
      "DPIIT-recognized startup (incorporated ≤ 2 years ago)",
      "Indian-incorporated entity",
      "Working on innovative product/service",
      "Not received > ₹10L of government grants previously",
    ],
    documents: [
      "DPIIT Recognition Certificate",
      "Certificate of Incorporation",
      "Founder's Aadhaar & PAN",
      "Business Pitch Deck",
      "Bank Account (startup entity)",
      "Financial Projections",
    ],
    steps: [
      {
        label: "Get DPIIT Recognition",
        desc: "Register at startupindia.gov.in and obtain DPIIT startup recognition certificate first",
      },
      {
        label: "Identify Empaneled Incubator",
        desc: "Find SISFS-empaneled incubator on seedfund.startupindia.gov.in that matches your domain",
      },
      {
        label: "Submit Application to Incubator",
        desc: "Apply via incubator portal with business plan, pitch deck, and financial projections",
      },
      {
        label: "Incubator Evaluation",
        desc: "Present before incubator selection committee; evaluation takes 30–45 days",
      },
      {
        label: "Fund Disbursement in Tranches",
        desc: "On approval, funds released in milestone-linked tranches directly to startup account",
      },
    ],
    tags: ["Startup", "Seed Fund", "DPIIT", "Innovation", "Entrepreneur"],
    link: "https://seedfund.startupindia.gov.in",
  },
];

export const SAMPLE_QUERIES: string[] = [
  "I am a 32 year old farmer from Maharashtra with annual income of 1.5 lakh rupees. I completed class 10 education.",
  "I am a 24 year old woman from Delhi. I want to start a small business. My income is about 3 lakh per year and I am a graduate.",
  "My daughter is 7 years old. We live in Gujarat. I want to open an account and save for her education.",
  "I am 45 years old from Rajasthan. My family income is 80,000 per year. We need health insurance and housing support.",
  "I am a 19 year old student in class 11 from Tamil Nadu. Family income is 2.8 lakh per year.",
];

export const STATES: string[] = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
  "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
  "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Delhi", "Jammu & Kashmir",
];

export const COLOR_BADGE: Record<string, string> = {
  emerald: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800",
  rose:    "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-800",
  amber:   "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800",
  violet:  "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950 dark:text-violet-300 dark:border-violet-800",
  sky:     "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950 dark:text-sky-300 dark:border-sky-800",
  pink:    "bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-950 dark:text-pink-300 dark:border-pink-800",
  orange:  "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950 dark:text-orange-300 dark:border-orange-800",
  indigo:  "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950 dark:text-indigo-300 dark:border-indigo-800",
};

export const EDU_LABEL: Record<string, string | null> = {
  any:      null,
  student:  "Student",
  "10th":   "10th Pass",
  "12th":   "12th Pass",
  graduate: "Graduate",
  farmer:   "Farmer",
};
