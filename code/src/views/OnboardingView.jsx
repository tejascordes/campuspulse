import React, { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  GraduationCap,
  Users,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Check,
  MapPin,
  Newspaper,
  CalendarCheck,
  ShieldCheck,
  LogOut,
  Building2,
} from "lucide-react"
import { authApi } from "../api"

const ACADEMIC_YEARS = [
  "1st Year",
  "2nd Year",
  "3rd Year",
  "4th Year",
  "Postgraduate (PG)",
]

const BRANCHES = [
  "CSE / COE",
  "COPC",
  "ECE",
  "ENC",
  "ME",
  "EE",
  "Chemical",
  "TSLAS / Liberal Arts",
  "Other",
]

const CAMPUS_SOCIETIES = [
  { id: "CCS", label: "CCS", desc: "Creative Computing Society" },
  { id: "OWASP", label: "OWASP", desc: "Cybersecurity & Dev Chapter" },
  { id: "Mudra", label: "Mudra", desc: "Music & Performing Arts" },
  { id: "Trident", label: "Trident", desc: "Debating & Literary Society" },
  { id: "E-Cell", label: "E-Cell", desc: "Entrepreneurship & Startups" },
  { id: "Aagaaz", label: "Aagaaz", desc: "Dramatics & Theatre" },
  { id: "Rotaract", label: "Rotaract", desc: "Community Service" },
  { id: "Quiz Club", label: "Quiz Club", desc: "Quizzing & Trivia" },
  { id: "FAP", label: "FAP", desc: "Fine Arts & Photography" },
  { id: "ACM", label: "ACM", desc: "Computing Machinery Chapter" },
]

const SOCIETY_ROLES = ["Member", "Core / EC", "EB"]

const PLATFORM_RUNDOWN = [
  {
    icon: Newspaper,
    title: "Campus Buzz & Smart Filters",
    desc: "Browse live announcements, hackathon updates, and society posts filtered by category, plus flag or report posts and comments for admin review.",
    accent: "bg-red-50 text-[#EB1C24] border-red-100",
  },
  {
    icon: MapPin,
    title: "Explore TIET 15-Cluster Map",
    desc: "Navigate hostels, academic blocks, food spots, and society hubs on an interactive campus map with events linked directly to venues.",
    accent: "bg-blue-50 text-blue-600 border-blue-100",
  },
  {
    icon: CalendarCheck,
    title: "Saved Schedule & 3-Tier Privacy",
    desc: "RSVP to campus events, build your personal schedule, and control visibility across Public, Close Friends, or Private tiers.",
    accent: "bg-emerald-50 text-emerald-600 border-emerald-100",
  },
  {
    icon: ShieldCheck,
    title: "Society Flairs & Role Switcher",
    desc: "Showcase your society badge in discussions and preview CampusPulse from Student, Society, or Admin perspectives right from your Profile.",
    accent: "bg-amber-50 text-amber-600 border-amber-100",
  },
]

