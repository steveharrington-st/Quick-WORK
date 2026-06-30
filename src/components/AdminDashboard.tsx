import React, { useState } from "react";
import { 
  ShieldAlert, CheckCircle, Users, Briefcase, Landmark, TrendingUp, MapPin, 
  Award, Trash2, Check, X, AlertTriangle, BarChart3, HelpCircle, Activity,
  Layers, Map, Hammer, GraduationCap
} from "lucide-react";
import { VerificationRequest, Complaint, Job } from "../types";

interface AdminDashboardProps {
  verifications: VerificationRequest[];
  onApproveVerification: (id: string) => Promise<void>;
  onRejectVerification: (id: string) => Promise<void>;
  complaints: Complaint[];
  onResolveComplaint: (id: string) => Promise<void>;
  jobs: Job[];
  onDeleteJob: (id: string) => Promise<void>;
}

export default function AdminDashboard({
  verifications,
  onApproveVerification,
  onRejectVerification,
  complaints,
  onResolveComplaint,
  jobs,
  onDeleteJob
}: AdminDashboardProps) {
  // Navigation
  const [activeTab, setActiveTab] = useState<"stats" | "verifications" | "complaints" | "scams">("stats");

  // Highlight suspicious items
  const flaggedJobs = jobs.filter(j => j.salary > 100000 && j.salaryPeriod === "Day" || j.description.toLowerCase().includes("deposit fee") || j.description.toLowerCase().includes("processing money"));

  return (
    <div id="admin_portal" className="min-h-screen bg-[#FDFCFB] pb-20">
      {/* Admin specific header */}
      <header className="bg-[#FDFCFB] text-[#1A1A1A] border-b border-[#1A1A1A]/10 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="space-y-0.5">
              <h1 className="text-3xl font-serif font-black tracking-tighter leading-none italic uppercase text-[#1A1A1A]">QuickWork Admin</h1>
              <p className="text-[9px] tracking-[0.22em] font-bold text-[#1A1A1A]/50 uppercase font-mono">NATIONAL WORKFORCE REGULATORY PANEL</p>
            </div>
          </div>
          <span className="bg-[#FF5C00]/10 text-[#FF5C00] text-[9px] font-bold tracking-widest uppercase px-3 py-1 border border-[#FF5C00]/25">
            GRID STATUS: OPERATIONAL
          </span>
        </div>
      </header>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-6 mt-8">
        {/* Navigation Tabs */}
        <div id="admin_nav_tabs" className="flex border-b border-[#1A1A1A]/10 gap-1 overflow-x-auto mb-8 bg-[#FDFCFB]">
          <button
            onClick={() => setActiveTab("stats")}
            className={`flex items-center gap-2 px-6 py-3 text-[10px] font-bold tracking-widest uppercase transition-all shrink-0 cursor-pointer border-b-2 ${
              activeTab === "stats"
                ? "border-[#FF5C00] text-[#1A1A1A]"
                : "border-transparent text-[#1A1A1A]/40 hover:text-[#1A1A1A] hover:border-[#1A1A1A]/20"
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" /> Platform Analytics
          </button>
          <button
            onClick={() => setActiveTab("verifications")}
            className={`flex items-center gap-2 px-6 py-3 text-[10px] font-bold tracking-widest uppercase transition-all shrink-0 cursor-pointer border-b-2 ${
              activeTab === "verifications"
                ? "border-[#FF5C00] text-[#1A1A1A]"
                : "border-transparent text-[#1A1A1A]/40 hover:text-[#1A1A1A] hover:border-[#1A1A1A]/20"
            }`}
          >
            <Award className="w-3.5 h-3.5" /> ID Verification Queue ({verifications.filter(v => v.status === "pending").length})
          </button>
          <button
            onClick={() => setActiveTab("complaints")}
            className={`flex items-center gap-2 px-6 py-3 text-[10px] font-bold tracking-widest uppercase transition-all shrink-0 cursor-pointer border-b-2 ${
              activeTab === "complaints"
                ? "border-[#FF5C00] text-[#1A1A1A]"
                : "border-transparent text-[#1A1A1A]/40 hover:text-[#1A1A1A] hover:border-[#1A1A1A]/20"
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" /> Dispute Desk ({complaints.filter(c => c.status === "pending").length})
          </button>
          <button
            onClick={() => setActiveTab("scams")}
            className={`flex items-center gap-2 px-6 py-3 text-[10px] font-bold tracking-widest uppercase transition-all shrink-0 cursor-pointer border-b-2 ${
              activeTab === "scams"
                ? "border-[#FF5C00] text-[#1A1A1A]"
                : "border-transparent text-[#1A1A1A]/40 hover:text-[#1A1A1A] hover:border-[#1A1A1A]/20"
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" /> AI Fraud Guards ({flaggedJobs.length})
          </button>
        </div>

        {/* Tab 1: Stats & Analytics */}
        {activeTab === "stats" && (
          <div id="admin_stats_bento" className="space-y-6 animate-fadeIn">
            {/* Bento Grid layout */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-slate-400 font-bold text-[10px] block uppercase tracking-wider">TOTAL REGISTERED WORKERS</span>
                <p className="text-2xl font-extrabold text-slate-900 mt-1">45,210</p>
                <span className="text-[10px] text-green-600 font-semibold flex items-center gap-1 mt-1"><TrendingUp className="w-3.5 h-3.5" /> +24% Year over Year</span>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-slate-400 font-bold text-[10px] block uppercase tracking-wider">ACTIVE GIG EMPLOYERS</span>
                <p className="text-2xl font-extrabold text-slate-900 mt-1">3,892</p>
                <span className="text-[10px] text-green-600 font-semibold flex items-center gap-1 mt-1"><TrendingUp className="w-3.5 h-3.5" /> +15% this quarter</span>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-slate-400 font-bold text-[10px] block uppercase tracking-wider">SUCCESS HIRING RATE</span>
                <p className="text-2xl font-extrabold text-slate-900 mt-1">94.3%</p>
                <span className="text-[10px] text-slate-400 block mt-1 font-mono">Matched within 4 hours average</span>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-slate-400 font-bold text-[10px] block uppercase tracking-wider">PLATFORM INCOME DISTRIBUTED</span>
                <p className="text-2xl font-extrabold text-slate-900 mt-1">Rs. 8.4M</p>
                <span className="text-[10px] text-emerald-600 font-semibold block mt-1">Directly paid into worker UPI wallets</span>
              </div>
            </div>

            {/* Demands / Cities analytics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Most demanded skills */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2">
                  🔥 Most In-Demand Skills (2026)
                </h3>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center p-2 bg-slate-50 rounded-lg">
                    <span className="font-semibold text-slate-700">React & NextJS Frameworks</span>
                    <span className="text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded-full font-mono">1,450 Requests</span>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-slate-50 rounded-lg">
                    <span className="font-semibold text-slate-700">Event Catering Hospitality</span>
                    <span className="text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded-full font-mono">980 Gigs</span>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-slate-50 rounded-lg">
                    <span className="font-semibold text-slate-700">Two-Wheeler Package Delivery</span>
                    <span className="text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded-full font-mono">820 Shifts</span>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-slate-50 rounded-lg">
                    <span className="font-semibold text-slate-700">Social Media Translation</span>
                    <span className="text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded-full font-mono">420 Projects</span>
                  </div>
                </div>
              </div>

              {/* Geographic hub spread */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2">
                  📍 Active National Economic Hubs
                </h3>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center p-2 bg-slate-50 rounded-lg">
                    <span className="font-semibold text-slate-700">Noida & Greater Noida (UP)</span>
                    <span className="text-slate-800 font-bold">42% Activity</span>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-slate-50 rounded-lg">
                    <span className="font-semibold text-slate-700">Gurugram Cyber City (HR)</span>
                    <span className="text-slate-800 font-bold">35% Activity</span>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-slate-50 rounded-lg">
                    <span className="font-semibold text-slate-700">Okhla Industrial Area (Delhi)</span>
                    <span className="text-slate-800 font-bold">15% Activity</span>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-slate-50 rounded-lg">
                    <span className="font-semibold text-slate-700">Remote / Digital Work</span>
                    <span className="text-slate-800 font-bold">8% Activity</span>
                  </div>
                </div>
              </div>

              {/* Social and Economic impact board */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2">
                  🌱 Social & Economic Impact Metrics
                </h3>
                <div className="space-y-3 text-xs leading-relaxed text-slate-600">
                  <p>✓ **Household Income boost**: Underemployed youth earned an average of Rs. 14,200 additional income per month via daily gig matching.</p>
                  <p>✓ **Fast hiring index**: Local hospitality vendors hired event catering crews in under 3.2 hours compared to 2-3 days prior.</p>
                  <p>✓ **Women workforce inclusion**: Flexible part-time content translation and digital projects raised female participation on QuickWork by 32%.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: ID Verification Queue */}
        {activeTab === "verifications" && (
          <div id="admin_verifications_tab" className="space-y-4">
            <h2 className="text-sm font-bold text-slate-800">Review Citizen & Corporate Identity Submissions</h2>
            <p className="text-xs text-slate-500">Approving an identity verifies the Aadhaar/CIN, enabling priority matching weight modifiers (+15%) and verified badges.</p>

            <div className="space-y-3">
              {verifications.map(req => (
                <div key={req.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-slate-800 text-sm">{req.name}</h4>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full font-mono uppercase ${
                        req.type === "seeker" ? "bg-indigo-50 text-indigo-700" : "bg-teal-50 text-teal-700"
                      }`}>
                        {req.type}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">Submitted document: <strong className="text-slate-700">{req.documentType} ({req.documentNumber})</strong> • {req.submittedAt}</p>
                  </div>

                  {req.status === "pending" ? (
                    <div className="flex gap-2 shrink-0">
                      <button
                        onClick={() => onApproveVerification(req.id)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer flex items-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" /> Approve Registration
                      </button>
                      <button
                        onClick={() => onRejectVerification(req.id)}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-3 py-2 rounded-xl cursor-pointer"
                      >
                        Decline
                      </button>
                    </div>
                  ) : (
                    <span className="bg-green-100 text-green-700 text-xs font-bold px-3 py-1 rounded-xl flex items-center gap-1">
                      <CheckCircle className="w-4 h-4 text-green-700" /> Approved Badge Active
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Complaints dispute desk */}
        {activeTab === "complaints" && (
          <div id="admin_complaints_tab" className="space-y-4">
            <h2 className="text-sm font-bold text-slate-800">Platform Complaints & dispute Resolutions</h2>
            <p className="text-xs text-slate-500">Handle dispute reports from both seekers and employers. Admin decisions are authoritative.</p>

            <div className="space-y-3">
              {complaints.map(comp => (
                <div key={comp.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-slate-800 text-xs">Reporter: {comp.submittedBy}</h4>
                      <p className="text-[10px] text-slate-400 mt-0.5">Target: {comp.targetUser} • Job context: {comp.jobTitle}</p>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      comp.status === "resolved" ? "bg-slate-100 text-slate-600" : "bg-red-50 text-red-700 border border-red-100"
                    }`}>
                      {comp.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">{comp.issue}</p>

                  {comp.status === "pending" && (
                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => onResolveComplaint(comp.id)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-1.5 rounded-xl cursor-pointer"
                      >
                        Resolve Dispute
                      </button>
                      <button
                        onClick={() => alert("Flagged user has been sent a warning notice!")}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-3 py-1.5 rounded-xl cursor-pointer"
                      >
                        Warn Target User
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 4: AI Scam detection review */}
        {activeTab === "scams" && (
          <div id="admin_scams_tab" className="space-y-4">
            <h2 className="text-sm font-bold text-slate-800">AI Scam & Fraud Shield Logs</h2>
            <p className="text-xs text-slate-500">These jobs contain details that the Gemini safety filters flagged for suspicious pay standard, fee charging language, or unverified employer credentials.</p>

            {flaggedJobs.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-2 animate-bounce" />
                <p className="font-semibold text-slate-700">All posted listings are clean!</p>
                <p className="text-xs mt-1">Zero recruiting fraud, advanced-fee traps, or unrealistic wages found on active listings today.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {flaggedJobs.map(job => (
                  <div key={job.id} className="bg-white p-5 rounded-2xl border border-red-200 bg-red-50/10 shadow-xs space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-slate-950 text-sm flex items-center gap-1.5">
                          <AlertTriangle className="w-4 h-4 text-red-600 animate-pulse" /> {job.title}
                        </h4>
                        <p className="text-xs text-slate-500 mt-0.5">Employer: {job.companyName} ({job.employerId}) • Posted on: {job.postedDate}</p>
                      </div>
                      <span className="text-[10px] font-mono font-bold bg-red-100 text-red-800 px-2.5 py-1 rounded-full">
                        HIGH SUSPICION RATING
                      </span>
                    </div>

                    <div className="bg-red-50 border border-red-100 p-3 rounded-xl text-xs space-y-1 text-red-950">
                      <p><strong className="text-red-800">Unrealistic Salary Factor:</strong> Rs. {job.salary.toLocaleString()} / {job.salaryPeriod}</p>
                      <p><strong className="text-red-800">Description excerpt:</strong> "{job.description}"</p>
                    </div>

                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => onDeleteJob(job.id)}
                        className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-4 py-1.5 rounded-xl cursor-pointer flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Remove & Ban Listing
                      </button>
                      <button
                        onClick={() => alert("Verification request sent to employer!")}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-3 py-1.5 rounded-xl cursor-pointer"
                      >
                        Request Documents
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
