import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { UserProfile, CompanyProfile, Job, Application, WalletTransaction, Message, AttendanceRecord, VerificationRequest, Complaint } from "./src/types";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Gemini Client with safety checks and custom User-Agent
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  try {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini Client successfully initialized");
  } catch (error) {
    console.error("Failed to initialize Gemini Client:", error);
  }
} else {
  console.warn("GEMINI_API_KEY is not defined. AI features will fallback to smart mock simulation.");
}

// ==========================================
// IN-MEMORY DATA STORE (PRE-POPULATED DATA)
// ==========================================

// Preloaded seeker profile
let seekerProfile: UserProfile = {
  fullName: "Rohan Sharma",
  photoUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop",
  dob: "2001-08-15",
  gender: "Male",
  address: "Sector 62, Noida, Uttar Pradesh, India",
  latitude: 28.6273,
  longitude: 77.3725,
  phone: "+91 98765 43210",
  email: "seeker@quickwork.com",
  govIdVerified: true,
  education: "Bachelor of Technology in Computer Science (Graduating 2026)",
  skills: ["React.js", "JavaScript", "HTML/CSS", "Python", "SQL", "Technical Writing"],
  experienceYears: 1,
  experienceDetails: "Completed a 6-month internship at WebCraft as a Frontend Intern. Managed freelance web design projects for local small businesses.",
  languages: ["English", "Hindi"],
  certifications: ["React Developer Certificate (Coursera)", "Google IT Support Professional"],
  availability: "immediate",
  preferredSalary: 45000,
  preferredWorkType: "Full-Time",
  transportation: true,
  emergencyContactName: "Vijay Sharma (Father)",
  emergencyContactPhone: "+91 99887 76655",
  bankDetails: {
    upiId: "rohan@upi",
    accountNumber: "918273645511",
    ifsc: "BARB0NOIDAX"
  },
  portfolioUrl: "https://rohansharma.dev",
  completedJobsCount: 14,
  reliabilityScore: 98,
  rating: 4.8
};

// Preloaded employer company profile
let companyProfile: CompanyProfile = {
  companyName: "TechFlow Solutions",
  companyLogo: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=120&h=120&fit=crop",
  category: "IT & Software Development",
  address: "Cyber City, Phase 3, Gurugram, Haryana",
  contactPerson: "Aditi Roy (HR Director)",
  phone: "+91 88776 65544",
  email: "employer@quickwork.com",
  isVerified: true,
  rating: 4.7
};

