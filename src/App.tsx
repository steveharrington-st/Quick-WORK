import React, { useState, useEffect } from "react";
import { User, Building, ShieldCheck, Briefcase, Award, Zap, Heart } from "lucide-react";
import { UserProfile, CompanyProfile, Job, Application, WalletTransaction, AttendanceRecord, VerificationRequest, Complaint } from "./types";
import SeekerDashboard from "./components/SeekerDashboard";
import EmployerDashboard from "./components/EmployerDashboard";
import AdminDashboard from "./components/AdminDashboard";

export default function App() {
  const [activeRole, setActiveRole] = useState<"seeker" | "employer" | "admin">("seeker");

  // Core synchronized states
  const [seekerProfile, setSeekerProfile] = useState<UserProfile | null>(null);
  const [companyProfile, setCompanyProfile] = useState<CompanyProfile | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [wallet, setWallet] = useState<{ balance: number; transactions: WalletTransaction[] }>({ balance: 0, transactions: [] });
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [verifications, setVerifications] = useState<VerificationRequest[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);

  // Loading states
  const [loading, setLoading] = useState(true);

  // Fetch all states from Express server APIs on mount
  const fetchAllData = async () => {
    try {
      const [profileRes, companyRes, jobsRes, appsRes, walletRes, attRes, verRes, compRes] = await Promise.all([
        fetch("/api/seeker-profile"),
        fetch("/api/company-profile"),
        fetch("/api/jobs"),
        fetch("/api/applications"),
        fetch("/api/wallet"),
        fetch("/api/attendance"),
        fetch("/api/admin/verifications"),
        fetch("/api/admin/complaints")
      ]);

      const [profileData, companyData, jobsData, appsData, walletData, attData, verData, compData] = await Promise.all([
        profileRes.json(),
        companyRes.json(),
        jobsRes.json(),
        appsRes.json(),
        walletRes.json(),
        attRes.json(),
        verRes.json(),
        compRes.json()
      ]);

      setSeekerProfile(profileData);
      setCompanyProfile(companyData);
      setJobs(jobsData);
      setApplications(appsData);
      setWallet(walletData);
      setAttendance(attData);
      setVerifications(verData);
      setComplaints(compData);
    } catch (error) {
      console.error("Failed to load full-stack state metrics:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Update seeker profile on server
  const handleUpdateProfile = async (updated: Partial<UserProfile>) => {
    try {
      const res = await fetch("/api/seeker-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated)
      });
      const data = await res.json();
      setSeekerProfile(data.profile);
    } catch (e) {
      console.error(e);
    }
  };

  // Update employer company profile on server
  const handleUpdateCompany = async (updated: Partial<CompanyProfile>) => {
    try {
      const res = await fetch("/api/company-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated)
      });
      const data = await res.json();
      setCompanyProfile(data.profile);
    } catch (e) {
      console.error(e);
    }
  };

  // Post a new job
  const handlePostJob = async (jobData: any) => {
    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(jobData)
      });
      const data = await res.json();
      setJobs(prev => [data.job, ...prev]);
    } catch (e) {
      console.error(e);
    }
  };

  // Delete job
  const handleDeleteJob = async (id: string) => {
    try {
      await fetch(`/api/jobs/${id}`, { method: "DELETE" });
      setJobs(prev => prev.filter(j => j.id !== id));
    } catch (e) {
      console.error(e);
    }
  };

  // Apply to a job
  const handleApplyJob = async (job: Job) => {
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId: job.id,
          jobTitle: job.title,
          companyName: job.companyName
        })
      });
      if (!res.ok) {
        const errorData = await res.json();
        alert(errorData.error || "Failed to submit application");
        return;
      }
      const data = await res.json();
      setApplications(prev => [data.application, ...prev]);
    } catch (e) {
      console.error(e);
    }
  };

  // Update Application Status
  const handleUpdateApplicationStatus = async (
    id: string,
    status: "applied" | "interview_scheduled" | "selected" | "rejected",
    interviewDate?: string
  ) => {
    try {
      const res = await fetch(`/api/applications/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, interviewDate })
      });
      const data = await res.json();
      setApplications(prev => prev.map(a => a.id === id ? data.application : a));
    } catch (e) {
      console.error(e);
    }
  };

  // Wallet Payout withdraw
  const handleWithdrawFunds = async (amount: number) => {
    try {
      const res = await fetch("/api/wallet/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount })
      });
      const data = await res.json();
      setWallet(prev => ({
        balance: prev.balance - amount,
        transactions: [data.transaction, ...prev.transactions]
      }));
    } catch (e) {
      console.error(e);
    }
  };

  // Wallet deposit (Release Gig Payment)
  const handleReleasePayment = async (amount: number, description: string) => {
    try {
      const res = await fetch("/api/wallet/deposit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, description })
      });
      const data = await res.json();
      setWallet(prev => ({
        balance: prev.balance + amount,
        transactions: [data.transaction, ...prev.transactions]
      }));
    } catch (e) {
      console.error(e);
    }
  };

  // GPS Attendance Clock In
  const handleClockIn = async (jobId: string, jobTitle: string, coords: string) => {
    try {
      const res = await fetch("/api/attendance/check-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId, jobTitle, coords })
      });
      const data = await res.json();
      setAttendance(prev => [data.record, ...prev]);
    } catch (e) {
      console.error(e);
    }
  };

  // GPS Attendance Clock Out
  const handleClockOut = async (recordId: string) => {
    try {
      const res = await fetch("/api/attendance/check-out", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recordId })
      });
      const data = await res.json();
      setAttendance(prev => prev.map(r => r.id === recordId ? data.record : r));
    } catch (e) {
      console.error(e);
    }
  };

  // Admin ID approval
  const handleApproveVerification = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/verifications/${id}/approve`, { method: "POST" });
      const data = await res.json();
      setVerifications(prev => prev.map(v => v.id === id ? data.verification : v));
      // Re-fetch profiles to reflect updated verification ticks
      fetchAllData();
    } catch (e) {
      console.error(e);
    }
  };

  // Admin ID rejection
  const handleRejectVerification = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/verifications/${id}/reject`, { method: "POST" });
      const data = await res.json();
      setVerifications(prev => prev.map(v => v.id === id ? data.verification : v));
    } catch (e) {
      console.error(e);
    }
  };

  // Admin Dispute Resolution
  const handleResolveComplaint = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/complaints/${id}/resolve`, { method: "POST" });
      const data = await res.json();
      setComplaints(prev => prev.map(c => c.id === id ? data.complaint : c));
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FDFCFB] text-[#1A1A1A] flex flex-col justify-center items-center p-8">
        <div className="text-center space-y-4">
          <h1 className="text-5xl font-serif italic tracking-tight uppercase font-black">QuickWork</h1>
          <p className="text-[10px] tracking-[0.25em] font-mono text-[#1A1A1A]/60 uppercase">AI-POWERED EMPLOYMENT GRID</p>
          <div className="pt-8 flex flex-col items-center gap-2">
            <div className="w-8 h-[2px] bg-[#FF5C00] animate-pulse"></div>
            <p className="text-[10px] text-[#1A1A1A]/40 tracking-wider font-mono">SYNCHRONIZING SECURE LEDGER DATABASES...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFCFB] text-[#1A1A1A] font-sans selection:bg-[#FF5C00]/20 selection:text-[#1A1A1A]">
      {/* Role Picker controls panel */}
      <div className="bg-[#1A1A1A] border-b border-black text-[#FDFCFB] py-2 px-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-3">
          <div className="flex items-center gap-2.5">
            <span className="text-[9px] font-mono tracking-[0.2em] text-[#FF5C00] uppercase font-bold">SYSTEM CONTROL PANEL</span>
            <span className="text-[11px] text-[#FDFCFB]/60 font-serif italic">Switch viewports to test all facets:</span>
          </div>

          <div className="flex bg-black p-0.5 rounded-sm border border-white/10 text-[10px] font-bold uppercase tracking-widest">
            <button
              onClick={() => setActiveRole("seeker")}
              className={`flex items-center gap-1.5 px-3 py-1.5 transition-all cursor-pointer ${
                activeRole === "seeker" 
                  ? "bg-[#FF5C00] text-white" 
                  : "text-[#FDFCFB]/60 hover:text-white"
              }`}
            >
              <User className="w-3.5 h-3.5" /> Seeker Grid
            </button>
            <button
              onClick={() => setActiveRole("employer")}
              className={`flex items-center gap-1.5 px-3 py-1.5 transition-all cursor-pointer ${
                activeRole === "employer" 
                  ? "bg-[#FF5C00] text-white" 
                  : "text-[#FDFCFB]/60 hover:text-white"
              }`}
            >
              <Building className="w-3.5 h-3.5" /> Employer Desk
            </button>
            <button
              onClick={() => setActiveRole("admin")}
              className={`flex items-center gap-1.5 px-3 py-1.5 transition-all cursor-pointer ${
                activeRole === "admin" 
                  ? "bg-[#FF5C00] text-white" 
                  : "text-[#FDFCFB]/60 hover:text-white"
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" /> Admin Panel
            </button>
          </div>
        </div>
      </div>

      {/* Render selected workspace */}
      <main className="bg-[#FDFCFB]">
        {activeRole === "seeker" && seekerProfile && (
          <SeekerDashboard
            profile={seekerProfile}
            onUpdateProfile={handleUpdateProfile}
            jobs={jobs}
            applications={applications}
            onApplyJob={handleApplyJob}
            wallet={wallet}
            onWithdraw={handleWithdrawFunds}
            onClockIn={handleClockIn}
            onClockOut={handleClockOut}
            attendance={attendance}
          />
        )}

        {activeRole === "employer" && companyProfile && (
          <EmployerDashboard
            company={companyProfile}
            onUpdateCompany={handleUpdateCompany}
            jobs={jobs}
            onPostJob={handlePostJob}
            onDeleteJob={handleDeleteJob}
            applications={applications}
            onUpdateApplicationStatus={handleUpdateApplicationStatus}
            onReleasePayment={handleReleasePayment}
          />
        )}

        {activeRole === "admin" && (
          <AdminDashboard
            verifications={verifications}
            onApproveVerification={handleApproveVerification}
            onRejectVerification={handleRejectVerification}
            complaints={complaints}
            onResolveComplaint={handleResolveComplaint}
            jobs={jobs}
            onDeleteJob={handleDeleteJob}
          />
        )}
      </main>

      {/* Humble Footer */}
      <footer className="bg-[#1A1A1A] text-white/50 py-8 px-6 text-[10px] font-mono tracking-widest border-t border-black">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex flex-wrap gap-4 items-center justify-center md:justify-start">
            <span className="text-white">GPS ACTIVE: 12.9716° N, 77.5946° E</span>
            <span className="hidden md:inline text-white/20">|</span>
            <span>SECURE/ENCRYPTED LEDGER</span>
          </div>
          <div className="flex flex-wrap gap-6 items-center justify-center">
            <span>© 2026 QUICKWORK GRID</span>
            <span className="text-[#FF5C00] font-bold">STATUS: OPTIMAL</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
