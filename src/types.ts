export interface UserProfile {
  fullName: string;
  photoUrl: string;
  dob: string;
  gender: string;
  address: string;
  latitude: number;
  longitude: number;
  phone: string;
  email: string;
  govIdVerified: boolean;
  education: string;
  skills: string[];
  experienceYears: number;
  experienceDetails: string;
  languages: string[];
  certifications: string[];
  availability: "immediate" | "part-time" | "weekends" | "custom";
  preferredSalary: number;
  preferredWorkType: "One-Day" | "Part-Time" | "Full-Time" | "Contract" | "Internship" | "Freelance";
  transportation: boolean;
  emergencyContactName: string;
  emergencyContactPhone: string;
  bankDetails: {
    upiId: string;
    accountNumber: string;
    ifsc: string;
  };
  portfolioUrl?: string;
  completedJobsCount: number;
  reliabilityScore: number; // 0-100%
  rating: number; // 1-5
}

export interface CompanyProfile {
  companyName: string;
  companyLogo: string;
  category: string;
  address: string;
  contactPerson: string;
  phone: string;
  email: string;
  isVerified: boolean;
  rating: number;
}

export interface Job {
  id: string;
  employerId: string;
  companyName: string;
  companyLogo: string;
  title: string;
  category: string;
  workType: "One-Day" | "Part-Time" | "Full-Time" | "Contract" | "Internship" | "Freelance";
  description: string;
  requirements: string[];
  location: string;
  latitude: number;
  longitude: number;
  salary: number; // Daily rate or monthly salary
  salaryPeriod: "Day" | "Month" | "Project";
  workingHours: string;
  postedDate: string;
  status: "active" | "closed" | "pending";
}

export interface Application {
  id: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
  seekerEmail: string;
  seekerName: string;
  seekerSkills: string[];
  seekerExperience: number;
  status: "applied" | "interview_scheduled" | "selected" | "rejected";
  matchScore: number;
  matchReasoning: string[];
  appliedDate: string;
  interviewDate?: string;
}

export interface WalletTransaction {
  id: string;
  type: "deposit" | "withdrawal";
  amount: number;
  date: string;
  status: "completed" | "pending" | "failed";
  description: string;
}

export interface Message {
  id: string;
  senderEmail: string;
  recipientEmail: string;
  text: string;
  timestamp: string;
}

export interface AttendanceRecord {
  id: string;
  date: string;
  jobId: string;
  jobTitle: string;
  checkIn: string;
  checkOut?: string;
  status: "present" | "checked_in" | "absent";
  gpsCheckInCoords: string;
}

export interface VerificationRequest {
  id: string;
  entityId: string; // user email or employer email
  name: string;
  type: "seeker" | "employer";
  documentType: string;
  documentNumber: string;
  status: "pending" | "approved" | "rejected";
  submittedAt: string;
}

export interface Complaint {
  id: string;
  submittedBy: string;
  targetUser: string;
  jobTitle: string;
  issue: string;
  status: "resolved" | "pending";
  submittedAt: string;
}