// Seed jobs
let jobs: Job[] = [
  {
    id: "job_1",
    employerId: "employer@quickwork.com",
    companyName: "TechFlow Solutions",
    companyLogo: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=120&h=120&fit=crop",
    title: "Junior React Developer",
    category: "Professional Jobs",
    workType: "Full-Time",
    description: "Looking for an energetic Junior React Developer to help us build state-of-the-art dashboards. You will collaborate with designers and senior engineers to implement pixel-perfect screens in Noida/Gurgaon office.",
    requirements: ["React.js", "JavaScript", "Tailwind CSS", "HTML/CSS", "Good communication skills"],
    location: "Cyber City, Gurugram, India",
    latitude: 28.4952,
    longitude: 77.0894,
    salary: 45000,
    salaryPeriod: "Month",
    workingHours: "9:00 AM - 6:00 PM",
    postedDate: "2026-06-25",
    status: "active"
  },
  {
    id: "job_2",
    employerId: "catering_ops@quickwork.com",
    companyName: "Grand Royal Gardens & Catering",
    companyLogo: "https://images.unsplash.com/photo-1555244162-803834f70033?w=120&h=120&fit=crop",
    title: "Wedding Catering Assistant",
    category: "Daily Wage Jobs",
    workType: "One-Day",
    description: "Urgent need for 5 wedding catering assistants for a luxury marriage function. Duties include serving guests, keeping refreshment booths tidy, and basic guest hospitality. Buffet style catering experience preferred.",
    requirements: ["English or Hindi speaking", "Punctual", "Clean professional appearance", "Ability to stand for 6+ hours"],
    location: "Sector 15, Noida, Uttar Pradesh, India",
    latitude: 28.5833,
    longitude: 77.3167,
    salary: 1500,
    salaryPeriod: "Day",
    workingHours: "3:00 PM - 11:00 PM (Dinner Shift)",
    postedDate: "2026-06-29",
    status: "active"
  },
  {
    id: "job_3",
    employerId: "logistics@quickwork.com",
    companyName: "QuickExpress Logistics",
    companyLogo: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=120&h=120&fit=crop",
    title: "E-Commerce Delivery Partner",
    category: "Daily Wage Jobs",
    workType: "Part-Time",
    description: "Deliver packages within Noida/Greater Noida area. Flexible shifts available. Earn fixed pay per hour plus delivery incentives. Ideal for students or part-time job seekers.",
    requirements: ["Own two-wheeler", "Valid Driving License", "Android smartphone", "Knowledge of local routes"],
    location: "Sector 62, Noida, India",
    latitude: 28.6273,
    longitude: 77.3725,
    salary: 12000,
    salaryPeriod: "Month",
    workingHours: "4 Hours daily (Flexible shifts)",
    postedDate: "2026-06-28",
    status: "active"
  },
  {
    id: "job_4",
    employerId: "creative_studios@quickwork.com",
    companyName: "Bold Brandings Studio",
    companyLogo: "https://images.unsplash.com/photo-1542744094-3a31f103e35f?w=120&h=120&fit=crop",
    title: "Video Editor & Motion Designer",
    category: "Freelance Jobs",
    workType: "Freelance",
    description: "Require an experienced video editor to work on 5 short marketing promos (30-60 seconds) for a fitness client. Dynamic cuts, captions, sound design, and color grading required.",
    requirements: ["Adobe Premiere Pro or DaVinci Resolve", "Portfolio of social media videos", "Knowledge of typography and transitions", "Prompt revisions response"],
    location: "Remote (Work from Home)",
    latitude: 28.6273,
    longitude: 77.3725,
    salary: 8000,
    salaryPeriod: "Project",
    workingHours: "Flexible hours",
    postedDate: "2026-06-29",
    status: "active"
  },
  {
    id: "job_5",
    employerId: "ai_labs@quickwork.com",
    companyName: "NeuraCore AI Solutions",
    companyLogo: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=120&h=120&fit=crop",
    title: "AI Prompt Engineer (LLM Tuning)",
    category: "Freelance Jobs",
    workType: "Freelance",
    description: "Design, test, and refine complex system prompts for LLM applications. You will draft testing matrices, test for prompt injection, and optimize tokens for cost savings.",
    requirements: ["Python", "Experience with GPT/Gemini API testing", "Strong command over English phrasing", "SQL basic knowledge"],
    location: "Remote",
    latitude: 28.6273,
    longitude: 77.3725,
    salary: 25000,
    salaryPeriod: "Project",
    workingHours: "Self-paced",
    postedDate: "2026-06-27",
    status: "active"
  },
  {
    id: "job_6",
    employerId: "healthcare_noida@quickwork.com",
    companyName: "City Care Hospital",
    companyLogo: "https://images.unsplash.com/photo-1586773860418-d37222d8fce2?w=120&h=120&fit=crop",
    title: "ICU Staff Nurse",
    category: "Professional Jobs",
    workType: "Full-Time",
    description: "City Care Hospital Noida requires a certified ICU staff nurse for managing critical patient care. Competitive pay, rotating shifts, medical benefits provided.",
    requirements: ["B.Sc Nursing or GNM", "Valid State Nursing Council Registration", "1+ year ICU experience", "Compassionate care nature"],
    location: "Sector 30, Noida, India",
    latitude: 28.5802,
    longitude: 77.3325,
    salary: 35000,
    salaryPeriod: "Month",
    workingHours: "Rotational Shifts (8 Hour Duties)",
    postedDate: "2026-06-24",
    status: "active"
  }
];

// Seed applications
let applications: Application[] = [
  {
    id: "app_1",
    jobId: "job_1",
    jobTitle: "Junior React Developer",
    companyName: "TechFlow Solutions",
    seekerEmail: "seeker@quickwork.com",
    seekerName: "Rohan Sharma",
    seekerSkills: ["React.js", "JavaScript", "HTML/CSS", "Python", "SQL", "Technical Writing"],
    seekerExperience: 1,
    status: "applied",
    matchScore: 95,
    matchReasoning: ["React.js core skill matches requirement", "HTML/CSS and JavaScript match perfectly", "Location Noida is close to Gurgaon Cyber City", "Preferred salary aligns with employer offering"],
    appliedDate: "2026-06-29"
  },
  {
    id: "app_2",
    jobId: "job_2",
    jobTitle: "Wedding Catering Assistant",
    companyName: "Grand Royal Gardens & Catering",
    seekerEmail: "seeker@quickwork.com",
    seekerName: "Rohan Sharma",
    seekerSkills: ["React.js", "JavaScript", "HTML/CSS", "Python", "SQL", "Technical Writing"],
    seekerExperience: 1,
    status: "interview_scheduled",
    matchScore: 65,
    matchReasoning: ["Punctual and bilingual (Hindi/English)", "Lacks direct catering experience", "Extremely nearby location", "Strong reliability score (98%) makes him a trustworthy choice"],
    appliedDate: "2026-06-30",
    interviewDate: "2026-07-01T15:30:00.000Z"
  }
];

// Seed transactions
let transactions: WalletTransaction[] = [
  {
    id: "tx_1",
    type: "deposit",
    amount: 1500,
    date: "2026-06-20",
    status: "completed",
    description: "Completed Daily Wage: Catering Assistant shift"
  },
  {
    id: "tx_2",
    type: "deposit",
    amount: 4500,
    date: "2026-06-23",
    status: "completed",
    description: "Paid out: Web Design Project for local bakery"
  },
  {
    id: "tx_3",
    type: "withdrawal",
    amount: 2000,
    date: "2026-06-25",
    status: "completed",
    description: "Withdrawn via UPI (rohan@upi)"
  },
  {
    id: "tx_4",
    type: "deposit",
    amount: 3000,
    date: "2026-06-28",
    status: "completed",
    description: "Completed: Technical Copywriting gig"
  }
];

