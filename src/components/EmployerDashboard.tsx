import React, { useState } from "react";
import { 
  Building, MapPin, DollarSign, Clock, Plus, Trash2, Edit2, Users, 
  Sparkles, Star, Calendar, MessageSquare, Check, X, ShieldAlert, Award,
  CheckCircle, Landmark, CreditCard, Play, Send, Brain, ChevronRight, User
} from "lucide-react";
import { CompanyProfile, Job, Application } from "../types";

interface EmployerDashboardProps {
  company: CompanyProfile;
  onUpdateCompany: (updated: Partial<CompanyProfile>) => void;
  jobs: Job[];
  onPostJob: (jobData: any) => Promise<void>;
  onDeleteJob: (id: string) => Promise<void>;
  applications: Application[];
  onUpdateApplicationStatus: (id: string, status: "applied" | "interview_scheduled" | "selected" | "rejected", interviewDate?: string) => Promise<void>;
  onReleasePayment: (amount: number, description: string) => Promise<void>;
}

export default function EmployerDashboard({
  company,
  onUpdateCompany,
  jobs,
  onPostJob,
  onDeleteJob,
  applications,
  onUpdateApplicationStatus,
  onReleasePayment
}: EmployerDashboardProps) {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<"posts" | "post-new" | "applicants" | "profile">("posts");

  // Post new job form states
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Professional Jobs");
  const [newWorkType, setNewWorkType] = useState("Full-Time");
  const [newSalary, setNewSalary] = useState("");
  const [newSalaryPeriod, setNewSalaryPeriod] = useState<"Day" | "Month" | "Project">("Month");
  const [newHours, setNewHours] = useState("");
  const [newLocation, setNewLocation] = useState("");
  const [newReqs, setNewReqs] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [posting, setPosting] = useState(false);

  // AI Fraud Check states before posting
  const [fraudCheckResult, setFraudCheckResult] = useState<{
    isSuspicious: boolean;
    confidenceScore: number;
    reasons: string[];
  } | null>(null);
  const [scanningFraud, setScanningFraud] = useState(false);

  // Candidate ranking states
  const [selectedJobForRanking, setSelectedJobForRanking] = useState<Job | null>(null);
  const [rankingList, setRankingList] = useState<{ rank: number; name: string; score: number; reason: string }[]>([]);
  const [rankingLoading, setRankingLoading] = useState(false);

  // Payment Release states
  const [payingAppId, setPayingAppId] = useState<string | null>(null);
  const [payoutSuccessMsg, setPayoutSuccessMsg] = useState<string | null>(null);

  // Rating state
  const [ratingTargetName, setRatingTargetName] = useState<string | null>(null);
  const [ratingValue, setRatingValue] = useState(5);
  const [ratingSuccess, setRatingSuccess] = useState(false);

  // Chat/Messaging simulation states
  const [chattingApp, setChattingApp] = useState<Application | null>(null);
  const [chatMessages, setChatMessages] = useState<{ sender: "employer" | "seeker"; text: string; time: string }[]>([
    { sender: "seeker", text: "Hello, I have completed setting up my React portfolio. Let me know if you have any questions!", time: "10:30 AM" },
    { sender: "employer", text: "Great! Our AI ranked your profile as a Top 2 Match for this gig. Let's schedule a video interview.", time: "10:35 AM" }
  ]);
  const [chatInput, setChatInput] = useState("");

  // Schedule Interview state
  const [schedulingAppId, setSchedulingAppId] = useState<string | null>(null);
  const [interviewDate, setInterviewDate] = useState("");

  // Employer verification status
  const companyJobs = jobs.filter(j => j.employerId === "employer@quickwork.com");

  // Run AI Fraud Check before posting
  const handleRunFraudCheck = async () => {
    if (!newTitle || !newDesc || !newSalary) {
      alert("Please complete the Title, Wage, and Description fields to run the AI verification scan.");
      return;
    }
    setScanningFraud(true);
    setFraudCheckResult(null);
    try {
      const res = await fetch("/api/ai/fraud-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle,
          description: newDesc,
          salary: parseFloat(newSalary) || 0,
          salaryPeriod: newSalaryPeriod
        })
      });
      const data = await res.json();
      setFraudCheckResult(data);
    } catch (e) {
      console.error(e);
    } finally {
      setScanningFraud(false);
    }
  };

  // Submit Job Post
  const handlePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newSalary || !newDesc) return;
    setPosting(true);
    try {
      await onPostJob({
        title: newTitle,
        category: newCategory,
        workType: newWorkType,
        salary: parseFloat(newSalary),
        salaryPeriod: newSalaryPeriod,
        workingHours: newHours || "9:00 AM - 6:00 PM",
        location: newLocation || "Cyber City, Gurugram, India",
        requirements: newReqs.split(",").map(r => r.trim()).filter(Boolean),
        description: newDesc
      });

      // Reset form
      setNewTitle("");
      setNewSalary("");
      setNewHours("");
      setNewLocation("");
      setNewReqs("");
      setNewDesc("");
      setFraudCheckResult(null);
      setActiveTab("posts");
    } catch (err) {
      console.error(err);
    } finally {
      setPosting(false);
    }
  };

  // Trigger candidate ranking matrices using Gemini
  const handleGetCandidateRanking = async (job: Job) => {
    setSelectedJobForRanking(job);
    setRankingLoading(true);
    setRankingList([]);
    try {
      const res = await fetch(`/api/ai/candidate-ranking/${job.id}`);
      const data = await res.json();
      setRankingList(data.rankings || []);
    } catch (e) {
      console.error(e);
    } finally {
      setRankingLoading(false);
    }
  };

  // Schedule Interview Submit
  const handleScheduleSubmit = async (appId: string) => {
    if (!interviewDate) return;
    await onUpdateApplicationStatus(appId, "interview_scheduled", interviewDate);
    setSchedulingAppId(null);
    setInterviewDate("");
  };

  // Release instant gig wages
  const handleReleaseWage = async (app: Application) => {
    // find job salary
    const job = jobs.find(j => j.id === app.jobId);
    const payoutAmt = job ? job.salary : 2000;
    setPayingAppId(app.id);
    try {
      await onReleasePayment(payoutAmt, `Release Daily Wage: ${app.jobTitle} completed by ${app.seekerName}`);
      setPayoutSuccessMsg(`Successfully released payment of Rs. ${payoutAmt.toLocaleString()} instantly to ${app.seekerName}'s UPI wallet.`);
      setTimeout(() => setPayoutSuccessMsg(null), 5000);
    } catch (e) {
      console.error(e);
    } finally {
      setPayingAppId(null);
    }
  };

  // Send messaging simulator chat
  const handleSendChatMsg = () => {
    if (!chatInput.trim()) return;
    setChatMessages(prev => [...prev, { sender: "employer", text: chatInput, time: "Just now" }]);
    setChatInput("");
    // simulate seeker response
    setTimeout(() => {
      setChatMessages(prev => [...prev, {
        sender: "seeker",
        text: "Understood, thank you! I'm preparing my environment for the screening. Looking forward to the call.",
        time: "Just now"
      }]);
    }, 1500);
  };

  return (
    <div id="employer_portal" className="min-h-screen bg-[#FDFCFB] pb-20">
      {/* Header block */}
      <header className="bg-[#FDFCFB] text-[#1A1A1A] border-b border-[#1A1A1A]/10 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="space-y-0.5">
              <h1 className="text-3xl font-serif font-black tracking-tighter leading-none italic uppercase text-[#1A1A1A]">QuickWork</h1>
              <p className="text-[9px] tracking-[0.22em] font-bold text-[#1A1A1A]/50 uppercase font-mono">RECRUITER WORKSPACE</p>
            </div>
            {company.isVerified && (
              <span className="bg-[#FF5C00]/10 text-[#FF5C00] text-[9px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full border border-[#FF5C00]/25 flex items-center gap-1">
                <CheckCircle className="w-3 h-3" /> VERIFIED EMPLOYER
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden md:block">
              <div className="text-xs font-serif font-bold text-[#1A1A1A] italic">{company.companyName}</div>
              <div className="text-[10px] font-mono text-[#1A1A1A]/60 uppercase tracking-wider">{company.category}</div>
            </div>
            <img src={company.companyLogo} alt={company.companyName} className="w-9 h-9 rounded-full border border-[#1A1A1A]/20 object-cover" />
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-6 mt-8">
        {/* Navigation Tabs */}
        <div id="employer_nav_tabs" className="flex border-b border-[#1A1A1A]/10 gap-1 overflow-x-auto mb-8 bg-[#FDFCFB]">
          <button
            onClick={() => setActiveTab("posts")}
            className={`flex items-center gap-2 px-6 py-3 text-[10px] font-bold tracking-widest uppercase transition-all shrink-0 cursor-pointer border-b-2 ${
              activeTab === "posts"
                ? "border-[#FF5C00] text-[#1A1A1A]"
                : "border-transparent text-[#1A1A1A]/40 hover:text-[#1A1A1A] hover:border-[#1A1A1A]/20"
            }`}
          >
            <Building className="w-3.5 h-3.5" /> Active Pipelines ({companyJobs.length})
          </button>
          <button
            onClick={() => setActiveTab("post-new")}
            className={`flex items-center gap-2 px-6 py-3 text-[10px] font-bold tracking-widest uppercase transition-all shrink-0 cursor-pointer border-b-2 ${
              activeTab === "post-new"
                ? "border-[#FF5C00] text-[#1A1A1A]"
                : "border-transparent text-[#1A1A1A]/40 hover:text-[#1A1A1A] hover:border-[#1A1A1A]/20"
            }`}
          >
            <Plus className="w-3.5 h-3.5" /> Create Listing
          </button>
          <button
            onClick={() => setActiveTab("applicants")}
            className={`flex items-center gap-2 px-6 py-3 text-[10px] font-bold tracking-widest uppercase transition-all shrink-0 cursor-pointer border-b-2 ${
              activeTab === "applicants"
                ? "border-[#FF5C00] text-[#1A1A1A]"
                : "border-transparent text-[#1A1A1A]/40 hover:text-[#1A1A1A] hover:border-[#1A1A1A]/20"
            }`}
          >
            <Users className="w-3.5 h-3.5" /> Applicants Hub
          </button>
          <button
            onClick={() => setActiveTab("profile")}
            className={`flex items-center gap-2 px-6 py-3 text-[10px] font-bold tracking-widest uppercase transition-all shrink-0 cursor-pointer border-b-2 ${
              activeTab === "profile"
                ? "border-[#FF5C00] text-[#1A1A1A]"
                : "border-transparent text-[#1A1A1A]/40 hover:text-[#1A1A1A] hover:border-[#1A1A1A]/20"
            }`}
          >
            <Edit2 className="w-3.5 h-3.5" /> Company Profile
          </button>
        </div>

        {/* Tab 1: Active Job Posts */}
        {activeTab === "posts" && (
          <div id="employer_active_posts" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-sm font-bold text-slate-800">Your Current Recruiting Pipelines</h2>
              <button
                onClick={() => setActiveTab("post-new")}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-3 py-1.5 rounded-xl transition-all flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add New Listing
              </button>
            </div>

            {companyJobs.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400">
                <Building className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                <p className="font-semibold text-slate-700">No active job listings found.</p>
                <p className="text-xs mt-1">Post your first daily wage or professional job to receive AI-ranked applications instantly.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {companyJobs.map(job => {
                  const jobApps = applications.filter(a => a.jobId === job.id);
                  return (
                    <div key={job.id} className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-sm transition-all flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h3 className="font-bold text-slate-800 text-sm">{job.title}</h3>
                            <span className="text-[10px] text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full font-semibold font-mono">{job.workType}</span>
                          </div>
                          <button
                            onClick={() => onDeleteJob(job.id)}
                            className="text-slate-400 hover:text-red-500 transition-all p-1"
                            title="Delete listing"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="flex gap-2 mb-4 text-xs font-semibold text-slate-700">
                          <span className="bg-slate-100 px-2 py-0.5 rounded">Rs. {job.salary.toLocaleString()} / {job.salaryPeriod}</span>
                          <span className="bg-slate-100 px-2 py-0.5 rounded flex items-center gap-1"><MapPin className="w-3 h-3" /> {job.location}</span>
                        </div>

                        <p className="text-xs text-slate-500 line-clamp-2 mb-4">{job.description}</p>
                      </div>

                      <div className="border-t border-slate-100 pt-3 flex justify-between items-center">
                        <span className="text-[10px] text-slate-400 font-bold uppercase">{jobApps.length} applicants waiting</span>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleGetCandidateRanking(job)}
                            className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs px-3 py-1.5 rounded-xl cursor-pointer flex items-center gap-1"
                          >
                            <Sparkles className="w-3.5 h-3.5 animate-pulse" /> AI Ranking Matrix
                          </button>
                          <button
                            onClick={() => setActiveTab("applicants")}
                            className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-3 py-1.5 rounded-xl cursor-pointer"
                          >
                            View Candidates
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Post a New Gig */}
        {activeTab === "post-new" && (
          <div id="post_new_gig_panel" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm col-span-2 space-y-4">
              <h2 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 border-b border-slate-100 pb-3">
                <Plus className="w-5 h-5 text-indigo-600" /> Specify Job Details
              </h2>

              <form onSubmit={handlePostSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Job Title / Designation *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Junior React Developer"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Job Category *</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Daily Wage Jobs">Daily Wage Jobs</option>
                    <option value="Professional Jobs">Professional Jobs</option>
                    <option value="Freelance Jobs">Freelance Jobs</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Work Arrangement *</label>
                  <select
                    value={newWorkType}
                    onChange={(e) => setNewWorkType(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Full-Time">Full-Time</option>
                    <option value="Part-Time">Part-Time</option>
                    <option value="One-Day">One-Day Gig</option>
                    <option value="Freelance">Freelance</option>
                    <option value="Contract">Contract</option>
                    <option value="Internship">Internship</option>
                  </select>
                </div>

                {/* Salary Input */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs font-semibold text-slate-500 block mb-1">Salary Amount (Rs.) *</label>
                    <input
                      type="number"
                      required
                      placeholder="Ex: 45000"
                      value={newSalary}
                      onChange={(e) => setNewSalary(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-500 block mb-1">Payment Frequency *</label>
                    <select
                      value={newSalaryPeriod}
                      onChange={(e) => setNewSalaryPeriod(e.target.value as any)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="Month">Per Month</option>
                      <option value="Day">Per Day</option>
                      <option value="Project">Per Project</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Shift / Working Hours *</label>
                  <input
                    type="text"
                    placeholder="Ex: 9:00 AM - 6:00 PM"
                    value={newHours}
                    onChange={(e) => setNewHours(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Work GPS Address Location *</label>
                  <input
                    type="text"
                    placeholder="Cyber City, Gurugram, India"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="col-span-2">
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Skills Requirements (Comma-separated) *</label>
                  <input
                    type="text"
                    placeholder="React.js, Tailwind CSS, JavaScript, HTML"
                    value={newReqs}
                    onChange={(e) => setNewReqs(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="col-span-2">
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Full Job Description *</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Specify daily tasks, expected deliverables, and reporting lines..."
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="col-span-2 flex justify-end gap-3 pt-3">
                  <button
                    type="button"
                    onClick={handleRunFraudCheck}
                    disabled={scanningFraud}
                    className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold px-4 py-2 rounded-xl text-xs transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <ShieldAlert className="w-4 h-4" /> {scanningFraud ? "Scanning..." : "Verify with AI Fraud Scan"}
                  </button>
                  <button
                    type="submit"
                    disabled={posting}
                    className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-6 py-2 rounded-xl text-xs transition-all cursor-pointer"
                  >
                    {posting ? "Posting..." : "Publish Vacancy"}
                  </button>
                </div>
              </form>
            </div>

            {/* AI verification assistant column */}
            <div className="space-y-6">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Sparkles className="w-4 h-4 text-indigo-600 animate-pulse" /> AI Fraud Guard Screen
                </h3>
                <p className="text-xs text-slate-500">To maintain trust and eliminate fake job scams, QuickWork screens all listings before they become public. Highly rated employers get auto-approved badges.</p>

                {fraudCheckResult ? (
                  <div className={`p-4 rounded-xl border space-y-2 ${
                    fraudCheckResult.isSuspicious 
                      ? "bg-red-50 border-red-200 text-red-950" 
                      : "bg-green-50 border-green-200 text-green-950"
                  }`}>
                    <div className="flex items-center gap-2">
                      <ShieldAlert className={`w-5 h-5 ${fraudCheckResult.isSuspicious ? "text-red-600 animate-bounce" : "text-green-600"}`} />
                      <span className="text-xs font-bold font-mono">
                        {fraudCheckResult.isSuspicious ? "ALERT: SUSPICIOUS ACTIVITY DETECTED" : "AI CONFIRMED: VALID LISTING"}
                      </span>
                    </div>

                    <p className="text-[11px] font-semibold">Confidence Rating: {100 - fraudCheckResult.confidenceScore}% Valid</p>

                    <div className="space-y-1 mt-2">
                      {fraudCheckResult.reasons.map((r, i) => (
                        <p key={i} className="text-[10px] leading-relaxed">• {r}</p>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-center p-6 border border-dashed border-slate-200 rounded-xl">
                    <p className="text-xs text-slate-400">Run the scan to check for formatting errors, unrequested deposit fee flags, and suspicious pay scales.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Applications Desk */}
        {activeTab === "applicants" && (
          <div id="employer_applications_desk" className="space-y-6">
            {payoutSuccessMsg && (
              <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-xl text-xs font-semibold shadow-xs">
                {payoutSuccessMsg}
              </div>
            )}

            <div className="flex justify-between items-center mb-1">
              <h2 className="text-sm font-bold text-slate-800">Recruit & Manage Candidates</h2>
              <span className="text-[10px] font-mono text-slate-400">Instant UPI contract payouts enabled</span>
            </div>

            {applications.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400">
                <Users className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                <p className="font-semibold text-slate-700">No applicants found.</p>
                <p className="text-xs mt-1">Applications will appear here as soon as workers apply.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {applications.map(app => {
                  const isScheduling = schedulingAppId === app.id;
                  const isPaying = payingAppId === app.id;

                  return (
                    <div key={app.id} id={`app_card_${app.id}`} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
                      {/* Top candidate summary card */}
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center font-bold text-slate-700 text-sm">
                            {app.seekerName.charAt(0)}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-bold text-slate-800 text-sm">{app.seekerName}</h4>
                              <span className="bg-indigo-50 text-indigo-700 font-semibold text-[10px] px-2 py-0.5 rounded-full font-mono">
                                Match Score: {app.matchScore}%
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 font-medium">Applied to: <strong className="text-slate-700">{app.jobTitle}</strong> • {app.appliedDate}</p>
                          </div>
                        </div>

                        {/* Decision block */}
                        <div className="flex gap-2 flex-wrap items-center">
                          {app.status === "applied" && (
                            <>
                              <button
                                onClick={() => setSchedulingAppId(app.id)}
                                className="bg-amber-100 hover:bg-amber-200 text-amber-800 text-xs font-bold px-3 py-1.5 rounded-xl cursor-pointer"
                              >
                                Schedule Video Interview
                              </button>
                              <button
                                onClick={() => onUpdateApplicationStatus(app.id, "selected")}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-1.5 rounded-xl cursor-pointer flex items-center gap-1"
                              >
                                <Check className="w-3.5 h-3.5" /> Select Worker
                              </button>
                              <button
                                onClick={() => onUpdateApplicationStatus(app.id, "rejected")}
                                className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-3 py-1.5 rounded-xl cursor-pointer"
                              >
                                Decline
                              </button>
                            </>
                          )}

                          {app.status === "interview_scheduled" && (
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-amber-700 bg-amber-50 px-2.5 py-1 rounded-xl border border-amber-200 font-medium">
                                Video Screening Scheduled
                              </span>
                              <button
                                onClick={() => onUpdateApplicationStatus(app.id, "selected")}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-3 py-1.5 rounded-xl cursor-pointer"
                              >
                                Hire Now
                              </button>
                              <button
                                onClick={() => setChattingApp(app)}
                                className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-3 py-1.5 rounded-xl cursor-pointer flex items-center gap-1"
                              >
                                <MessageSquare className="w-3.5 h-3.5" /> Chat
                              </button>
                            </div>
                          )}

                          {app.status === "selected" && (
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-green-700 bg-green-50 px-2.5 py-1 rounded-xl border border-green-200 font-medium">
                                Active Hired Employee
                              </span>
                              
                              <button
                                disabled={isPaying}
                                onClick={() => handleReleaseWage(app)}
                                className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white text-xs font-bold px-4 py-1.5 rounded-xl cursor-pointer flex items-center gap-1"
                              >
                                <Landmark className="w-3.5 h-3.5" /> {isPaying ? "Releasing..." : "Release Instant Wage"}
                              </button>

                              <button
                                onClick={() => setRatingTargetName(app.seekerName)}
                                className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-3 py-1.5 rounded-xl cursor-pointer flex items-center gap-1"
                              >
                                <Star className="w-3.5 h-3.5" /> Rate Worker
                              </button>
                            </div>
                          )}

                          {app.status === "rejected" && (
                            <span className="text-xs text-slate-500 bg-slate-100 px-2.5 py-1 rounded-xl">
                              Application Rejected
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Scheduling Panel */}
                      {isScheduling && (
                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row gap-3 items-end">
                          <div className="flex-1">
                            <label className="text-xs font-bold text-slate-500 block mb-1">Choose Date & Time</label>
                            <input
                              type="datetime-local"
                              value={interviewDate}
                              onChange={(e) => setInterviewDate(e.target.value)}
                              className="w-full bg-white border border-slate-200 rounded-lg py-1.5 px-3 text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleScheduleSubmit(app.id)}
                              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-1.5 px-4 rounded-lg cursor-pointer"
                            >
                              Confirm
                            </button>
                            <button
                              onClick={() => setSchedulingAppId(null)}
                              className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs py-1.5 px-3 rounded-lg cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Candidate qualifications expander */}
                      <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 text-xs grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <span className="font-bold text-slate-400 uppercase text-[9px] block mb-1">CORE EXPERIENCE</span>
                          <p className="text-slate-700 font-medium">{app.seekerExperience} years in Noida engineering & gig networks</p>
                        </div>
                        <div>
                          <span className="font-bold text-slate-400 uppercase text-[9px] block mb-1">KNOWS LANGUAGES</span>
                          <p className="text-slate-700 font-medium">Hindi, English, Local dialects</p>
                        </div>
                        <div className="col-span-1">
                          <span className="font-bold text-slate-400 uppercase text-[9px] block mb-1">VERIFIED SKILL SHEET</span>
                          <div className="flex flex-wrap gap-1 mt-0.5">
                            {app.seekerSkills.map(sk => (
                              <span key={sk} className="bg-indigo-50 text-indigo-700 font-medium px-1.5 py-0.5 rounded text-[10px]">{sk}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Company Profile edit */}
        {activeTab === "profile" && (
          <div id="employer_profile_tab" className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm max-w-2xl">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
              <Building className="w-4 h-4 text-indigo-600" /> Company Verification Credentials
            </h3>

            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Registered Entity Name</label>
                  <input
                    type="text"
                    value={company.companyName}
                    onChange={(e) => onUpdateCompany({ companyName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Business Industry / Category</label>
                  <input
                    type="text"
                    value={company.category}
                    onChange={(e) => onUpdateCompany({ category: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Corporate Office Address</label>
                  <input
                    type="text"
                    value={company.address}
                    onChange={(e) => onUpdateCompany({ address: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Authorized Contact Person</label>
                  <input
                    type="text"
                    value={company.contactPerson}
                    onChange={(e) => onUpdateCompany({ contactPerson: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* ID verification files mockup */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 mt-2">
                <span className="text-xs font-bold text-slate-700 block">Ministry of Corporate Affairs Registration</span>
                <p className="text-[10px] text-slate-500">To maintain zero scam metrics, employers must submit government-issued PAN/CIN registration docs.</p>
                <div className="flex gap-2 items-center text-xs text-indigo-700 font-semibold mt-1">
                  <CheckCircle className="w-4 h-4 text-green-600" /> Verification Status: Approved CIN Active
                </div>
              </div>

              <button
                onClick={() => alert("Company profile changes saved on server!")}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-2 rounded-xl text-xs transition-all cursor-pointer"
              >
                Save Details
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ==========================================
          MODALS & OVERLAYS
         ========================================== */}

      {/* 1. AI candidate ranking matrix overlay */}
      {selectedJobForRanking && (
        <div className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex justify-between items-start border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-600 animate-pulse" />
                <h3 className="text-sm font-bold text-slate-800">AI Candidate Matching Matrix</h3>
              </div>
              <button onClick={() => setSelectedJobForRanking(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500">
              Gemini model is grading applicants for <strong className="text-slate-700">"{selectedJobForRanking.title}"</strong> based on matching core credentials, proximity distance, past review scores, and verified attendance ratings.
            </p>

            {rankingLoading ? (
              <div className="text-center py-12 space-y-3">
                <Brain className="w-12 h-12 text-indigo-600 mx-auto animate-bounce" />
                <p className="text-xs text-slate-400 animate-pulse">Running semantic matching calculations...</p>
              </div>
            ) : (
              <div className="space-y-3">
                {rankingList.map(rank => (
                  <div key={rank.rank} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-start gap-3">
                    <span className="bg-indigo-600 text-white font-bold text-xs w-6 h-6 rounded-full flex items-center justify-center shrink-0">
                      #{rank.rank}
                    </span>
                    <div className="space-y-1">
                      <div className="flex justify-between items-center gap-2">
                        <span className="font-bold text-slate-800 text-xs">{rank.name}</span>
                        <span className="bg-green-50 text-green-700 font-bold text-[10px] px-2 py-0.5 rounded-full font-mono">
                          Fit Score: {rank.score}%
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 leading-relaxed">{rank.reason}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={() => setSelectedJobForRanking(null)}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-xl text-xs cursor-pointer"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      )}

      {/* 2. Worker Rating Feedback overlay */}
      {ratingTargetName && (
        <div className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-sm w-full p-6 text-center space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <span className="text-xs font-bold text-slate-700">Write Worker Review</span>
              <button onClick={() => { setRatingTargetName(null); setRatingSuccess(false); }} className="text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <Award className="w-12 h-12 text-amber-500 mx-auto animate-pulse" />
            <h4 className="font-bold text-sm text-slate-800">Rate "{ratingTargetName}"</h4>
            <p className="text-xs text-slate-500">Provide feedback regarding punctuality, technical skill adherence, and communication.</p>

            <div className="flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map(val => (
                <button 
                  key={val} 
                  onClick={() => setRatingValue(val)}
                  className="text-amber-400 hover:scale-115 transition-all cursor-pointer"
                >
                  <Star className="w-6 h-6" fill={val <= ratingValue ? "currentColor" : "none"} />
                </button>
              ))}
            </div>

            {ratingSuccess && (
              <p className="text-xs text-green-700 bg-green-50 p-2.5 rounded-lg font-semibold">✓ Review submitted! QuickWork's fraud filter screened and approved this feedback.</p>
            )}

            <button
              onClick={() => {
                setRatingSuccess(true);
                setTimeout(() => {
                  setRatingTargetName(null);
                  setRatingSuccess(false);
                }, 2000);
              }}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2 rounded-xl text-xs cursor-pointer"
            >
              Submit Feedback
            </button>
          </div>
        </div>
      )}

      {/* 3. Messaging Chat Drawer simulator */}
      {chattingApp && (
        <div className="fixed inset-y-0 right-0 z-40 max-w-sm w-full bg-slate-900 text-white shadow-2xl flex flex-col justify-between border-l border-slate-800">
          <div className="p-4 bg-slate-950 border-b border-slate-800 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-indigo-500 animate-pulse" />
              <div>
                <h4 className="font-bold text-xs">{chattingApp.seekerName}</h4>
                <p className="text-[10px] text-slate-400">{chattingApp.jobTitle} Candidate</p>
              </div>
            </div>
            <button onClick={() => setChattingApp(null)} className="text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 p-4 space-y-4 overflow-y-auto max-h-[75vh]">
            {chatMessages.map((msg, i) => (
              <div key={i} className={`flex ${msg.sender === "employer" ? "justify-end" : "justify-start"}`}>
                <div className={`p-3 rounded-xl max-w-[80%] text-xs leading-relaxed ${
                  msg.sender === "employer" 
                    ? "bg-indigo-600 text-white rounded-br-none" 
                    : "bg-slate-800 text-slate-200 rounded-bl-none border border-slate-700"
                }`}>
                  <span className="text-[8px] font-mono opacity-65 block mb-1 text-right">{msg.time}</span>
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 bg-slate-950 border-t border-slate-800 flex gap-2">
            <input
              type="text"
              placeholder="Type message..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendChatMsg()}
              className="flex-1 bg-slate-900 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            />
            <button
              onClick={handleSendChatMsg}
              className="bg-indigo-600 hover:bg-indigo-700 text-white p-2 rounded-xl cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
