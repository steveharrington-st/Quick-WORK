import React, { useState, useEffect } from "react";
import { 
  Briefcase, MapPin, Search, Filter, DollarSign, Clock, Calendar, 
  Wallet, CheckCircle, ShieldAlert, Heart, Phone, ArrowRight, User, 
  Award, BookOpen, Brain, Sparkles, Send, Download, FileText, Upload,
  Camera, QrCode, Play, Video, ChevronRight, X, Star, CreditCard, Bell
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { UserProfile, Job, Application, WalletTransaction, AttendanceRecord } from "../types";

interface SeekerDashboardProps {
  profile: UserProfile;
  onUpdateProfile: (updated: Partial<UserProfile>) => void;
  jobs: Job[];
  applications: Application[];
  onApplyJob: (job: Job) => Promise<void>;
  wallet: { balance: number; transactions: WalletTransaction[] };
  onWithdraw: (amount: number) => Promise<void>;
  onClockIn: (jobId: string, jobTitle: string, coords: string) => Promise<void>;
  onClockOut: (recordId: string) => Promise<void>;
  attendance: AttendanceRecord[];
}

export default function SeekerDashboard({
  profile,
  onUpdateProfile,
  jobs,
  applications,
  onApplyJob,
  wallet,
  onWithdraw,
  onClockIn,
  onClockOut,
  attendance
}: SeekerDashboardProps) {
  // Navigation
  const [activeTab, setActiveTab] = useState<"jobs" | "dashboard" | "ai-coach" | "profile">("jobs");

  // Job Search Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedWorkType, setSelectedWorkType] = useState("All");
  const [maxDistance, setMaxDistance] = useState(15);

  // Modal / Detailed view states
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [applyingJobId, setApplyingJobId] = useState<string | null>(null);
  const [analyzingGapJobId, setAnalyzingGapJobId] = useState<string | null>(null);
  const [skillGapData, setSkillGapData] = useState<{
    missingSkills: string[];
    matchPercentage: number;
    recommendedCourses: { title: string; provider: string; duration: string; link: string }[];
    careerRoadmap: string[];
  } | null>(null);

  // Resume builder states
  const [resumeMarkdown, setResumeMarkdown] = useState<string>("");
  const [generatingResume, setGeneratingResume] = useState(false);

  // AI Career Coach states
  const [coachMessages, setCoachMessages] = useState<{ sender: "user" | "coach"; text: string }[]>([
    { sender: "coach", text: `Hello ${profile.fullName}! I am your AI Career Coach. Based on your profile and skills in ${profile.skills.slice(0, 3).join(", ")}, I can suggest high-paying jobs, trending certification courses, and help you draft personalized cover letters. Ask me anything!` }
  ]);
  const [coachInput, setCoachInput] = useState("");
  const [sendingCoachMsg, setSendingCoachMsg] = useState(false);

  // AI Salary Predictor state
  const [salaryPrediction, setSalaryPrediction] = useState<{
    estimatedRange: string;
    hourlyRate: string;
    marketDemand: string;
    keyFactors: string[];
  } | null>(null);
  const [fetchingSalary, setFetchingSalary] = useState(false);

  // Wallet states
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawing, setWithdrawing] = useState(false);
  const [withdrawSuccess, setWithdrawSuccess] = useState(false);

  // Attendance & GPS states
  const [gpsSimulated, setGpsSimulated] = useState("28.6273° N, 77.3725° E");
  const [checkingInJob, setCheckingInJob] = useState<Job | null>(null);
  const [viewfinderActive, setViewfinderActive] = useState(false);
  const [cameraCaptured, setCameraCaptured] = useState(false);
  const [checkInSuccess, setCheckInSuccess] = useState(false);

  // SOS state
  const [sosActive, setSosActive] = useState(false);
  const [sosBanner, setSosBanner] = useState<string | null>(null);

  // Simulated Chat & Video Interviews
  const [activeInterviewApp, setActiveInterviewApp] = useState<Application | null>(null);
  const [interviewQuestions, setInterviewQuestions] = useState<{ question: string; hint: string }[]>([]);
  const [fetchingQuestions, setFetchingQuestions] = useState(false);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [simulatedVideoConnected, setSimulatedVideoConnected] = useState(false);
  const [userAnswerSimulated, setUserAnswerSimulated] = useState(false);

  // Alert/Notifications list
  const [notifications, setNotifications] = useState<{ id: string; text: string; time: string; read: boolean }[]>([
    { id: "1", text: "TechFlow Solutions viewed your application for Junior React Developer.", time: "1 hour ago", read: false },
    { id: "2", text: "Interview Scheduled for Catering Assistant position at Grand Royal Gardens.", time: "Yesterday", read: true },
    { id: "3", text: "Payment of Rs. 1,500 released for catering assistant daily wage.", time: "2 days ago", read: true }
  ]);

  // Load salary prediction once on profile tab
  const getSalaryPrediction = async () => {
    setFetchingSalary(true);
    try {
      const res = await fetch("/api/ai/salary-prediction");
      const data = await res.json();
      setSalaryPrediction(data);
    } catch (e) {
      console.error(e);
    } finally {
      setFetchingSalary(false);
    }
  };

  // Generate Resume
  const generateResume = async () => {
    setGeneratingResume(true);
    try {
      const res = await fetch("/api/ai/resume");
      const data = await res.json();
      setResumeMarkdown(data.markdown);
    } catch (e) {
      console.error(e);
    } finally {
      setGeneratingResume(false);
    }
  };

  // Run Skill Gap Analysis
  const analyzeSkillGap = async (jobId: string) => {
    setAnalyzingGapJobId(jobId);
    setSkillGapData(null);
    try {
      const res = await fetch("/api/ai/skill-gap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId })
      });
      const data = await res.json();
      setSkillGapData(data);
    } catch (e) {
      console.error(e);
    } finally {
      setAnalyzingGapJobId(null);
    }
  };

  // Send Career Coach Msg
  const sendCoachMessage = async () => {
    if (!coachInput.trim()) return;
    const userMsg = coachInput;
    setCoachMessages(prev => [...prev, { sender: "user", text: userMsg }]);
    setCoachInput("");
    setSendingCoachMsg(true);

    try {
      const res = await fetch("/api/ai/career-guidance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userMessage: userMsg })
      });
      const data = await res.json();
      setCoachMessages(prev => [...prev, { sender: "coach", text: data.answer }]);
    } catch (e) {
      setCoachMessages(prev => [...prev, { sender: "coach", text: "I'm having a small connection issue with my neural networks. But I still recommend focusing on your core JavaScript and Python foundations!" }]);
    } finally {
      setSendingCoachMsg(false);
    }
  };

  // Apply to a job action
  const handleApply = async (job: Job) => {
    setApplyingJobId(job.id);
    try {
      await onApplyJob(job);
      setSelectedJob(null);
      // add standard notify
      setNotifications(prev => [
        { id: String(Date.now()), text: `Successfully applied to ${job.title} at ${job.companyName}!`, time: "Just now", read: false },
        ...prev
      ]);
    } catch (e) {
      console.error(e);
    } finally {
      setApplyingJobId(null);
    }
  };

  // Withdraw wallet cash
  const handleWithdrawFunds = async () => {
    const amt = parseFloat(withdrawAmount);
    if (!amt || amt <= 0 || amt > wallet.balance) return;
    setWithdrawing(true);
    try {
      await onWithdraw(amt);
      setWithdrawSuccess(true);
      setWithdrawAmount("");
      setTimeout(() => setWithdrawSuccess(false), 4000);
    } catch (e) {
      console.error(e);
    } finally {
      setWithdrawing(false);
    }
  };

  // Clock In Simulated Action
  const handleClockInAction = async () => {
    if (!checkingInJob) return;
    setViewfinderActive(true);
    // Simulate biometric wait
    setTimeout(() => {
      setCameraCaptured(true);
      setTimeout(async () => {
        await onClockIn(checkingInJob.id, checkingInJob.title, gpsSimulated);
        setCheckInSuccess(true);
        setViewfinderActive(false);
        setCameraCaptured(false);
        setCheckingInJob(null);
        setTimeout(() => setCheckInSuccess(false), 4000);
      }, 1500);
    }, 1500);
  };

  // Video Interview scheduling
  const startVideoInterview = async (app: Application) => {
    setActiveInterviewApp(app);
    setFetchingQuestions(true);
    setSimulatedVideoConnected(false);
    setUserAnswerSimulated(false);
    setCurrentQuestionIdx(0);
    try {
      const res = await fetch(`/api/ai/interview-practice/${encodeURIComponent(app.jobTitle)}`);
      const data = await res.json();
      setInterviewQuestions(data.questions || []);
    } catch (e) {
      console.error(e);
    } finally {
      setFetchingQuestions(false);
    }
  };

  // SOS activation
  const triggerSOSAlert = async () => {
    setSosActive(true);
    try {
      const res = await fetch("/api/sos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locationName: profile.address, coords: gpsSimulated })
      });
      const data = await res.json();
      setSosBanner(data.message);
    } catch (e) {
      console.error(e);
    }
  };

  // Simulated GPS update
  const randomizeGPS = () => {
    const lat = (28.6273 + (Math.random() - 0.5) * 0.05).toFixed(4);
    const lon = (77.3725 + (Math.random() - 0.5) * 0.05).toFixed(4);
    setGpsSimulated(`${lat}° N, ${lon}° E`);
  };

  // Categories for job filters
  const categories = ["All", "Daily Wage Jobs", "Professional Jobs", "Freelance Jobs"];
  const workTypes = ["All", "One-Day", "Part-Time", "Full-Time", "Freelance", "Contract", "Internship"];

  // Filter local jobs state
  const filteredJobs = jobs.filter(job => {
    const matchCat = selectedCategory === "All" || job.category === selectedCategory;
    const matchType = selectedWorkType === "All" || job.workType === selectedWorkType;
    const matchSearch = job.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                        job.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        job.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        job.requirements.some(r => r.toLowerCase().includes(searchQuery.toLowerCase()));
    
    // Simulate Noida coordinates proximity (deg distance * 111)
    const dy = job.latitude - 28.6273;
    const dx = job.longitude - 77.3725;
    const dist = Math.sqrt(dx*dx + dy*dy) * 111;
    const matchDist = dist <= maxDistance || job.location.includes("Remote");

    return matchCat && matchType && matchSearch && matchDist;
  });

  return (
    <div id="seeker_portal" className="min-h-screen bg-slate-50/50 pb-20 relative">
      {/* Alert SOS banner */}
      {sosActive && (
        <div id="sos_fullscreen_banner" className="fixed inset-0 z-50 bg-red-950/95 text-white flex flex-col justify-center items-center p-6 text-center transition-all">
          <div className="w-24 h-24 bg-red-600 rounded-full flex items-center justify-center animate-ping absolute opacity-20"></div>
          <ShieldAlert className="w-20 h-20 text-red-500 mb-6 animate-bounce" />
          <h1 className="text-3xl font-extrabold tracking-tight text-red-400 mb-2">CRITICAL EMERGERCY SOS LIVE</h1>
          <p className="max-w-md text-slate-300 text-sm mb-6">
            {sosBanner || "Broadcasting live tracking metrics to local safety response networks and emergency contact."}
          </p>
          <div className="bg-red-900/40 p-4 rounded-xl border border-red-500/30 text-xs font-mono text-left max-w-sm mb-8 space-y-2">
            <div><span className="text-red-400 font-bold">Contact Name:</span> {profile.emergencyContactName}</div>
            <div><span className="text-red-400 font-bold">Contact Phone:</span> {profile.emergencyContactPhone}</div>
            <div><span className="text-red-400 font-bold">Current GPS Coordinates:</span> {gpsSimulated}</div>
            <div><span className="text-red-400 font-bold">Status:</span> Ping packets dispatched every 5s</div>
          </div>
          <button 
            id="cancel_sos_btn"
            onClick={() => { setSosActive(false); setSosBanner(null); }}
            className="bg-white text-red-950 px-8 py-3 rounded-full font-bold shadow-lg hover:bg-slate-100 transition-all cursor-pointer text-sm"
          >
            Cancel Emergency SOS (False Alarm)
          </button>
        </div>
      )}

      {/* Primary header */}
      <header className="bg-[#FDFCFB] text-[#1A1A1A] border-b border-[#1A1A1A]/10 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="space-y-0.5">
              <h1 className="text-3xl font-serif font-black tracking-tighter leading-none italic uppercase text-[#1A1A1A]">QuickWork</h1>
              <p className="text-[9px] tracking-[0.22em] font-bold text-[#1A1A1A]/50 uppercase font-mono">AI-POWERED EMPLOYMENT GRID</p>
            </div>
            {profile.govIdVerified && (
              <span className="bg-[#FF5C00]/10 text-[#FF5C00] text-[9px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full border border-[#FF5C00]/25 flex items-center gap-1">
                <CheckCircle className="w-3 h-3" /> VERIFIED SEEKER
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden md:block">
              <div className="text-xs font-serif font-bold text-[#1A1A1A] italic">Welcome, {profile.fullName}</div>
              <div className="text-[10px] font-mono text-[#1A1A1A]/60 uppercase tracking-wider">Reliability: {profile.reliabilityScore}%</div>
            </div>
            <img src={profile.photoUrl} alt={profile.fullName} className="w-9 h-9 rounded-full border border-[#1A1A1A]/20 object-cover" />
          </div>
        </div>
      </header>

      {/* Notifications bar */}
      <div className="bg-[#F5F2EE]/80 border-b border-[#1A1A1A]/10 py-2.5">
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center text-[10px] font-mono tracking-wider text-[#1A1A1A]/80 gap-4 overflow-x-auto whitespace-nowrap">
          <div className="flex items-center gap-2">
            <Bell className="w-3.5 h-3.5 text-[#FF5C00] shrink-0" />
            <span className="font-bold text-[#1A1A1A]">ALERT GRID:</span>
            <span className="text-[#1A1A1A]/70 italic truncate">{notifications[0]?.text || "No new alerts"}</span>
          </div>
          <button 
            onClick={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
            className="text-[#FF5C00] hover:underline font-bold text-[9px] tracking-widest uppercase cursor-pointer"
          >
            Dismiss All
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 mt-8">
        {/* Navigation Tabs */}
        <div id="seeker_nav_tabs" className="flex border-b border-[#1A1A1A]/10 gap-1 overflow-x-auto mb-8 bg-[#FDFCFB]">
          <button
            onClick={() => setActiveTab("jobs")}
            className={`flex items-center gap-2 px-6 py-3 text-[10px] font-bold tracking-widest uppercase transition-all shrink-0 cursor-pointer border-b-2 ${
              activeTab === "jobs"
                ? "border-[#FF5C00] text-[#1A1A1A]"
                : "border-transparent text-[#1A1A1A]/40 hover:text-[#1A1A1A] hover:border-[#1A1A1A]/20"
            }`}
          >
            <Search className="w-3.5 h-3.5" /> Opportunities
          </button>
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`flex items-center gap-2 px-6 py-3 text-[10px] font-bold tracking-widest uppercase transition-all shrink-0 cursor-pointer border-b-2 ${
              activeTab === "dashboard"
                ? "border-[#FF5C00] text-[#1A1A1A]"
                : "border-transparent text-[#1A1A1A]/40 hover:text-[#1A1A1A] hover:border-[#1A1A1A]/20"
            }`}
          >
            <Clock className="w-3.5 h-3.5" /> Worker Hub
          </button>
          <button
            onClick={() => setActiveTab("ai-coach")}
            className={`flex items-center gap-2 px-6 py-3 text-[10px] font-bold tracking-widest uppercase transition-all shrink-0 cursor-pointer border-b-2 ${
              activeTab === "ai-coach"
                ? "border-[#FF5C00] text-[#1A1A1A]"
                : "border-transparent text-[#1A1A1A]/40 hover:text-[#1A1A1A] hover:border-[#1A1A1A]/20"
            }`}
          >
            <Brain className="w-3.5 h-3.5" /> Career Coach
          </button>
          <button
            onClick={() => setActiveTab("profile")}
            className={`flex items-center gap-2 px-6 py-3 text-[10px] font-bold tracking-widest uppercase transition-all shrink-0 cursor-pointer border-b-2 ${
              activeTab === "profile"
                ? "border-[#FF5C00] text-[#1A1A1A]"
                : "border-transparent text-[#1A1A1A]/40 hover:text-[#1A1A1A] hover:border-[#1A1A1A]/20"
            }`}
          >
            <User className="w-3.5 h-3.5" /> Skill Profile
          </button>
        </div>

        {/* TAB 1: SMART JOB EXPLORATION */}
        {activeTab === "jobs" && (
          <div id="job_tab_container">
            {/* Filter Section */}
            <div className="bg-white p-6 border border-[#1A1A1A]/10 mb-8">
              <h2 className="text-md font-serif font-bold uppercase tracking-wider text-[#1A1A1A] mb-4 flex items-center gap-2">
                <Filter className="w-4 h-4 text-[#FF5C00]" /> Filter Match Matrices
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-5 items-end">
                {/* Search Text */}
                <div className="relative">
                  <label className="text-[10px] font-bold text-[#1A1A1A]/50 tracking-wider uppercase mb-1.5 block">Keywords / Company</label>
                  <Search className="absolute left-3 bottom-3 w-4 h-4 text-[#1A1A1A]/30" />
                  <input
                    type="text"
                    placeholder="Search roles, e.g. Kitchen"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-[#FDFCFB] border border-[#1A1A1A]/15 rounded-none py-2 pl-9 pr-4 text-sm focus:outline-hidden focus:border-[#FF5C00] text-[#1A1A1A]"
                  />
                </div>

                {/* Categories */}
                <div>
                  <label className="text-[10px] font-bold text-[#1A1A1A]/50 tracking-wider uppercase mb-1.5 block">Category</label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full bg-[#FDFCFB] border border-[#1A1A1A]/15 rounded-none py-2 px-3 text-sm focus:outline-hidden focus:border-[#FF5C00] text-[#1A1A1A]"
                  >
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                {/* Work Type */}
                <div>
                  <label className="text-[10px] font-bold text-[#1A1A1A]/50 tracking-wider uppercase mb-1.5 block">Job Type</label>
                  <select
                    value={selectedWorkType}
                    onChange={(e) => setSelectedWorkType(e.target.value)}
                    className="w-full bg-[#FDFCFB] border border-[#1A1A1A]/15 rounded-none py-2 px-3 text-sm focus:outline-hidden focus:border-[#FF5C00] text-[#1A1A1A]"
                  >
                    {workTypes.map(wt => <option key={wt} value={wt}>{wt}</option>)}
                  </select>
                </div>

                {/* Smart Proximity distance slider */}
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-[10px] font-bold text-[#1A1A1A]/50 tracking-wider uppercase">Distance Radius</label>
                    <span className="text-[10px] font-mono text-[#FF5C00] font-bold bg-[#FF5C00]/5 px-2 py-0.5 border border-[#FF5C00]/15">{maxDistance} km</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min="1"
                      max="50"
                      value={maxDistance}
                      onChange={(e) => setMaxDistance(Number(e.target.value))}
                      className="w-full h-1 bg-[#1A1A1A]/10 appearance-none cursor-pointer accent-[#FF5C00]"
                    />
                    <button 
                      onClick={randomizeGPS}
                      className="text-[9px] bg-[#1A1A1A] hover:bg-opacity-95 text-white px-3 py-1.5 shrink-0 font-bold tracking-widest uppercase cursor-pointer"
                      title="Simulate walking / changing current location"
                    >
                      Relocate
                    </button>
                  </div>
                </div>
              </div>

              {/* Proximity Location Tag */}
              <div className="mt-4 text-[10px] text-[#1A1A1A]/60 flex items-center gap-1.5 border-t border-[#1A1A1A]/10 pt-3 font-mono tracking-wide">
                <MapPin className="w-3.5 h-3.5 text-[#FF5C00]" />
                <span>ACTIVE SEEKER GPS METRIC: <strong className="text-[#1A1A1A]">{gpsSimulated}</strong> (Sector 62, Noida HUB)</span>
              </div>
            </div>

            {/* Job feed list */}
            <div id="job_feed" className="space-y-4">
              <div className="flex justify-between items-center mb-1">
                <h3 className="text-sm font-semibold text-slate-800">
                  Showing {filteredJobs.length} available opportunities
                </h3>
                <span className="text-xs text-slate-500 font-mono">Real-time matching AI active</span>
              </div>

              {filteredJobs.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500 shadow-xs">
                  <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <p className="font-semibold text-slate-700">No jobs match your current filters.</p>
                  <p className="text-xs text-slate-400 mt-1">Try expanding your distance radius or clearing key tags.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredJobs.map(job => {
                    // Match score simulator logic based on skills
                    const matchingSkillsCount = job.requirements.filter(r => 
                      profile.skills.some(s => s.toLowerCase().includes(r.toLowerCase()))
                    ).length;
                    const matchPercent = Math.min(100, Math.round((matchingSkillsCount / job.requirements.length) * 100 + (job.location.includes("Remote") ? 10 : 5)));
                    const isApplied = applications.some(a => a.jobId === job.id);

                    return (
                      <div 
                        key={job.id} 
                        id={`job_card_${job.id}`}
                        className="bg-white border border-[#1A1A1A]/10 p-6 hover:border-[#FF5C00] transition-all flex flex-col justify-between"
                      >
                        <div>
                          {/* Top metadata */}
                          <div className="flex justify-between items-start gap-2 mb-4">
                            <div className="flex items-center gap-3">
                              <img src={job.companyLogo} alt={job.companyName} className="w-10 h-10 border border-[#1A1A1A]/10 object-cover" />
                              <div>
                                <h4 className="font-serif italic font-bold text-[#1A1A1A] text-base hover:text-[#FF5C00] cursor-pointer leading-tight">{job.title}</h4>
                                <p className="text-[10px] text-[#1A1A1A]/50 tracking-wider uppercase font-bold">{job.companyName}</p>
                              </div>
                            </div>

                            {/* Match score Badge */}
                            <div className="text-right shrink-0">
                              <div className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 ${
                                matchPercent >= 85 
                                  ? "bg-[#FF5C00]/10 text-[#FF5C00] border border-[#FF5C00]/25" 
                                  : "bg-[#1A1A1A]/5 text-[#1A1A1A]/70 border border-[#1A1A1A]/10"
                              }`}>
                                {matchPercent}% Match
                              </div>
                              <span className="text-[8px] text-[#1A1A1A]/40 block mt-1 font-mono uppercase tracking-widest">AI Ranked</span>
                            </div>
                          </div>

                          {/* Wage, WorkType, and proximity tags */}
                          <div className="flex flex-wrap gap-1.5 mb-4">
                            <span className="bg-[#F5F2EE] text-[#1A1A1A]/80 text-[9px] font-bold tracking-wider uppercase px-2.5 py-1">
                              Rs. {job.salary.toLocaleString()} / {job.salaryPeriod}
                            </span>
                            <span className="bg-[#FF5C00]/5 text-[#FF5C00] text-[9px] font-bold tracking-wider uppercase px-2.5 py-1 border border-[#FF5C00]/10">
                              {job.workType}
                            </span>
                            <span className="bg-[#F5F2EE] text-[#1A1A1A]/80 text-[9px] font-bold tracking-wider uppercase px-2.5 py-1">
                              {job.workingHours}
                            </span>
                          </div>

                          {/* Description short excerpt */}
                          <p className="text-xs text-[#1A1A1A]/70 line-clamp-2 mb-5 font-sans leading-relaxed">
                            {job.description}
                          </p>

                          {/* Required skills block */}
                          <div className="mb-5">
                            <span className="text-[9px] font-bold text-[#1A1A1A]/40 block mb-2 tracking-widest uppercase">Required Qualifications</span>
                            <div className="flex flex-wrap gap-1">
                              {job.requirements.map(req => {
                                const hasSkill = profile.skills.some(s => s.toLowerCase().includes(req.toLowerCase()));
                                return (
                                  <span key={req} className={`text-[9px] px-2 py-0.5 tracking-wider font-bold uppercase border ${
                                    hasSkill 
                                      ? "bg-green-50 text-green-700 border-green-200/50" 
                                      : "bg-[#1A1A1A]/5 text-[#1A1A1A]/40 border-transparent"
                                  }`}>
                                    {hasSkill ? "✔" : "✘"} {req}
                                  </span>
                                );
                              })}
                            </div>
                          </div>
                        </div>

                        {/* Bottom action bar */}
                        <div className="border-t border-[#1A1A1A]/10 pt-4 flex gap-2 justify-between items-center">
                          <button 
                            onClick={() => analyzeSkillGap(job.id)}
                            className="text-[10px] text-[#FF5C00] hover:text-[#FF5C00]/80 font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                          >
                            <Brain className="w-3.5 h-3.5" /> Gap Analysis
                          </button>

                          <div className="flex gap-2">
                            <button
                              onClick={() => setSelectedJob(job)}
                              className="bg-[#F5F2EE] hover:bg-[#1A1A1A]/10 text-[#1A1A1A] text-[10px] font-bold px-3 py-1.5 uppercase tracking-widest transition-all cursor-pointer"
                            >
                              Details
                            </button>
                            <button
                              disabled={isApplied || applyingJobId === job.id}
                              onClick={() => handleApply(job)}
                              className={`text-[10px] font-bold px-4 py-1.5 uppercase tracking-widest transition-all cursor-pointer ${
                                isApplied
                                  ? "bg-green-50 text-green-700 border border-green-200 cursor-not-allowed"
                                  : "bg-[#1A1A1A] hover:bg-opacity-90 text-white shadow-xs"
                              }`}
                            >
                              {applyingJobId === job.id ? (
                                <span className="animate-pulse">Applying...</span>
                              ) : isApplied ? (
                                "Applied"
                              ) : (
                                "Quick Apply"
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: WORKER DASHBOARD & HUB */}
        {activeTab === "dashboard" && (
          <div id="worker_dashboard_container" className="space-y-6">
            {/* Top row stats cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
                <div className="bg-green-100 p-3 rounded-xl text-green-700">
                  <Wallet className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-500 block">UPI Wallet Balance</span>
                  <span className="text-xl font-bold text-slate-800">Rs. {wallet.balance.toLocaleString()}</span>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
                <div className="bg-indigo-100 p-3 rounded-xl text-indigo-700">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-500 block">Total Gigs Completed</span>
                  <span className="text-xl font-bold text-slate-800">{profile.completedJobsCount}</span>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
                <div className="bg-amber-100 p-3 rounded-xl text-amber-700">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-500 block">Reliability Score</span>
                  <span className="text-xl font-bold text-slate-800">{profile.reliabilityScore}%</span>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
                <div className="bg-pink-100 p-3 rounded-xl text-pink-700">
                  <Star className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-500 block">Overall Rating</span>
                  <span className="text-xl font-bold text-slate-800">{profile.rating} / 5.0</span>
                </div>
              </div>
            </div>

            {/* Wallet Cashout & History and GPS Biometric check-in */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column: Wallet cashout */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Wallet className="w-4 h-4 text-indigo-600" /> Digital Wallet & Payouts
                </h3>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-center">
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">AVAILABLE FOR WITHDRAWAL</p>
                  <p className="text-2xl font-extrabold text-slate-900 mt-1">Rs. {wallet.balance.toLocaleString()}</p>
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">Linked UPI ID: {profile.bankDetails.upiId}</p>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500">Withdraw Amount (Rs.)</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                    <input
                      type="number"
                      placeholder="Enter amount to cash out"
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-9 pr-4 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                {withdrawSuccess && (
                  <div className="bg-green-50 border border-green-200 text-green-700 p-3 rounded-lg text-xs font-semibold">
                    🎉 Payout transfer of Rs. {(parseFloat(withdrawAmount) || 0).toLocaleString()} to {profile.bankDetails.upiId} was completed instantly!
                  </div>
                )}

                <button
                  disabled={withdrawing || !withdrawAmount || parseFloat(withdrawAmount) <= 0 || parseFloat(withdrawAmount) > wallet.balance}
                  onClick={handleWithdrawFunds}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 text-white font-bold py-2.5 rounded-xl transition-all cursor-pointer text-xs"
                >
                  {withdrawing ? "Transferring..." : "Withdraw via UPI Instant Payout"}
                </button>

                <div>
                  <span className="text-xs font-bold text-slate-700 block mb-2">Recent Transactions</span>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {wallet.transactions.map(t => (
                      <div key={t.id} className="flex justify-between items-center text-xs p-2 bg-slate-50 rounded-lg border border-slate-100">
                        <div>
                          <p className="font-semibold text-slate-700">{t.description}</p>
                          <p className="text-[9px] text-slate-400 font-mono">{t.date}</p>
                        </div>
                        <span className={`font-mono font-bold ${t.type === "deposit" ? "text-green-600" : "text-red-500"}`}>
                          {t.type === "deposit" ? "+" : "-"} Rs. {t.amount}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Middle Column: Attendance and Daily Duty Manager */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
                    <Clock className="w-4 h-4 text-indigo-600" /> Attendance check-in (GPS + biometric)
                  </h3>

                  {checkInSuccess && (
                    <div className="bg-green-50 border border-green-200 text-green-700 p-3 rounded-lg text-xs font-semibold mb-3">
                      ✓ Aadhaar Biometric face check matched. Checked-in securely!
                    </div>
                  )}

                  {/* Pending attendance list */}
                  <span className="text-xs font-bold text-slate-600 block mb-2">Active Shifts Today</span>
                  
                  {/* Filter jobs suitable for attendance checkin */}
                  <div className="space-y-3">
                    {jobs.slice(0, 2).map(job => {
                      const isCheckedIn = attendance.find(a => a.jobId === job.id && a.status === "checked_in");
                      const isCompletedToday = attendance.find(a => a.jobId === job.id && a.status === "present");

                      return (
                        <div key={job.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <h4 className="text-xs font-bold text-slate-800">{job.title}</h4>
                              <p className="text-[10px] text-slate-400">{job.companyName}</p>
                            </div>
                            <span className="text-[9px] text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full font-semibold font-mono">{job.workType}</span>
                          </div>

                          <div className="text-[10px] text-slate-500 space-y-1 mb-3">
                            <p>🕐 Shift Hours: {job.workingHours}</p>
                            <p>📍 Location check-radius: Noida Center</p>
                          </div>

                          {isCheckedIn ? (
                            <button
                              onClick={() => onClockOut(isCheckedIn.id)}
                              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-1.5 rounded-lg text-xs transition-all cursor-pointer"
                            >
                              Clock-Out (End Shift)
                            </button>
                          ) : isCompletedToday ? (
                            <span className="block text-center text-[10px] text-green-700 bg-green-100 py-1.5 rounded-lg font-semibold">
                              ✓ Duty Completed Today ({isCompletedToday.checkIn} - {isCompletedToday.checkOut})
                            </span>
                          ) : (
                            <button
                              onClick={() => setCheckingInJob(job)}
                              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-1.5 rounded-lg text-xs transition-all cursor-pointer flex items-center justify-center gap-1"
                            >
                              <Camera className="w-3.5 h-3.5" /> Start Shift Check-In
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100">
                  <span className="text-[10px] text-slate-400 block font-bold uppercase mb-2">HISTORICAL SHEETS</span>
                  <div className="space-y-1.5 max-h-36 overflow-y-auto">
                    {attendance.map(a => (
                      <div key={a.id} className="flex justify-between items-center text-[11px] p-2 bg-slate-50 rounded border border-slate-100">
                        <div>
                          <p className="font-semibold text-slate-700">{a.jobTitle}</p>
                          <p className="text-[9px] text-slate-400 font-mono">{a.date}</p>
                        </div>
                        <div className="text-right">
                          <span className="bg-green-100 text-green-700 font-semibold px-1.5 py-0.5 rounded text-[9px]">{a.status === "checked_in" ? "ACTIVE" : "PRESENT"}</span>
                          <p className="text-[9px] text-slate-400 font-mono mt-0.5">{a.checkIn} {a.checkOut ? `- ${a.checkOut}` : ""}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Applications Timeline */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
                  <FileText className="w-4 h-4 text-indigo-600" /> Active Job Applications
                </h3>

                <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                  {applications.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-6">You have not submitted any applications yet.</p>
                  ) : (
                    applications.map(app => (
                      <div key={app.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="text-xs font-bold text-slate-800">{app.jobTitle}</h4>
                            <p className="text-[10px] text-slate-500 font-medium">{app.companyName}</p>
                          </div>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            app.status === "interview_scheduled" 
                              ? "bg-amber-100 text-amber-800" 
                              : app.status === "selected" 
                              ? "bg-green-100 text-green-800" 
                              : app.status === "rejected"
                              ? "bg-red-50 text-red-700"
                              : "bg-blue-50 text-blue-700"
                          }`}>
                            {app.status === "interview_scheduled" ? "Interview Set" : app.status}
                          </span>
                        </div>

                        <div className="flex justify-between items-center border-t border-slate-100 pt-2 text-[10px] text-slate-500">
                          <span>Applied: {app.appliedDate}</span>
                          <span className="font-semibold text-indigo-600">Match score: {app.matchScore}%</span>
                        </div>

                        {app.status === "interview_scheduled" && (
                          <button
                            onClick={() => startVideoInterview(app)}
                            className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-1.5 rounded-lg text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5 mt-2"
                          >
                            <Video className="w-3.5 h-3.5" /> Launch Video Interview Room
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: AI COACH & CAREER LAB */}
        {activeTab === "ai-coach" && (
          <div id="ai_coach_container" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column: Interactive chat */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between col-span-2 h-[550px]">
              <div>
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Brain className="w-4 h-4 text-indigo-600" /> Interactive Career Guidance Counselor
                </h3>

                <div id="chat_messages_scroll" className="space-y-4 max-h-[380px] overflow-y-auto pr-2 mt-4">
                  {coachMessages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                      <div className={`p-4 rounded-2xl max-w-lg text-xs shadow-xs leading-relaxed ${
                        msg.sender === "user" 
                          ? "bg-slate-900 text-white rounded-br-none" 
                          : "bg-slate-100 text-slate-800 rounded-bl-none border border-slate-200"
                      }`}>
                        <div className="flex items-center gap-1.5 mb-1.5 text-[9px] font-bold text-indigo-400 uppercase tracking-wide">
                          {msg.sender === "user" ? <User className="w-3 h-3" /> : <Sparkles className="w-3 h-3 text-indigo-600" />}
                          {msg.sender === "user" ? "You" : "QuickWork AI Coach"}
                        </div>
                        <div className="space-y-2">
                          <ReactMarkdown>{msg.text}</ReactMarkdown>
                        </div>
                      </div>
                    </div>
                  ))}
                  {sendingCoachMsg && (
                    <div className="flex justify-start">
                      <div className="p-3 bg-slate-100 text-slate-500 rounded-2xl text-xs flex items-center gap-2 animate-pulse">
                        <Sparkles className="w-4 h-4 animate-spin text-indigo-600" /> Thinking of specific industry roadmap...
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Input box */}
              <div className="border-t border-slate-100 pt-3 flex gap-2">
                <input
                  type="text"
                  placeholder="Ask about high-paying jobs, skills training, or career transition roadmaps"
                  value={coachInput}
                  onChange={(e) => setCoachInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && sendCoachMessage()}
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  onClick={sendCoachMessage}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white p-2.5 rounded-xl cursor-pointer transition-all"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Right Column: AI salary prediction & Trending tools */}
            <div className="space-y-6">
              {/* Salary predictor card */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
                  <DollarSign className="w-4 h-4 text-indigo-600" /> AI Salary & Demand Predictor
                </h3>

                {salaryPrediction ? (
                  <div className="space-y-3">
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <span className="text-[10px] text-slate-400 font-bold block uppercase">PREDICTED MONTHLY SALARY</span>
                      <p className="text-lg font-bold text-indigo-700 mt-1">{salaryPrediction.estimatedRange}</p>
                      
                      <span className="text-[10px] text-slate-400 font-bold block uppercase mt-2">HOURLY GIG VALUATION</span>
                      <p className="text-sm font-semibold text-slate-800 mt-0.5">{salaryPrediction.hourlyRate}</p>
                      
                      <span className="text-[10px] text-slate-400 font-bold block uppercase mt-2">REGIONAL DEMAND</span>
                      <span className="inline-block mt-1 bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                        {salaryPrediction.marketDemand}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold text-slate-400">VALUATION DRIVERS</span>
                      {salaryPrediction.keyFactors.map((f, idx) => (
                        <p key={idx} className="text-[11px] text-slate-600 flex items-start gap-1">
                          <ChevronRight className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
                          <span>{f}</span>
                        </p>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <p className="text-xs text-slate-400 mb-3">Predict exact earnings based on skills, education & Noida location.</p>
                    <button
                      onClick={getSalaryPrediction}
                      className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2 px-4 rounded-xl transition-all cursor-pointer"
                    >
                      {fetchingSalary ? "Running calculation..." : "Get AI Salary Valuation"}
                    </button>
                  </div>
                )}
              </div>

              {/* Recommended trending skill badges */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Award className="w-4 h-4 text-indigo-600" /> Career Gamification & Badges
                </h3>
                <p className="text-xs text-slate-500">Unlocking achievement badges displays them as credentials on your profile, raising matching scores by up to 25%.</p>
                
                <div className="space-y-3">
                  <div className="flex gap-3 items-start">
                    <span className="text-2xl">🏆</span>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">Reliable Veteran</h4>
                      <p className="text-[10px] text-slate-400">Awarded for 10+ completed jobs with &gt;95% punctuality. (UNLOCKED)</p>
                    </div>
                  </div>

                  <div className="flex gap-3 items-start">
                    <span className="text-2xl text-slate-300">🎓</span>
                    <div>
                      <h4 className="text-xs font-bold text-slate-400">Prompt Specialist</h4>
                      <p className="text-[10px] text-slate-400">Complete the LLM prompting certification test. (LOCKED)</p>
                    </div>
                  </div>

                  <div className="flex gap-3 items-start">
                    <span className="text-2xl text-slate-300 text-indigo-300">🛡️</span>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">Verified Citizen</h4>
                      <p className="text-[10px] text-slate-400">Activate biometric government Aadhaar/ID check. (UNLOCKED)</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: MY DIGITAL SKILL PROFILE */}
        {activeTab === "profile" && (
          <div id="profile_tab_container" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Edit profile form */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 col-span-2">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
                <User className="w-4 h-4 text-indigo-600" /> Digital Employment Bio & Profile
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Full Name</label>
                  <input
                    type="text"
                    value={profile.fullName}
                    onChange={(e) => onUpdateProfile({ fullName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={profile.phone}
                    onChange={(e) => onUpdateProfile({ phone: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Education Level</label>
                  <input
                    type="text"
                    value={profile.education}
                    onChange={(e) => onUpdateProfile({ education: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Registered Address (Noida)</label>
                  <input
                    type="text"
                    value={profile.address}
                    onChange={(e) => onUpdateProfile({ address: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="col-span-2">
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Core Work Experience Details</label>
                  <textarea
                    rows={3}
                    value={profile.experienceDetails}
                    onChange={(e) => onUpdateProfile({ experienceDetails: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="col-span-2">
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Skills (Comma-separated)</label>
                  <input
                    type="text"
                    value={profile.skills.join(", ")}
                    onChange={(e) => onUpdateProfile({ skills: e.target.value.split(",").map(s => s.trim()) })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Ex: React.js, Python, CSS, Excel, Delivery, Housekeeping</p>
                </div>
              </div>

              {/* Bank UPI info */}
              <div className="border-t border-slate-100 pt-4 space-y-3">
                <span className="text-xs font-bold text-slate-700 block">Bank Accounts & Instant UPI Settings</span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-500 block mb-1">Instant UPI ID</label>
                    <input
                      type="text"
                      value={profile.bankDetails.upiId}
                      onChange={(e) => onUpdateProfile({ bankDetails: { ...profile.bankDetails, upiId: e.target.value } })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-500 block mb-1">Emergency Contact Number</label>
                    <input
                      type="text"
                      value={profile.emergencyContactPhone}
                      onChange={(e) => onUpdateProfile({ emergencyContactPhone: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right: AI Resume builder */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
                <Sparkles className="w-4 h-4 text-indigo-600" /> AI Resume & Biodata Generator
              </h3>
              <p className="text-xs text-slate-500">QuickWork automatically fetches your skills, rating history, and reliable job completion credentials to draft a highly professional PDF/Markdown Resume.</p>

              {resumeMarkdown ? (
                <div className="space-y-3">
                  <div className="border border-slate-200 bg-slate-50 p-4 rounded-xl text-[11px] h-96 overflow-y-auto font-mono text-slate-700 leading-relaxed whitespace-pre-wrap">
                    {resumeMarkdown}
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => {
                        const blob = new Blob([resumeMarkdown], { type: "text/plain" });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement("a");
                        a.href = url;
                        a.download = `${profile.fullName.replace(" ", "_")}_Resume.md`;
                        a.click();
                      }}
                      className="flex-1 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2 rounded-xl text-center transition-all cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" /> Download MD File
                    </button>
                    <button 
                      onClick={() => setResumeMarkdown("")}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold py-2 px-3 rounded-xl cursor-pointer"
                    >
                      Re-Draft
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={generateResume}
                  disabled={generatingResume}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-bold py-2.5 rounded-xl text-xs transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4 animate-pulse" />
                  {generatingResume ? "Drafting resume with Gemini..." : "Generate Pro Resume Now"}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* FLOAT-ACTION SOS ALARM WIDGET */}
      <div className="fixed bottom-4 right-4 z-40">
        <button
          onClick={triggerSOSAlert}
          className="bg-red-600 hover:bg-red-700 text-white p-4 rounded-full shadow-2xl transition-all hover:scale-110 active:scale-95 border-4 border-white cursor-pointer flex items-center justify-center gap-2"
          title="Workers Safety SOS. Instant click notifies authorities and contacts"
        >
          <ShieldAlert className="w-6 h-6 animate-pulse" />
          <span className="text-xs font-bold font-mono tracking-wider pr-1">SOS SAFE</span>
        </button>
      </div>

      {/* ==========================================
          MODALS & OVERLAYS
         ========================================== */}

      {/* 1. Job details Modal */}
      {selectedJob && (
        <div className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex justify-between items-start border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <img src={selectedJob.companyLogo} alt={selectedJob.companyName} className="w-12 h-12 rounded-xl object-cover border border-slate-100" />
                <div>
                  <h3 className="text-base font-bold text-slate-800">{selectedJob.title}</h3>
                  <p className="text-xs text-slate-500 font-medium">{selectedJob.companyName}</p>
                </div>
              </div>
              <button onClick={() => setSelectedJob(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-1.5">
                <p><strong className="text-slate-500">Wage / Salary:</strong> Rs. {selectedJob.salary.toLocaleString()} / {selectedJob.salaryPeriod}</p>
                <p><strong className="text-slate-500">Working Hours:</strong> {selectedJob.workingHours}</p>
                <p><strong className="text-slate-500">Work Model:</strong> {selectedJob.workType}</p>
                <p><strong className="text-slate-500">Proximity Range:</strong> 3.2 km (Sector 62 area)</p>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-1.5">
                <p><strong className="text-slate-500">GPS Address:</strong> {selectedJob.location}</p>
                <p><strong className="text-slate-500">Posted on:</strong> {selectedJob.postedDate}</p>
                <p><strong className="text-slate-500">Employer Category:</strong> IT / Services Sector</p>
                <p><strong className="text-slate-500">Safety Rating:</strong> Verified Employer (5 ★)</p>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-700 block">Job Role Description</span>
              <p className="text-xs text-slate-600 leading-relaxed bg-slate-50/50 p-3 rounded-xl border border-slate-100">
                {selectedJob.description}
              </p>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-700 block">Core Requirements</span>
              <ul className="text-xs text-slate-600 list-disc list-inside space-y-1 pl-1">
                {selectedJob.requirements.map((r, i) => <li key={i}>{r}</li>)}
              </ul>
            </div>

            <div className="flex gap-3 justify-end border-t border-slate-100 pt-4">
              <button
                onClick={() => { setSelectedJob(null); analyzeSkillGap(selectedJob.id); }}
                className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold px-4 py-2 rounded-xl text-xs transition-all cursor-pointer flex items-center gap-1"
              >
                <Brain className="w-4 h-4" /> Analyse AI Skill Gap
              </button>

              <button
                onClick={() => handleApply(selectedJob)}
                disabled={applyingJobId === selectedJob.id || applications.some(a => a.jobId === selectedJob.id)}
                className="bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 text-white font-bold px-6 py-2 rounded-xl text-xs transition-all cursor-pointer"
              >
                {applications.some(a => a.jobId === selectedJob.id) ? "Applied" : "Submit Quick Application"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Skill Gap Overlay modal */}
      {analyzingGapJobId && (
        <div className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-md w-full p-6 text-center space-y-4">
            <Sparkles className="w-12 h-12 text-indigo-600 mx-auto animate-spin" />
            <h3 className="text-sm font-bold text-slate-800">Reviewing Profile against Job Description</h3>
            <p className="text-xs text-slate-500">Gemini model is scanning requirements, checking missing libraries, and compiling real online course resources...</p>
          </div>
        </div>
      )}

      {skillGapData && (
        <div className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex justify-between items-start border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-600 animate-pulse" />
                <h3 className="text-sm font-bold text-slate-800">AI Skill Gap Analysis</h3>
              </div>
              <button onClick={() => setSkillGapData(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex justify-between items-center bg-indigo-50 p-4 rounded-2xl border border-indigo-100 text-indigo-900">
              <span className="text-xs font-bold">Qualification Match Probability</span>
              <span className="text-lg font-extrabold">{skillGapData.matchPercentage}% Score</span>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-700 block">Required Skills Missing on Profile</span>
              {skillGapData.missingSkills.length === 0 ? (
                <p className="text-xs text-green-700 font-semibold bg-green-50 p-2 rounded-lg">✓ Perfect match! You possess all required technologies for this listing.</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {skillGapData.missingSkills.map((s, idx) => (
                    <span key={idx} className="bg-red-50 text-red-700 border border-red-100 font-semibold text-[10px] px-2.5 py-1 rounded-full">{s}</span>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-700 block flex items-center gap-1">
                <BookOpen className="w-4 h-4 text-indigo-600" /> Recommended Online Courses & Certifications
              </span>
              <div className="space-y-2">
                {skillGapData.recommendedCourses.map((c, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex justify-between items-center text-xs">
                    <div>
                      <p className="font-bold text-slate-800">{c.title}</p>
                      <p className="text-[10px] text-slate-400">{c.provider} • Duration: {c.duration}</p>
                    </div>
                    <a 
                      href={c.link} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-3 py-1 rounded-lg shrink-0"
                    >
                      Study
                    </a>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-700 block">AI Recommended Career Roadmap</span>
              <div className="space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-100">
                {skillGapData.careerRoadmap.map((r, idx) => (
                  <p key={idx} className="text-[11px] text-slate-600 leading-relaxed flex items-start gap-1.5">
                    <ChevronRight className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <span>{r}</span>
                  </p>
                ))}
              </div>
            </div>

            <button
              onClick={() => setSkillGapData(null)}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-xl text-xs cursor-pointer"
            >
              Close Assessment Report
            </button>
          </div>
        </div>
      )}

      {/* 3. Shift Check-In Cam Simulator overlay */}
      {checkingInJob && (
        <div className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-3xl border border-slate-800 text-white max-w-sm w-full p-6 text-center space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <span className="text-xs font-mono font-bold tracking-wider text-indigo-400">BIOMETRIC FACE MATCHING</span>
              <button onClick={() => setCheckingInJob(null)} className="text-slate-400 hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-400">Position your face inside the checkin boundary. Confirming with National Identity database.</p>

            {/* Viewfinder block */}
            <div className="relative w-full aspect-square bg-slate-950 rounded-2xl border-2 border-indigo-500 overflow-hidden flex items-center justify-center">
              {viewfinderActive ? (
                <>
                  <div className="w-48 h-48 border-4 border-dashed border-indigo-400 rounded-full animate-pulse flex items-center justify-center">
                    <span className="text-xs font-bold animate-ping text-indigo-400 font-mono">CAPTURING...</span>
                  </div>
                  {cameraCaptured && (
                    <div className="absolute inset-0 bg-green-500/20 flex items-center justify-center text-green-300 font-bold font-mono text-sm">
                      MATCH SECURE
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center p-4 space-y-2">
                  <Camera className="w-12 h-12 text-indigo-500 mx-auto" />
                  <p className="text-xs text-slate-500">Camera permission authorized</p>
                </div>
              )}
            </div>

            <div className="text-left bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs space-y-1 font-mono">
              <div><span className="text-indigo-400">GPS Coords:</span> {gpsSimulated}</div>
              <div><span className="text-indigo-400">Job Target:</span> {checkingInJob.title}</div>
              <div><span className="text-indigo-400">Aadhaar:</span> XXXX-XXXX-8923</div>
            </div>

            <button
              onClick={handleClockInAction}
              disabled={viewfinderActive}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-800 text-white font-bold py-2.5 rounded-xl text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <QrCode className="w-4 h-4" /> Approve & Clock-In
            </button>
          </div>
        </div>
      )}

      {/* 4. Video Interview Room Simulator */}
      {activeInterviewApp && (
        <div className="fixed inset-0 z-50 bg-slate-950 text-white flex flex-col justify-between">
          {/* Top interview header */}
          <div className="p-4 bg-slate-900 border-b border-slate-800 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <Video className="w-6 h-6 text-indigo-500 animate-pulse" />
              <div>
                <h3 className="text-xs font-bold">Simulated Video Screening Room</h3>
                <p className="text-[10px] text-slate-400">Role: {activeInterviewApp.jobTitle} • {activeInterviewApp.companyName}</p>
              </div>
            </div>
            <button 
              onClick={() => setActiveInterviewApp(null)} 
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
            >
              Leave Room
            </button>
          </div>

          {/* Main conference layouts */}
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 p-6 gap-6 items-center">
            {/* Left: Employer Interviewer Video (Mocked) */}
            <div className="h-full bg-slate-900 rounded-2xl border border-slate-800 flex flex-col justify-between p-4 relative overflow-hidden">
              <span className="absolute top-3 left-3 bg-indigo-600 text-white font-bold text-[9px] px-2 py-0.5 rounded font-mono uppercase">Interviewer Feed</span>
              <div className="flex-1 flex flex-col justify-center items-center text-center p-6 space-y-4">
                <div className="w-24 h-24 bg-indigo-950 rounded-full flex items-center justify-center border-2 border-indigo-500 shadow-xl overflow-hidden">
                  <img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop" alt="Interviewer" className="w-full h-full object-cover" />
                </div>
                <div>
                  <h4 className="font-bold text-sm">Aditi Roy (HR Director)</h4>
                  <p className="text-[10px] text-slate-400">Currently asking standard QuickWork AI-generated screening questions</p>
                </div>
              </div>

              {/* Display Question Box */}
              <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-xl space-y-2 text-left">
                <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider block font-mono">
                  AI Question {currentQuestionIdx + 1} of {interviewQuestions.length || 3}
                </span>
                
                {fetchingQuestions ? (
                  <p className="text-xs text-slate-400 animate-pulse">Drafting questions specifically matched to your React skill card...</p>
                ) : (
                  <>
                    <p className="text-xs font-semibold leading-relaxed">
                      {interviewQuestions[currentQuestionIdx]?.question || "Welcome to the quick video screening! Please start by briefly introducing yourself and describing your experience with modern libraries."}
                    </p>
                    <div className="bg-indigo-950/40 p-2.5 rounded border border-indigo-500/20 text-[10px] text-indigo-300 font-mono">
                      <span className="font-bold">Interviewer Tip / Hint:</span> {interviewQuestions[currentQuestionIdx]?.hint || "Keep it concise under 1 minute. Talk about internships, projects, and specific core skills."}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Right: Seeker feed video (Mocked camera) */}
            <div className="h-full bg-slate-900 rounded-2xl border border-slate-800 flex flex-col justify-between p-4 relative overflow-hidden">
              <span className="absolute top-3 left-3 bg-emerald-600 text-white font-bold text-[9px] px-2 py-0.5 rounded font-mono uppercase">Your Video Feed (Verifiable ID Active)</span>
              
              <div className="flex-1 flex flex-col justify-center items-center text-center p-6 space-y-4">
                <div className="w-24 h-24 bg-slate-950 rounded-full flex items-center justify-center border-2 border-slate-700 shadow-xl overflow-hidden relative">
                  <img src={profile.photoUrl} alt={profile.fullName} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-emerald-500/10 animate-pulse"></div>
                </div>
                <div>
                  <h4 className="font-bold text-sm">{profile.fullName}</h4>
                  <p className="text-[10px] text-slate-400">Microphone input active (simulated 16kHz Little Endian PCM check)</p>
                </div>

                {userAnswerSimulated ? (
                  <div className="bg-emerald-950/50 border border-emerald-500/20 text-emerald-400 text-xs px-4 py-2 rounded-xl font-medium animate-pulse">
                    🎙 Answer audio stream recorded and transcribed successfully!
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setUserAnswerSimulated(true);
                      setTimeout(() => setUserAnswerSimulated(false), 5000);
                    }}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all cursor-pointer"
                  >
                    Start Speaking (Record Answer)
                  </button>
                )}
              </div>

              {/* Navigator controls */}
              <div className="flex gap-2 justify-end border-t border-slate-800 pt-3">
                <button
                  disabled={currentQuestionIdx === 0}
                  onClick={() => { setCurrentQuestionIdx(prev => prev - 1); setUserAnswerSimulated(false); }}
                  className="bg-slate-800 hover:bg-slate-700 disabled:bg-slate-900 text-slate-300 text-xs px-3 py-1.5 rounded-lg cursor-pointer font-bold"
                >
                  Previous Question
                </button>
                <button
                  onClick={() => {
                    if (currentQuestionIdx < interviewQuestions.length - 1) {
                      setCurrentQuestionIdx(prev => prev + 1);
                      setUserAnswerSimulated(false);
                    } else {
                      // end simulation
                      setActiveInterviewApp(null);
                      alert("🎉 Simulated Screen interview completed! Your response transcript was saved on the dashboard under pending employer evaluation.");
                    }
                  }}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs px-4 py-1.5 rounded-lg cursor-pointer font-bold"
                >
                  {currentQuestionIdx === interviewQuestions.length - 1 ? "Finish Interview" : "Next Question"}
                </button>
              </div>
            </div>
          </div>

          {/* Bottom audio controller bar */}
          <div className="p-4 bg-slate-900 border-t border-slate-800 text-center text-xs text-slate-500">
            Powered by QuickWork AI Interview Screener Engine • Port 3000 Secure Socket Active
          </div>
        </div>
      )}
    </div>
  );
}