export function OnboardingView({ user, token, onComplete, onLogout }) {
  const [step, setStep] = useState(1)
  const [name, setName] = useState(
    user?.name && user.name !== "firstlogin" ? user.name : "Thapar Student"
  )
  const [year, setYear] = useState(user?.year || "2nd Year")
  const [branch, setBranch] = useState(user?.branch || "CSE / COE")
  const [selectedSocieties, setSelectedSocieties] = useState(
    Array.isArray(user?.joined_societies) ? user.joined_societies : []
  )
  const [noneYet, setNoneYet] = useState(false)
  const [societyRole, setSocietyRole] = useState("Member")
  const [saving, setSaving] = useState(false)

  const toggleSociety = (socId) => {
    setNoneYet(false)
    setSelectedSocieties((prev) =>
      prev.includes(socId) ? prev.filter((s) => s !== socId) : [...prev, socId]
    )
  }

  const handleToggleNone = () => {
    setNoneYet((prev) => {
      const next = !prev
      if (next) setSelectedSocieties([])
      return next
    })
  }

  const handleFinish = async () => {
    setSaving(true)
    const societies = noneYet ? [] : selectedSocieties
    const primarySociety = societies[0] || null
    const societySummary =
      societies.length > 0 ? societies.join(", ") : "Exploring Societies"
    const generatedBio = `${year} • ${branch} • ${societySummary}`
    const flair = primarySociety
      ? { society: primarySociety, role: societyRole }
      : user?.flair || null

    const profileUpdates = {
      name: name.trim() || "Thapar Student",
      year,
      branch,
      joined_societies: societies,
      society_role: societies.length > 0 ? societyRole : null,
      bio: generatedBio,
      flair,
      needs_onboarding: false,
    }

    try {
      const updated = await authApi.updateProfile(profileUpdates, token)
      onComplete({
        ...user,
        ...updated,
        ...profileUpdates,
        needs_onboarding: false,
      })
    } catch (err) {
      onComplete({
        ...user,
        ...profileUpdates,
        needs_onboarding: false,
      })
    } finally {
      setSaving(false)
    }
  }

  const stepsMeta = [
    { num: 1, label: "Academics", icon: GraduationCap },
    { num: 2, label: "Societies", icon: Users },
    { num: 3, label: "Platform Tour", icon: Sparkles },
  ]

  return (
    <div className="h-full w-full overflow-y-auto bg-[#F7F7F7] flex flex-col justify-between px-4 py-6 sm:py-8">
      {/* Top Brand Header */}
      <header className="max-w-3xl w-full mx-auto flex items-center justify-between mb-6 shrink-0">
        <div className="flex items-center gap-3">
          <img
            src="/ti_logo.png"
            alt="TIET Logo"
            className="w-10 h-10 rounded-xl object-cover shadow-sm border border-[#DDDDDD]"
          />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-extrabold tracking-tight text-[#222222]">
                <span className="text-[#EB1C24]">Campus</span>Pulse
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-red-50 text-[#EB1C24] border border-red-200">
                Welcome Setup
              </span>
            </div>
            <p className="text-xs text-[#717171]">
              Signed in as <span className="font-medium text-[#222222]">{user?.email}</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#717171] hover:text-[#222222] px-3 py-1.5 rounded-lg border border-[#DDDDDD] bg-white hover:bg-[#FAFAFA] transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign out
        </button>
      </header>

      {/* Main Wizard Card */}
      <main className="max-w-3xl w-full mx-auto bg-white rounded-3xl border border-[#DDDDDD] shadow-sm overflow-clip shrink-0">
        {/* Stepper Bar */}
        <div className="px-6 sm:px-8 pt-6 pb-5 border-b border-[#EFEFEF] bg-[#FAFAFA]">
          <div className="flex items-center justify-between gap-2">
            {stepsMeta.map((item, idx) => {
              const Icon = item.icon
              const isActive = step === item.num
              const isDone = step > item.num
              return (
                <React.Fragment key={item.num}>
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${
                        isActive
                          ? "bg-[#EB1C24] text-white shadow-sm"
                          : isDone
                          ? "bg-emerald-500 text-white"
                          : "bg-white text-[#717171] border border-[#DDDDDD]"
                      }`}
                    >
                      {isDone ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                    </div>
                    <div className="hidden sm:block truncate">
                      <p className="text-[11px] uppercase tracking-wider text-[#717171] font-semibold">
                        Step {item.num}
                      </p>
                      <p
                        className={`text-sm font-semibold truncate ${
                          isActive ? "text-[#222222]" : "text-[#717171]"
                        }`}
                      >
                        {item.label}
                      </p>
                    </div>
                  </div>
                  {idx < stepsMeta.length - 1 && (
                    <div
                      className={`flex-1 h-0.5 rounded-full mx-2 ${
                        step > item.num ? "bg-emerald-400" : "bg-[#E5E5E5]"
                      }`}
                    />
                  )}
                </React.Fragment>
              )
            })}
          </div>
        </div>

        {/* Step Body */}
        <div className="p-6 sm:p-8">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step-1"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="space-y-6"
              >
                <div>
                  <h1 className="text-2xl font-bold text-[#222222]">
                    Tell us a bit about you
                  </h1>
                  <p className="text-sm text-[#717171] mt-1">
                    We will personalize your CampusPulse feed, society recommendations, and profile card.
                  </p>
                </div>

                {/* Display Name */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#717171] mb-2">
                    Your Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Aarav Sharma"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#DDDDDD] text-sm text-[#222222] focus:outline-none focus:ring-2 focus:ring-[#EB1C24]/20 focus:border-[#EB1C24]"
                  />
                </div>

                {/* Academic Year */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#717171] mb-2.5">
                    What year are you in?
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {ACADEMIC_YEARS.map((y) => {
                      const active = year === y
                      return (
                        <button
                          key={y}
                          type="button"
                          onClick={() => setYear(y)}
                          className={`px-3.5 py-2.5 rounded-xl text-sm font-semibold border text-left transition-all flex items-center justify-between ${
                            active
                              ? "border-[#EB1C24] bg-red-50 text-[#EB1C24] shadow-xs"
                              : "border-[#DDDDDD] bg-white text-[#222222] hover:bg-[#FAFAFA]"
                          }`}
                        >
                          <span>{y}</span>
                          {active && <Check className="w-4 h-4 shrink-0" />}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Branch / Department */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#717171] mb-2.5 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-[#717171]" />
                    Branch / Department
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {BRANCHES.map((b) => {
                      const active = branch === b
                      return (
                        <button
                          key={b}
                          type="button"
                          onClick={() => setBranch(b)}
                          className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition-all ${
                            active
                              ? "border-[#EB1C24] bg-[#EB1C24] text-white"
                              : "border-[#DDDDDD] bg-white text-[#222222] hover:bg-[#FAFAFA]"
                          }`}
                        >
                          {b}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step-2"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="space-y-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h1 className="text-2xl font-bold text-[#222222]">
                      Which societies are you a part of?
                    </h1>
                    <p className="text-sm text-[#717171] mt-1">
                      Select one or more Thapar societies. Your first selection becomes your discussion flair.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleNone}
                    className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition-all ${
                      noneYet
                        ? "border-[#222222] bg-[#222222] text-white"
                        : "border-[#DDDDDD] bg-white text-[#717171] hover:text-[#222222]"
                    }`}
                  >
                    None yet — just exploring
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {CAMPUS_SOCIETIES.map((soc) => {
                    const selected = selectedSocieties.includes(soc.id)
                    return (
                      <button
                        key={soc.id}
                        type="button"
                        onClick={() => toggleSociety(soc.id)}
                        className={`p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between gap-3 ${
                          selected
                            ? "border-[#EB1C24] bg-red-50/70 shadow-xs"
                            : "border-[#DDDDDD] bg-white hover:bg-[#FAFAFA]"
                        }`}
                      >
                        <div>
                          <p
                            className={`text-sm font-bold ${
                              selected ? "text-[#EB1C24]" : "text-[#222222]"
                            }`}
                          >
                            {soc.label}
                          </p>
                          <p className="text-xs text-[#717171]">{soc.desc}</p>
                        </div>
                        <div
                          className={`w-5 h-5 rounded-full flex items-center justify-center border shrink-0 ${
                            selected
                              ? "bg-[#EB1C24] border-[#EB1C24] text-white"
                              : "border-[#CCCCCC] bg-white"
                          }`}
                        >
                          {selected && <Check className="w-3 h-3" />}
                        </div>
                      </button>
                    )
                  })}
                </div>

                {selectedSocieties.length > 0 && !noneYet && (
                  <div className="p-4 rounded-2xl bg-[#FAFAFA] border border-[#EAEAEA] flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#717171]">
                        Your Society Role
                      </p>
                      <p className="text-xs text-[#222222] mt-0.5">
                        Shown as your Reddit-style flair in comments (e.g.{" "}
                        <span className="font-semibold text-[#EB1C24]">
                          {selectedSocieties[0]} • {societyRole}
                        </span>
                        )
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {SOCIETY_ROLES.map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setSocietyRole(r)}
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                            societyRole === r
                              ? "border-[#EB1C24] bg-[#EB1C24] text-white"
                              : "border-[#DDDDDD] bg-white text-[#222222] hover:bg-[#F5F5F5]"
                          }`}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step-3"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="space-y-6"
              >
                <div>
                  <h1 className="text-2xl font-bold text-[#222222]">
                    Here&apos;s what you can do on CampusPulse
                  </h1>
                  <p className="text-sm text-[#717171] mt-1">
                    Everything happening across TIET — announcements, campus map, and your personal schedule in one place.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {PLATFORM_RUNDOWN.map((item) => {
                    const Icon = item.icon
                    return (
                      <div
                        key={item.title}
                        className="p-4 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA]/70 flex flex-col gap-2.5"
                      >
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${item.accent}`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <h2 className="text-sm font-bold text-[#222222] leading-snug">
                            {item.title}
                          </h2>
                        </div>
                        <p className="text-xs text-[#616161] leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    )
                  })}
                </div>

                {/* Quick Summary Pill */}
                <div className="p-4 rounded-2xl bg-red-50/70 border border-red-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs text-[#222222]">
                    <span className="font-bold text-[#EB1C24]">Ready to go:</span>{" "}
                    {name.trim() || "Thapar Student"} • {year} • {branch} •{" "}
                    {noneYet || selectedSocieties.length === 0
                      ? "Exploring Societies"
                      : `${selectedSocieties.join(", ")} (${societyRole})`}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer Navigation */}
        <div className="sticky bottom-0 z-10 px-6 sm:px-8 py-4 border-t border-[#EFEFEF] bg-[#FAFAFA] flex items-center justify-between">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-[#222222] bg-white border border-[#DDDDDD] hover:bg-[#F5F5F5] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
          ) : (
            <span className="text-xs text-[#717171]">Step 1 of 3</span>
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#EB1C24] hover:bg-[#C8141B] transition-colors shadow-sm"
            >
              Continue
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={saving}
              onClick={handleFinish}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#EB1C24] hover:bg-[#C8141B] disabled:opacity-60 transition-colors shadow-sm"
            >
              {saving ? "Saving..." : "Enter CampusPulse"}
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </main>

      <footer className="max-w-3xl w-full mx-auto text-center mt-6 text-xs text-[#888888]">
        Thapar Institute of Engineering &amp; Technology • CampusPulse
      </footer>
    </div>
  )
}