// Seed chat messages
let messages: Message[] = [
  {
    id: "msg_1",
    senderEmail: "employer@quickwork.com",
    recipientEmail: "seeker@quickwork.com",
    text: "Hi Rohan, we reviewed your React profile. Can you join a quick video screening tomorrow?",
    timestamp: "2026-06-29T11:00:00.000Z"
  },
  {
    id: "msg_2",
    senderEmail: "seeker@quickwork.com",
    recipientEmail: "employer@quickwork.com",
    text: "Hello Aditi, yes absolutely! I'm available anytime in the afternoon. Thank you for reaching out.",
    timestamp: "2026-06-29T11:15:00.000Z"
  },
  {
    id: "msg_3",
    senderEmail: "employer@quickwork.com",
    recipientEmail: "seeker@quickwork.com",
    text: "Perfect! I've scheduled a video interview on the platform for 3:30 PM tomorrow.",
    timestamp: "2026-06-29T12:00:00.000Z"
  }
];

// Seed attendance records
let attendanceRecords: AttendanceRecord[] = [
  {
    id: "att_1",
    date: "2026-06-20",
    jobId: "job_2",
    jobTitle: "Wedding Catering Assistant",
    checkIn: "14:55",
    checkOut: "23:05",
    status: "present",
    gpsCheckInCoords: "28.5833° N, 77.3167° E"
  },
  {
    id: "att_2",
    date: "2026-06-28",
    jobId: "job_3",
    jobTitle: "E-Commerce Delivery Partner",
    checkIn: "08:58",
    checkOut: "13:02",
    status: "present",
    gpsCheckInCoords: "28.6273° N, 77.3725° E"
  }
];

// Seed Admin verifications
let verifications: VerificationRequest[] = [
  {
    id: "ver_1",
    entityId: "seeker@quickwork.com",
    name: "Rohan Sharma",
    type: "seeker",
    documentType: "Aadhaar / National ID",
    documentNumber: "XXXX-XXXX-8923",
    status: "approved",
    submittedAt: "2026-06-15"
  },
  {
    id: "ver_2",
    entityId: "employer@quickwork.com",
    name: "TechFlow Solutions",
    type: "employer",
    documentType: "Corporate Registration Cert",
    documentNumber: "CIN-U72200HR2015PTC0562",
    status: "approved",
    submittedAt: "2026-06-18"
  },
  {
    id: "ver_3",
    entityId: "delivery_gig@quickwork.com",
    name: "Swift Logistics Ltd",
    type: "employer",
    documentType: "Business PAN / Tax ID",
    documentNumber: "AAECS2234D",
    status: "pending",
    submittedAt: "2026-06-29"
  }
];

// Seed Admin complaints
let complaints: Complaint[] = [
  {
    id: "comp_1",
    submittedBy: "seeker@quickwork.com",
    targetUser: "ScamJobs India Inc",
    jobTitle: "Data Entry Typist (WFH)",
    issue: "Employer asked for deposit fee of Rs. 1000 before sending writing materials. Potential advanced fee fraud.",
    status: "resolved",
    submittedAt: "2026-06-24"
  },
  {
    id: "comp_2",
    submittedBy: "catering_ops@quickwork.com",
    targetUser: "Aman Gupta",
    jobTitle: "Catering Assistant",
    issue: "Did not show up to shift, no prior communication. Major reliability breach.",
    status: "pending",
    submittedAt: "2026-06-29"
  }
];

// ==========================================
// STANDARD CRUD API ENDPOINTS
// ==========================================

// Seeker Profile APIs
app.get("/api/seeker-profile", (req, res) => {
  res.json(seekerProfile);
});

app.post("/api/seeker-profile", (req, res) => {
  seekerProfile = { ...seekerProfile, ...req.body };
  res.json({ message: "Profile updated successfully!", profile: seekerProfile });
});

// Company Profile APIs
app.get("/api/company-profile", (req, res) => {
  res.json(companyProfile);
});

app.post("/api/company-profile", (req, res) => {
  companyProfile = { ...companyProfile, ...req.body };
  res.json({ message: "Employer profile updated successfully!", profile: companyProfile });
});

// Jobs APIs
app.get("/api/jobs", (req, res) => {
  const { category, search, workType, maxDistance } = req.query;
  let filteredJobs = [...jobs];

  if (category && category !== "All") {
    filteredJobs = filteredJobs.filter(job => job.category === category);
  }

  if (workType && workType !== "All") {
    filteredJobs = filteredJobs.filter(job => job.workType === workType);
  }

  if (search) {
    const s = String(search).toLowerCase();
    filteredJobs = filteredJobs.filter(job => 
      job.title.toLowerCase().includes(s) || 
      job.companyName.toLowerCase().includes(s) || 
      job.description.toLowerCase().includes(s)
    );
  }

  // Basic mock distance filtering (Noida standard point)
  if (maxDistance) {
    const distLimit = Number(maxDistance);
    filteredJobs = filteredJobs.filter(job => {
      // Noida seeker coordinates (28.6273, 77.3725)
      const dy = job.latitude - 28.6273;
      const dx = job.longitude - 77.3725;
      const degDistance = Math.sqrt(dx*dx + dy*dy);
      const kmDistance = degDistance * 111; // 1 degree ≈ 111km
      return kmDistance <= distLimit;
    });
  }

  res.json(filteredJobs);
});

app.post("/api/jobs", (req, res) => {
  const newJob: Job = {
    id: `job_${Date.now()}`,
    employerId: "employer@quickwork.com",
    companyName: companyProfile.companyName,
    companyLogo: companyProfile.companyLogo,
    postedDate: new Date().toISOString().split('T')[0],
    status: "active",
    latitude: 28.6273 + (Math.random() - 0.5) * 0.1,
    longitude: 77.3725 + (Math.random() - 0.5) * 0.1,
    ...req.body
  };
  jobs.unshift(newJob);
  res.json({ message: "Job posted successfully!", job: newJob });
});

app.put("/api/jobs/:id", (req, res) => {
  const { id } = req.params;
  const index = jobs.findIndex(j => j.id === id);
  if (index !== -1) {
    jobs[index] = { ...jobs[index], ...req.body };
    res.json({ message: "Job updated successfully!", job: jobs[index] });
  } else {
    res.status(404).json({ error: "Job not found" });
  }
});

app.delete("/api/jobs/:id", (req, res) => {
  const { id } = req.params;
  jobs = jobs.filter(j => j.id !== id);
  res.json({ message: "Job deleted successfully!" });
});

// Applications APIs
app.get("/api/applications", (req, res) => {
  res.json(applications);
});

app.post("/api/applications", (req, res) => {
  const { jobId, jobTitle, companyName } = req.body;
  const exists = applications.find(a => a.jobId === jobId && a.seekerEmail === seekerProfile.email);
  if (exists) {
    return res.status(400).json({ error: "You have already applied to this job." });
  }

  // Pre-calculate matching based on seeker skills
  const job = jobs.find(j => j.id === jobId);
  const matchingSkills = job ? job.requirements.filter(r => seekerProfile.skills.some(s => s.toLowerCase().includes(r.toLowerCase()))) : [];
  const percent = job ? Math.min(100, Math.round((matchingSkills.length / job.requirements.length) * 100)) : 75;
  const reasons = [
    `${matchingSkills.length} matches out of ${job?.requirements.length || 3} required skills`,
    `Location fits seeker preference`,
    `Preferred workspace aligns perfectly`
  ];

  const newApp: Application = {
    id: `app_${Date.now()}`,
    jobId,
    jobTitle,
    companyName,
    seekerEmail: seekerProfile.email,
    seekerName: seekerProfile.fullName,
    seekerSkills: seekerProfile.skills,
    seekerExperience: seekerProfile.experienceYears,
    status: "applied",
    matchScore: percent,
    matchReasoning: reasons,
    appliedDate: new Date().toISOString().split('T')[0]
  };

  applications.unshift(newApp);
  res.json({ message: "Application submitted successfully!", application: newApp });
});

app.put("/api/applications/:id", (req, res) => {
  const { id } = req.params;
  const { status, interviewDate } = req.body;
  const index = applications.findIndex(a => a.id === id);
  if (index !== -1) {
    applications[index].status = status;
    if (interviewDate) {
      applications[index].interviewDate = interviewDate;
    }
    res.json({ message: "Application updated successfully!", application: applications[index] });
  } else {
    res.status(404).json({ error: "Application not found" });
  }
});

// Digital Wallet APIs
app.get("/api/wallet", (req, res) => {
  const deposits = transactions.filter(t => t.type === "deposit" && t.status === "completed").reduce((sum, t) => sum + t.amount, 0);
  const withdrawals = transactions.filter(t => t.type === "withdrawal" && t.status === "completed").reduce((sum, t) => sum + t.amount, 0);
  const balance = deposits - withdrawals;

  res.json({
    balance,
    transactions
  });
});

app.post("/api/wallet/withdraw", (req, res) => {
  const { amount } = req.body;
  const deposits = transactions.filter(t => t.type === "deposit" && t.status === "completed").reduce((sum, t) => sum + t.amount, 0);
  const withdrawals = transactions.filter(t => t.type === "withdrawal" && t.status === "completed").reduce((sum, t) => sum + t.amount, 0);
  const balance = deposits - withdrawals;

  if (amount > balance) {
    return res.status(400).json({ error: "Insufficient wallet balance." });
  }

  const tx: WalletTransaction = {
    id: `tx_${Date.now()}`,
    type: "withdrawal",
    amount,
    date: new Date().toISOString().split('T')[0],
    status: "completed",
    description: `Withdrawn via UPI to ${seekerProfile.bankDetails.upiId}`
  };

  transactions.unshift(tx);
  res.json({ message: "Withdrawal processed instantly!", transaction: tx });
});

app.post("/api/wallet/deposit", (req, res) => {
  const { amount, description } = req.body;
  const tx: WalletTransaction = {
    id: `tx_${Date.now()}`,
    type: "deposit",
    amount,
    date: new Date().toISOString().split('T')[0],
    status: "completed",
    description: description || "Instant Gig Payout"
  };
  transactions.unshift(tx);
  res.json({ message: "Payout received!", transaction: tx });
});

// Attendance APIs
app.get("/api/attendance", (req, res) => {
  res.json(attendanceRecords);
});

app.post("/api/attendance/check-in", (req, res) => {
  const { jobId, jobTitle, coords } = req.body;
  const todayStr = new Date().toISOString().split('T')[0];
  const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const record: AttendanceRecord = {
    id: `att_${Date.now()}`,
    date: todayStr,
    jobId,
    jobTitle,
    checkIn: nowTime,
    status: "checked_in",
    gpsCheckInCoords: coords || "28.6273° N, 77.3725° E"
  };

  attendanceRecords.unshift(record);
  res.json({ message: "Checked-in successfully with GPS verified!", record });
});

app.post("/api/attendance/check-out", (req, res) => {
  const { recordId } = req.body;
  const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const index = attendanceRecords.findIndex(r => r.id === recordId);
  if (index !== -1) {
    attendanceRecords[index].checkOut = nowTime;
    attendanceRecords[index].status = "present";
    res.json({ message: "Checked-out successfully!", record: attendanceRecords[index] });
  } else {
    res.status(404).json({ error: "Attendance record not found" });
  }
});

// Chat Messages APIs
app.get("/api/messages", (req, res) => {
  res.json(messages);
});

app.post("/api/messages", (req, res) => {
  const { text, recipientEmail } = req.body;
  const newMsg: Message = {
    id: `msg_${Date.now()}`,
    senderEmail: "seeker@quickwork.com", // default sender is active user
    recipientEmail: recipientEmail || "employer@quickwork.com",
    text,
    timestamp: new Date().toISOString()
  };
  messages.push(newMsg);
  res.json(newMsg);
});

// Admin verifications
app.get("/api/admin/verifications", (req, res) => {
  res.json(verifications);
});

app.post("/api/admin/verifications/:id/approve", (req, res) => {
  const { id } = req.params;
  const index = verifications.findIndex(v => v.id === id);
  if (index !== -1) {
    verifications[index].status = "approved";
    // Also activate verification on seekers or company profile
    if (verifications[index].entityId === seekerProfile.email) {
      seekerProfile.govIdVerified = true;
    } else if (verifications[index].entityId === companyProfile.email) {
      companyProfile.isVerified = true;
    }
    res.json({ message: "Identity approved!", verification: verifications[index] });
  } else {
    res.status(404).json({ error: "Verification request not found" });
  }
});

app.post("/api/admin/verifications/:id/reject", (req, res) => {
  const { id } = req.params;
  const index = verifications.findIndex(v => v.id === id);
  if (index !== -1) {
    verifications[index].status = "rejected";
    res.json({ message: "Identity rejected!", verification: verifications[index] });
  } else {
    res.status(404).json({ error: "Verification request not found" });
  }
});

// Admin Complaints
app.get("/api/admin/complaints", (req, res) => {
  res.json(complaints);
});

app.post("/api/admin/complaints/:id/resolve", (req, res) => {
  const { id } = req.params;
  const index = complaints.findIndex(c => c.id === id);
  if (index !== -1) {
    complaints[index].status = "resolved";
    res.json({ message: "Complaint marked as resolved!", complaint: complaints[index] });
  } else {
    res.status(404).json({ error: "Complaint not found" });
  }
});

// Emergency SOS Trigger
app.post("/api/sos", (req, res) => {
  const { locationName, coords } = req.body;
  res.json({
    success: true,
    message: `🚨 EMERGENCY SOS ACTIVATED! Authorities and emergency contact ${seekerProfile.emergencyContactName} (${seekerProfile.emergencyContactPhone}) have been notified with live tracking link at: Noida Sector 62.`,
    notifiedContact: seekerProfile.emergencyContactName,
    coords: coords || "28.6273, 77.3725"
  });
});


// ==========================================
// ADVANCED SERVER-SIDE GEMINI AI ENDPOINTS
// ==========================================

// AI 1. Resume & biodata generator
app.get("/api/ai/resume", async (req, res) => {
  if (!ai) {
    return res.json({
      markdown: `# ${seekerProfile.fullName}
*QuickWork Skill Badge: Verified Top Worker*

**Email:** ${seekerProfile.email} | **Phone:** ${seekerProfile.phone}
**Location:** ${seekerProfile.address}

## Professional Summary
Dedicated and highly-rated gig worker and technology practitioner with a proven record of **${seekerProfile.completedJobsCount} successfully completed jobs** on QuickWork. Boasts a **Reliability Rating of ${seekerProfile.reliabilityScore}%**.

## Education
- **${seekerProfile.education}**

## Technical & Professional Skills
${seekerProfile.skills.map(s => `- ${s}`).join("\n")}

## Work History
- **QuickWork Professional Gig Worker** (2025 - Present)
  - Successfully executed ${seekerProfile.completedJobsCount} gigs across React development, delivery assistance, and content copywriting with a perfect **${seekerProfile.rating} / 5.0 Rating**.
- **Internship Experience**
  - ${seekerProfile.experienceDetails}

## Languages
- ${seekerProfile.languages.join(", ")}

## Certifications
${seekerProfile.certifications.map(c => `- ${c}`).join("\n")}`,
      isSimulated: true
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Create an elegant, highly professional resume in clean Markdown format using this user profile information:
      Name: ${seekerProfile.fullName}
      Email: ${seekerProfile.email}
      Phone: ${seekerProfile.phone}
      Location: ${seekerProfile.address}
      Education: ${seekerProfile.education}
      Skills: ${seekerProfile.skills.join(", ")}
      Experience: ${seekerProfile.experienceYears} years. Details: ${seekerProfile.experienceDetails}
      Completed Jobs Count: ${seekerProfile.completedJobsCount}
      Overall Rating: ${seekerProfile.rating}/5
      Reliability Score: ${seekerProfile.reliabilityScore}%
      Certifications: ${seekerProfile.certifications.join(", ")}
      Languages: ${seekerProfile.languages.join(", ")}

      Make sure to present the QuickWork platform achievements (Completed jobs, Reliability score, Rating) as a special "QuickWork Smart Stats Badge" at the very top. Design it elegantly. Do not write introductory text, just output the raw Markdown content.`,
    });

    res.json({
      markdown: response.text || "Failed to generate resume.",
      isSimulated: false
    });
  } catch (error) {
    console.error("Gemini resume generator error:", error);
    res.status(500).json({ error: "AI generation failed. Please try again." });
  }
});

// AI 2. Skill Gap Analysis & Online Course Recommendations
app.post("/api/ai/skill-gap", async (req, res) => {
  const { jobId } = req.body;
  const job = jobs.find(j => j.id === jobId);

  if (!job) {
    return res.status(404).json({ error: "Job not found" });
  }

  const mockResponse = {
    missingSkills: job.requirements.filter(r => !seekerProfile.skills.some(s => s.toLowerCase().includes(r.toLowerCase()))),
    matchPercentage: 75,
    recommendedCourses: [
      {
        title: `Advanced ${job.requirements[0] || 'Skill'} Masterclass`,
        provider: "Coursera (Google/Meta Partner)",
        duration: "4 weeks (Self-paced)",
        link: "https://www.coursera.org"
      },
      {
        title: `${job.requirements[1] || 'Essential'} Bootcamp`,
        provider: "Udemy Certified",
        duration: "12 hours video course",
        link: "https://www.udemy.com"
      }
    ],
    careerRoadmap: [
      "1. Master the missing syntax and tools with hands-on practice sheets.",
      "2. Build 3 custom portfolio products highlighting these features.",
      "3. Take the QuickWork assessment badge test to highlight this on your profile.",
      "4. Apply for part-time gigs using this technology to build real industrial feedback."
    ],
    isSimulated: true
  };

  if (!ai) {
    return res.json(mockResponse);
  }

  try {
    const prompt = `Analyze the skill gap between the following seeker profile and the target job description:
    
    Target Job: ${job.title} at ${job.companyName}
    Required Skills / Requirements: ${job.requirements.join(", ")}
    Job Description: ${job.description}
    
    Seeker Profile Name: ${seekerProfile.fullName}
    Seeker Skills: ${seekerProfile.skills.join(", ")}
    Seeker Education & Experience: ${seekerProfile.education}, ${seekerProfile.experienceYears} years.
    
    Identify:
    1. Which required skills the seeker lacks.
    2. Recommend exactly 2-3 real online courses or certifications to bridge the gap.
    3. Generate a quick, actionable 3-4 step career roadmap to successfully land this or similar roles.
    
    Return the response strictly in JSON format matching this schema:
    {
      "missingSkills": ["string"],
      "matchPercentage": number,
      "recommendedCourses": [{"title": "string", "provider": "string", "duration": "string", "link": "string"}],
      "careerRoadmap": ["string"]
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            missingSkills: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            matchPercentage: { type: Type.INTEGER },
            recommendedCourses: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  provider: { type: Type.STRING },
                  duration: { type: Type.STRING },
                  link: { type: Type.STRING }
                },
                required: ["title", "provider", "duration", "link"]
              }
            },
            careerRoadmap: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["missingSkills", "matchPercentage", "recommendedCourses", "careerRoadmap"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    res.json({ ...data, isSimulated: false });
  } catch (error) {
    console.error("Gemini skill gap error:", error);
    res.json({ ...mockResponse, isSimulated: true });
  }
});

// AI 3. Career Guidance Coach
app.post("/api/ai/career-guidance", async (req, res) => {
  const { userMessage } = req.body;

  const defaultCoachResponse = {
    answer: `Hello ${seekerProfile.fullName}! Based on your strong skillset in React.js and Python, you have some incredible career avenues. Here is my strategic advice:
    
1. **Trending High-Demand Areas**: The intersection of AI Prompting and Frontend Development is exploding. Companies need developers who can build elegant UI interfaces for LLMs.
2. **Skill Upgrade**: Focus on adding state-managers like Redux or Next.js to your arsenal. This will raise your average entry-level salary significantly.
3. **Gig to Permanent Transition**: Use 1-day or short-term contract gigs to build commercial client confidence, and request recommendations that we display directly on your Skill Card.
4. **Immediate Recommendation**: Enroll in standard Cloud API integration courses.

How else can I help you navigate your employment journey today?`,
    suggestedJobs: ["AI Prompt Engineer", "Full-Stack React Developer", "Technical Copywriter"],
    isSimulated: true
  };

  if (!ai) {
    return res.json(defaultCoachResponse);
  }

  try {
    const prompt = `You are QuickWork's elite Career Guidance Coach. Advise the user based on their message and profile details:
    
    Seeker Name: ${seekerProfile.fullName}
    Skills: ${seekerProfile.skills.join(", ")}
    Experience: ${seekerProfile.experienceDetails}
    Preferred Work Type: ${seekerProfile.preferredWorkType}
    
    User Query: "${userMessage || 'Provide a general career roadmap for my skills.'}"
    
    Return a structured JSON containing:
    1. "answer" (A warm, empowering, specific coaching message answering their query with concrete statistics, trending demands, and promotion advice).
    2. "suggestedJobs" (A short list of 3 job titles they should look into).
    
    Response schema:
    {
      "answer": "string",
      "suggestedJobs": ["string"]
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answer: { type: Type.STRING },
            suggestedJobs: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["answer", "suggestedJobs"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    res.json({ ...data, isSimulated: false });
  } catch (error) {
    console.error("Gemini career guidance error:", error);
    res.json({ ...defaultCoachResponse, isSimulated: true });
  }
});

// AI 4. Salary Predictor
app.get("/api/ai/salary-prediction", async (req, res) => {
  const mockPred = {
    estimatedRange: "Rs. 35,000 - 55,000 / Month",
    hourlyRate: "Rs. 250 - 450 / Hour",
    marketDemand: "High Demand",
    keyFactors: [
      "React.js is in the top 3 requested developer skills globally in 2026",
      "Bilingual capabilities (Hindi/English) boost front-facing professional consultation gigs",
      "Excellent reliability score (98%) unlocks premium wage tiers for corporate daily contracts"
    ],
    isSimulated: true
  };

  if (!ai) {
    return res.json(mockPred);
  }

  try {
    const prompt = `Predict the current monthly and hourly market salary range for a candidate with these qualifications in India (2026):
    Skills: ${seekerProfile.skills.join(", ")}
    Experience: ${seekerProfile.experienceYears} year
    Location: Noida, UP
    
    Provide a professional estimation and 3 specific key factors driving this valuation (such as specific technology trends or reliable completed gig records).
    
    Return JSON matching:
    {
      "estimatedRange": "string",
      "hourlyRate": "string",
      "marketDemand": "string",
      "keyFactors": ["string"]
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            estimatedRange: { type: Type.STRING },
            hourlyRate: { type: Type.STRING },
            marketDemand: { type: Type.STRING },
            keyFactors: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["estimatedRange", "hourlyRate", "marketDemand", "keyFactors"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    res.json({ ...data, isSimulated: false });
  } catch (error) {
    console.error("Gemini salary predictor error:", error);
    res.json({ ...mockPred, isSimulated: true });
  }
});

// AI 5. AI Candidate Ranking (For Employers)
app.get("/api/ai/candidate-ranking/:jobId", async (req, res) => {
  const { jobId } = req.params;
  const job = jobs.find(j => j.id === jobId);

  // Generate some simulated applicants with varying characteristics to demonstrate beautiful ranking
  const sampleApplicants = [
    { name: "Rohan Sharma", skills: seekerProfile.skills, experience: seekerProfile.experienceYears, rating: seekerProfile.rating, reliability: seekerProfile.reliabilityScore, distance: "3.2 km" },
    { name: "Amit Patel", skills: ["HTML/CSS", "JavaScript", "WordPress", "SEO"], experience: 3, rating: 4.2, reliability: 85, distance: "12.4 km" },
    { name: "Sneha Reddy", skills: ["React.js", "TypeScript", "Node.js", "Redux", "REST APIs"], experience: 2, rating: 4.9, reliability: 100, distance: "6.8 km" },
    { name: "Vikram Malhotra", skills: ["Python", "Machine Learning", "SQL", "JavaScript"], experience: 0.5, rating: 4.5, reliability: 90, distance: "1.5 km" }
  ];

  const defaultRanking = [
    { rank: 1, name: "Sneha Reddy", score: 98, reason: "Matches React.js & TypeScript requirements. 2 years experience with 100% Reliability score and 4.9 Rating." },
    { rank: 2, name: "Rohan Sharma", score: 93, reason: "Excellent fit with React.js & SQL, very close proximity (3.2 km) and top-tier 98% Reliability rating." },
    { rank: 3, name: "Vikram Malhotra", score: 72, reason: "Strong basic analytics, very close to the office, but lacks specific React/Tailwind production experience." },
    { rank: 4, name: "Amit Patel", score: 60, reason: "WordPress/SEO focus. Skills are adjacent but lack modern SPA reactive state framework foundations." }
  ];

  if (!ai || !job) {
    return res.json({ rankings: defaultRanking, isSimulated: true });
  }

  try {
    const prompt = `Rank these 4 candidates for the job "${job.title}" requiring "${job.requirements.join(", ")}":
    Candidates:
    ${JSON.stringify(sampleApplicants, null, 2)}
    
    Calculate a composite score (0-100) taking into account skills compatibility, experience, distance, and historical platform reliability. Provide a short 1-sentence reason explaining the ranking.
    
    Return JSON matching:
    {
      "rankings": [
        { "rank": number, "name": "string", "score": number, "reason": "string" }
      ]
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            rankings: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  rank: { type: Type.INTEGER },
                  name: { type: Type.STRING },
                  score: { type: Type.INTEGER },
                  reason: { type: Type.STRING }
                },
                required: ["rank", "name", "score", "reason"]
              }
            }
          },
          required: ["rankings"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    res.json({ ...data, isSimulated: false });
  } catch (error) {
    console.error("Gemini candidate ranking error:", error);
    res.json({ rankings: defaultRanking, isSimulated: true });
  }
});

// AI 6. Interview Practice Assistant & Question Generator
app.get("/api/ai/interview-practice/:jobTitle", async (req, res) => {
  const { jobTitle } = req.params;

  const mockQuestions = {
    jobTitle,
    questions: [
      {
        question: `Explain how state management works in ${jobTitle}. What is your approach for highly scalable operations?`,
        hint: "Mention React context, state hooks (useState/useReducer), and when to transition to a store like Redux or Zustand."
      },
      {
        question: "How do you optimize render performance in a critical high-traffic portal?",
        hint: "Discuss React.memo, useCallback, virtualization for long scrolling lists, and lazy-loading components."
      },
      {
        question: "Describe a scenario where a production code broke and how you debugged it using standard browser tools.",
        hint: "Walk through setting breakpoints, analyzing console logs, inspecting network request payloads, or utilizing the React DevTools profiler."
      }
    ],
    isSimulated: true
  };

  if (!ai) {
    return res.json(mockQuestions);
  }

  try {
    const prompt = `Generate exactly 3 professional interview questions and corresponding helpful answering hints for the job title: "${jobTitle}".
    Tailor these questions to assess modern skills, operational efficiency, and problem solving.
    
    Return JSON matching:
    {
      "jobTitle": "string",
      "questions": [
        { "question": "string", "hint": "string" }
      ]
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            jobTitle: { type: Type.STRING },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  hint: { type: Type.STRING }
                },
                required: ["question", "hint"]
              }
            }
          },
          required: ["jobTitle", "questions"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    res.json({ ...data, isSimulated: false });
  } catch (error) {
    console.error("Gemini interview practice error:", error);
    res.json(mockQuestions);
  }
});

// AI 7. Fraud Detector / Fake Job Flagging Simulator
app.post("/api/ai/fraud-check", async (req, res) => {
  const { title, description, salary, salaryPeriod } = req.body;

  const defaultReview = {
    isSuspicious: false,
    confidenceScore: 5,
    reasons: ["Wage lies within national averages for Noida/Gurugram sector.", "Description specifies professional, verifiable software requirements.", "No requests for pre-employment candidate fees detected."],
    isSimulated: true
  };

  // If salary is suspiciously high, we flag it immediately
  if (salary > 100000 && salaryPeriod === "Day") {
    return res.json({
      isSuspicious: true,
      confidenceScore: 95,
      reasons: ["🚨 High Suspicion: Daily wage of Rs. 100,000+ represents an unrealistic compensation standard for this role.", "Scam warning: Fraudulent jobs often entice victims with massive daily rates.", "Recommendation: Request corporate business verification documents before approving."],
      isSimulated: true
    });
  }

  if (!ai) {
    return res.json(defaultReview);
  }

  try {
    const prompt = `Assess this job posting for potential recruitment fraud, phishing, or unreasonable/suspicious details:
    Job Title: ${title}
    Wage/Salary: Rs. ${salary} per ${salaryPeriod}
    Description: ${description}
    
    Look for signs of:
    - Asking candidates for money / advanced deposit fees.
    - Unrealistic salary or daily wage rates.
    - Vague descriptions promising extremely high money for no skills.
    
    Return JSON matching:
    {
      "isSuspicious": boolean,
      "confidenceScore": number, // 0 to 100
      "reasons": ["string"]
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isSuspicious: { type: Type.BOOLEAN },
            confidenceScore: { type: Type.INTEGER },
            reasons: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["isSuspicious", "confidenceScore", "reasons"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    res.json({ ...data, isSimulated: false });
  } catch (error) {
    console.error("Gemini fraud-check error:", error);
    res.json(defaultReview);
  }
});


// ==========================================
// VITE DEV SERVER & PRODUCTION ROUTING
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development Mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development middleware loaded.");
  } else {
    // Production Mode
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log("Production static files server loaded.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`QuickWork Server running on http://localhost:${PORT}`);
  });
}

startServer();
