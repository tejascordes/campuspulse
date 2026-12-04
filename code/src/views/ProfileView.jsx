import { useState, useEffect, useRef } from 'react'
import {
  LogOut,
  Eye,
  User,
  Users,
  Shield,
  Loader2,
  Check,
  UploadCloud,
  ShieldCheck,
  Crown,
  Building2,
  Clock,
  ArrowRight,
  Tag,
  CheckCircle2,
  XCircle,
  ChevronRight,
  ChevronDown,
  Calendar as CalendarIcon,
  MapPin,
  Image as ImageIcon,
} from 'lucide-react'
import { authApi, societiesApi, eventsApi } from '../api.js'
import SocietyFlairBadge from '../components/SocietyFlairBadge.jsx'

const PRIVACY_OPTIONS = [
  {
    value: 'NO_ONE',
    label: 'Only Me',
    sub: 'Events are private to your schedule',
    icon: Shield,
  },
  {
    value: 'CLOSE_FRIENDS',
    label: 'Close Friends',
    sub: 'Visible to your verified close network',
    icon: Users,
  },
  {
    value: 'EVERY_FRIEND',
    label: 'All Friends',
    sub: 'Visible to anyone on your campus friends list',
    icon: Eye,
  },
]

const STAT_CARDS = [
  { label: 'Posts', value: '14' },
  { label: 'Upvotes', value: '847' },
  { label: 'Followers', value: '2.8k' },
]

const SOCIETY_CATEGORIES = ['Tech', 'Cultural', 'Sports', 'Academic', 'Literary', 'Social & Welfare']
const POPULAR_SOCIETIES = ['CCS', 'OWASP', 'Mudra', 'Trident', 'E-Cell', 'Aagaaz', 'Rotaract', 'Quiz Club', 'FAP', 'ACM']

const HIERARCHY_TIERS = [
  {
    id: 'EB',
    label: 'Executive Board (EB)',
    shortLabel: 'EB (Top Tier)',
    approverDesc: 'Approved by Official Society Account',
    icon: Crown,
    presets: ['President', 'General Secretary', 'Vice President', 'Technical Head', 'Joint Secretary', 'EB Member'],
  },
  {
    id: 'CORE',
    label: 'Core / Executive Committee',
    shortLabel: 'Core / EC (Mid Tier)',
    approverDesc: 'Approved by Executive Board (EB)',
    icon: Shield,
    presets: ['Core Team', 'Executive Committee', 'Project Lead', 'Event Coordinator', 'Design Lead'],
  },
  {
    id: 'MEMBER',
    label: 'Members',
    shortLabel: 'Member (Base Tier)',
    approverDesc: 'Approved by Core / Executive Committee',
    icon: Users,
    presets: ['Member', 'Volunteer', 'Junior Associate', 'Developer', 'Designer'],
  },
]

export default function ProfileView({ user, token, onLogout, onUpdateUser, onNavigate }) {
  const isAdmin = user?.account_type === 'admin' || (!user?.is_role_preview && user?.email?.toLowerCase() === 'tkorde_be@thapar.edu')
  const isApprovedSociety = !isAdmin && (user?.account_type === 'society' || user?.society_status === 'APPROVED')
  const isPendingSociety = user?.society_status === 'PENDING'
  const isStudent = !isAdmin && !isApprovedSociety
  const currentViewType = isAdmin ? 'admin' : isApprovedSociety ? 'society' : 'student'

  const [privacy, setPrivacy] = useState(user?.default_calendar_privacy || 'NO_ONE')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [societyName, setSocietyName] = useState(user?.society_name || user?.name || 'CCS')
  const [bio, setBio] = useState(user?.bio || 'Official Student Society at Thapar')
  const [logoUrl, setLogoUrl] = useState(user?.logo_url || '')
  const fileInputRef = useRef(null)

  // Society Flair state (with 3-tier hierarchy: EB -> Core/EC -> Member)
  const [flairSociety, setFlairSociety] = useState(user?.flair?.society_name || 'CCS')
  const [flairTier, setFlairTier] = useState(user?.flair?.tier || 'MEMBER')
  const [flairRole, setFlairRole] = useState(user?.flair?.role || 'Member')
  const [flairActive, setFlairActive] = useState(user?.flair?.is_active ?? true)
  const [savingFlair, setSavingFlair] = useState(false)
  const [savedFlairMessage, setSavedFlairMessage] = useState('')
  const [flairAddonExpanded, setFlairAddonExpanded] = useState(false)
  const [studentBio, setStudentBio] = useState(user?.bio || 'TIET Student · Campus Explorer')
  const [studentSaving, setStudentSaving] = useState(false)
  const [studentSaved, setStudentSaved] = useState(false)

  // Flair Approval Queue State
  const [flairRequests, setFlairRequests] = useState([])
  // Saved & Registered Calendar Events State
  const [calendarEvents, setCalendarEvents] = useState([])

  // Approver authority filter: auto-detect from user role, or allow testing each level of the hierarchy
  const defaultApproverLevel = isApprovedSociety || isAdmin
    ? 'SOCIETY_ACCOUNT'
    : (user?.flair?.status === 'APPROVED' && (user?.flair?.tier === 'EB' || user?.flair?.tier === 'CORE')
        ? user.flair.tier
        : 'EB')
  const [activeApproverLevel, setActiveApproverLevel] = useState(defaultApproverLevel)
  const [activeApproverSociety, setActiveApproverSociety] = useState(
    isApprovedSociety ? (user?.society_name || 'CCS') : (user?.flair?.society_name || 'CCS')
  )

  // Society Application Form State (for Students)
  const [applyData, setApplyData] = useState({
    society_name: '',
    category: 'Tech',
    description: '',
    logo_url: '',
  })
  const [applyLogoPreview, setApplyLogoPreview] = useState('')
  const [submittingApp, setSubmittingApp] = useState(false)
  const [appSubmitted, setAppSubmitted] = useState(isPendingSociety)
  const [applySocietyExpanded, setApplySocietyExpanded] = useState(false)
  const applyFileInputRef = useRef(null)

  useEffect(() => {
    authApi.getFlairRequests().then((list) => {
      if (Array.isArray(list)) setFlairRequests(list)
    })
    eventsApi.getSavedCalendarEvents().then((evList) => {
      if (Array.isArray(evList)) setCalendarEvents(evList)
    })
  }, [])

  useEffect(() => {
    setPrivacy(user?.default_calendar_privacy || 'NO_ONE')
    setSocietyName(user?.society_name || user?.name || 'CCS')
    setBio(user?.bio || 'Official Student Society at Thapar')
    setLogoUrl(user?.logo_url || '')
    setStudentBio(user?.bio || 'TIET Student · Campus Explorer')
    const nextApprover =
      isApprovedSociety || isAdmin
        ? 'SOCIETY_ACCOUNT'
        : user?.flair?.status === 'APPROVED' && (user?.flair?.tier === 'EB' || user?.flair?.tier === 'CORE')
        ? user.flair.tier
        : 'EB'
    setActiveApproverLevel(nextApprover)
    setActiveApproverSociety(isApprovedSociety ? user?.society_name || 'CCS' : user?.flair?.society_name || 'CCS')
  }, [user, isApprovedSociety, isAdmin])

  const handleSwitchAccountView = async (targetType, targetSociety = null) => {
    const updatedUser = await authApi.switchAccountView(targetType, targetSociety)
    onUpdateUser({ ...updatedUser })
  }

  const handleRemoveCalendarEvent = async (evId) => {
    try {
      await eventsApi.unregister(evId)
    } catch {
      // ignore
    }
    setCalendarEvents((prev) => prev.filter((item) => item.id !== evId))
  }

  const currentTierObj = HIERARCHY_TIERS.find((t) => t.id === flairTier) || HIERARCHY_TIERS[2]

  // Check if user already holds an APPROVED membership at or above the selected tier in the selected society
  const isAlreadyApprovedForSelection = (() => {
    if (isAdmin) return true
    if (isApprovedSociety && (user?.society_name || '').toLowerCase() === flairSociety.toLowerCase()) return true
    const rankMap = { EB: 3, CORE: 2, MEMBER: 1 }
    const targetRank = rankMap[flairTier] || 1
    const memberships = user?.society_memberships || []
    return memberships.some(
      (m) =>
        (m.society_name || '').toLowerCase() === flairSociety.toLowerCase() &&
        m.status !== 'PENDING' &&
        m.status !== 'REJECTED' &&
        (rankMap[m.tier || 'MEMBER'] || 1) >= targetRank
    )
  })()

  const handleTierSelect = (tierId) => {
    setFlairTier(tierId)
    const tierObj = HIERARCHY_TIERS.find((t) => t.id === tierId)
    if (tierObj && tierObj.presets.length > 0) {
      setFlairRole(tierObj.presets[0])
    }
  }

  const handleSaveFlair = async (e) => {
    e.preventDefault()
    setSavingFlair(true)
    try {
      const updated = await authApi.updateFlair({
        society_name: flairSociety,
        tier: flairTier,
        role: flairRole,
        is_active: flairActive,
      })
      onUpdateUser(updated)
      const latestRequests = await authApi.getFlairRequests()
      if (Array.isArray(latestRequests)) setFlairRequests([...latestRequests])

      if (updated?.flair?.status === 'PENDING') {
        setSavedFlairMessage(`Sent to ${updated.flair.required_approver_label} for approval`)
      } else {
        setSavedFlairMessage('Verified Flair Equipped!')
      }
      setTimeout(() => setSavedFlairMessage(''), 3500)
    } catch (err) {
      console.error('Failed to save flair:', err)
    } finally {
      setSavingFlair(false)
    }
  }

  const handleApproveFlairRequest = async (req) => {
    const approverTitle =
      activeApproverLevel === 'SOCIETY_ACCOUNT'
        ? `${req.society_name} Official Society Account`
        : activeApproverLevel === 'EB'
        ? `${req.society_name} Executive Board (EB)`
        : `${req.society_name} Core / Executive Committee`

    const res = await authApi.approveFlairRequest(req.id, approverTitle)
    if (res?.user) {
      onUpdateUser({ ...res.user })
    }
    const latestRequests = await authApi.getFlairRequests()
    if (Array.isArray(latestRequests)) setFlairRequests([...latestRequests])
  }

  const handleRejectFlairRequest = async (req) => {
    const res = await authApi.rejectFlairRequest(req.id)
    if (res?.user) {
      onUpdateUser({ ...res.user })
    }
    const latestRequests = await authApi.getFlairRequests()
    if (Array.isArray(latestRequests)) setFlairRequests([...latestRequests])
  }

  // Filter requests that the selected hierarchy level is authorized to approve
  // Hierarchy rule:
  // - SOCIETY_ACCOUNT approves EB (and can also approve CORE/MEMBER if needed, primary target is EB)
  // - EB approves CORE (Core / Executive Committee)
  // - CORE approves MEMBER (Members)
  const approvableRequests = flairRequests.filter((r) => {
    if (r.status !== 'PENDING') return false
    if (activeApproverSociety !== 'ALL' && r.society_name.toLowerCase() !== activeApproverSociety.toLowerCase()) {
      return false
    }
    if (activeApproverLevel === 'SOCIETY_ACCOUNT') {
      return r.tier === 'EB'
    }
    if (activeApproverLevel === 'EB') {
      return r.tier === 'CORE'
    }
    if (activeApproverLevel === 'CORE') {
      return r.tier === 'MEMBER'
    }
    return false
  })

  const handlePrivacyChange = async (val) => {
    setPrivacy(val)
    setSaving(true)
    setSaved(false)
    try {
      const updated = await authApi.updateProfile({ default_calendar_privacy: val }, token)
      onUpdateUser(updated)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (e) {
      console.error('Failed to update privacy:', e)
    } finally {
      setSaving(false)
    }
  }

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = async (event) => {
      const base64 = event.target?.result
      setLogoUrl(base64)
      try {
        const updated = await authApi.updateProfile({ logo_url: base64 }, token)
        onUpdateUser(updated)
        setSaved(true)
        setTimeout(() => setSaved(false), 2000)
      } catch (err) {
        console.error('Failed to save logo:', err)
      }
    }
    reader.readAsDataURL(file)
  }

  const handleSaveProfileInfo = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const updated = await authApi.updateProfile({ society_name: societyName, bio, logo_url: logoUrl }, token)
      onUpdateUser(updated)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      console.error('Failed to update profile info:', err)
    } finally {
      setSaving(false)
    }
  }

  const handleSaveStudentBio = async (e) => {
    e.preventDefault()
    setStudentSaving(true)
    try {
      const updated = await authApi.updateProfile({ bio: studentBio }, token)
      onUpdateUser(updated)
      setStudentSaved(true)
      setTimeout(() => setStudentSaved(false), 2000)
    } catch (err) {
      console.error('Failed to update student bio:', err)
    } finally {
      setStudentSaving(false)
    }
  }

  const handleApplyLogoUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (event) => {
      const base64 = event.target?.result
      setApplyLogoPreview(base64)
      setApplyData((p) => ({ ...p, logo_url: base64 }))
    }
    reader.readAsDataURL(file)
  }

  const handleSubmitApplication = async (e) => {
    e.preventDefault()
    if (!applyData.society_name.trim() || !applyData.description.trim()) return
    setSubmittingApp(true)
    try {
      await societiesApi.applyForSociety(
        {
          society_name: applyData.society_name,
          category: applyData.category,
          description: applyData.description,
          logo_url: applyLogoPreview || null,
        },
        token
      )
      setAppSubmitted(true)
      const updatedUser = {
        ...user,
        society_status: 'PENDING',
        pending_society_name: applyData.society_name,
      }
      onUpdateUser(updatedUser)
    } catch (err) {
      console.error('Society application failed:', err)
    } finally {
      setSubmittingApp(false)
    }
  }

  const initials = (user?.society_name || user?.name || user?.email || 'CP')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div
      className="h-full w-full overflow-y-auto bg-white"
      style={{ backgroundColor: '#FFFFFF', padding: '0 16px 96px' }}
    >
      <div
        style={{ maxWidth: '56rem', margin: '0 auto', width: '100%', paddingTop: 24 }}
        className="md:grid md:grid-cols-12 md:gap-6"
      >
        {/* Left Column */}
        <div className="md:col-span-5" style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 14 }}>

          {/* Header row */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h1 style={{ fontSize: 24, fontWeight: 900, color: '#222222', margin: 0, letterSpacing: '-0.03em' }}>
              Profile
            </h1>
            <button
              onClick={onLogout}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 16px',
                borderRadius: '9999px',
                fontSize: 13,
                fontWeight: 600,
                color: '#717171',
                backgroundColor: '#FFFFFF',
                border: '1px solid #DDDDDD',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
              }}
            >
              <LogOut size={14} />
              <span>Sign Out</span>
            </button>
          </div>

          {/* Account View Switcher (View Website From All 3 Account Types) */}
          <div
            className="surface-card"
            style={{
              padding: '14px 16px',
              borderRadius: 16,
              border: '1px solid #DDDDDD',
              backgroundColor: '#FAFAFA',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Eye size={14} style={{ color: '#EB1C24' }} />
                <span style={{ fontSize: 11, fontWeight: 800, color: '#222222', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  View Website As
                </span>
              </div>
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: '9999px',
                  backgroundColor: '#FFF5F5',
                  color: '#EB1C24',
                  border: '1px solid #FECDD3',
                }}
              >
                {currentViewType === 'admin' ? 'Admin Mode' : currentViewType === 'society' ? `${user?.society_name || 'CCS'} Society` : 'Student Mode'}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
              {[
                { id: 'student', label: 'Student', sub: 'Personal', icon: User },
                { id: 'society', label: 'Society', sub: 'Official Club', icon: Building2 },
                { id: 'admin', label: 'Admin', sub: 'Superuser', icon: Crown },
              ].map((acct) => {
                const isActive = currentViewType === acct.id
                const AcctIcon = acct.icon
                return (
                  <button
                    key={acct.id}
                    type="button"
                    onClick={() => handleSwitchAccountView(acct.id)}
                    style={{
                      padding: '9px 6px',
                      borderRadius: 12,
                      border: isActive ? '1.5px solid #222222' : '1px solid #DDDDDD',
                      backgroundColor: isActive ? '#222222' : '#FFFFFF',
                      color: isActive ? '#FFFFFF' : '#222222',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 3,
                      transition: 'all 0.15s ease',
                      boxShadow: isActive ? '0 2px 8px rgba(0,0,0,0.12)' : 'none',
                    }}
                  >
                    <AcctIcon size={15} style={{ color: isActive ? '#EB1C24' : '#717171' }} />
                    <span style={{ fontSize: 12, fontWeight: 800 }}>{acct.label}</span>
                    <span style={{ fontSize: 9.5, opacity: isActive ? 0.8 : 0.65 }}>{acct.sub}</span>
                  </button>
                )
              })}
            </div>

            {currentViewType === 'society' && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 10, paddingTop: 10, borderTop: '1px solid #E5E7EB' }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: '#4B5563' }}>
                  Active Society:
                </span>
                <select
                  value={user?.society_name || 'CCS'}
                  onChange={(e) => handleSwitchAccountView('society', e.target.value)}
                  style={{
                    flex: 1,
                    fontSize: 12,
                    fontWeight: 700,
                    padding: '5px 10px',
                    borderRadius: 8,
                    border: '1px solid #DDDDDD',
                    backgroundColor: '#FFFFFF',
                    color: '#222222',
                    cursor: 'pointer',
                  }}
                >
                  {POPULAR_SOCIETIES.map((soc) => (
                    <option key={soc} value={soc}>
                      {soc} Official Account
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Admin Banner (if tkorde_be@thapar.edu or admin) */}
          {isAdmin && (
            <div
              className="surface-card"
              style={{
                padding: '16px 18px',
                borderRadius: 16,
                background: 'linear-gradient(135deg, #18181B 0%, #27272A 100%)',
                color: '#FFFFFF',
                border: '1px solid #3F3F46',
                boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: '9999px',
                      backgroundColor: 'rgba(255,255,255,0.15)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Crown size={18} style={{ color: '#FBBF24' }} />
                  </div>
                  <div>
                    <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: '-0.01em' }}>
                      System Administrator
                    </span>
                    <span
                      style={{
                        marginLeft: 6,
                        fontSize: 10,
                        backgroundColor: '#EB1C24',
                        padding: '1px 6px',
                        borderRadius: 4,
                        fontWeight: 700,
                      }}
                    >
                      Superuser
                    </span>
                  </div>
                </div>
              </div>
              <p style={{ fontSize: 12, color: '#A1A1AA', margin: '0 0 12px', lineHeight: 1.4 }}>
                You have primary moderation and approval authority for all campus society accounts.
              </p>
              <button
                type="button"
                onClick={() => onNavigate && onNavigate('admin')}
                style={{
                  width: '100%',
                  padding: '9px 14px',
                  borderRadius: 10,
                  backgroundColor: '#FFFFFF',
                  color: '#18181B',
                  fontWeight: 700,
                  fontSize: 12,
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                }}
              >
                <span>Open Admin Dashboard</span>
                <ArrowRight size={14} />
              </button>
            </div>
          )}

          {/* Avatar + User Info Card */}
          <div
            className="surface-card"
            style={{
              padding: 20,
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              border: '1px solid #DDDDDD',
              backgroundColor: '#FFFFFF',
            }}
          >
            <div style={{ position: 'relative' }}>
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: '9999px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 18,
                  fontWeight: 800,
                  color: '#EB1C24',
                  flexShrink: 0,
                  backgroundColor: '#FFFFFF',
                  border: '2.5px solid #EB1C24',
                  letterSpacing: '-0.01em',
                  overflow: 'hidden',
                }}
              >
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt="Logo"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <span>{initials}</span>
                )}
              </div>

              {isApprovedSociety && (
                <>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleLogoUpload}
                    accept="image/*"
                    style={{ display: 'none' }}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    title="Change Society Logo"
                    style={{
                      position: 'absolute',
                      bottom: -4,
                      right: -4,
                      width: 24,
                      height: 24,
                      borderRadius: '9999px',
                      backgroundColor: '#000000',
                      color: '#FFFFFF',
                      border: '2px solid #FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <UploadCloud size={12} />
                  </button>
                </>
              )}
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <h2
                  style={{
                    fontSize: 16,
                    fontWeight: 800,
                    color: '#222222',
                    margin: 0,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    letterSpacing: '-0.01em',
                  }}
                >
                  {isAdmin
                    ? 'Tejas Korde (Admin)'
                    : isApprovedSociety
                    ? user?.society_name || 'Verified Society'
                    : user?.name || user?.email?.split('@')[0] || 'Student Account'}
                </h2>
                {isAdmin ? (
                  <span
                    style={{
                      fontSize: 10,
                      padding: '1px 5px',
                      borderRadius: 4,
                      backgroundColor: '#FEF3C7',
                      color: '#92400E',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 3,
                    }}
                  >
                    <Crown size={11} /> Admin
                  </span>
                ) : isApprovedSociety ? (
                  <span
                    style={{
                      fontSize: 10,
                      padding: '1px 5px',
                      borderRadius: 4,
                      backgroundColor: '#EDFAF4',
                      color: '#10B981',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 3,
                    }}
                  >
                    <ShieldCheck size={11} /> Verified Society Account
                  </span>
                ) : (
                  <span
                    style={{
                      fontSize: 10,
                      padding: '1px 5px',
                      borderRadius: 4,
                      backgroundColor: '#F3F4F6',
                      color: '#4B5563',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 3,
                    }}
                  >
                    Student
                  </span>
                )}

                {/* User Active Society Flair (Reddit-style) */}
                {user?.flair?.is_active !== false && user?.flair?.society_name && !isApprovedSociety && (
                  <SocietyFlairBadge flair={user.flair} size="sm" showStatus={true} />
                )}
              </div>
              <p
                style={{
                  fontSize: 12,
                  color: '#717171',
                  margin: '3px 0 0',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {user?.email}
              </p>
              <p style={{ fontSize: 12, color: '#222222', marginTop: 4, lineHeight: 1.4 }}>
                {isAdmin
                  ? 'System Administrator · tkorde_be@thapar.edu'
                  : isApprovedSociety
                  ? user?.bio || bio
                  : 'TIET Student · Campus Explorer'}
              </p>
            </div>
          </div>


          {/* Stats Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
            {STAT_CARDS.map((stat) => (
              <div
                key={stat.label}
                className="surface-card"
                style={{
                  padding: '14px 8px',
                  textAlign: 'center',
                  border: '1px solid #DDDDDD',
                  backgroundColor: '#F7F7F7',
                }}
              >
                <p style={{ fontSize: 22, fontWeight: 900, color: '#222222', margin: 0, letterSpacing: '-0.03em' }}>
                  {stat.value}
                </p>
                <p style={{ fontSize: 11, color: '#717171', margin: '3px 0 0', fontWeight: 600 }}>
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          {/* Affiliation card */}
          <div
            className="surface-card"
            style={{ padding: '14px 20px', border: '1px solid #DDDDDD', backgroundColor: '#FFFFFF' }}
          >
            <p style={{ fontSize: 10, fontWeight: 800, color: '#717171', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 4px' }}>
              Campus Affiliation
            </p>
            <p style={{ fontSize: 13, fontWeight: 700, color: '#222222', margin: 0 }}>
              Thapar Institute of Engineering &amp; Technology
            </p>
          </div>

          {/* Saved & Registered Calendar Events Card */}
          <div
            className="surface-card"
            style={{
              padding: '18px 18px',
              border: '1px solid #DDDDDD',
              backgroundColor: '#FFFFFF',
              borderRadius: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: '9999px',
                    backgroundColor: '#FFF5F5',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#EB1C24',
                    flexShrink: 0,
                  }}
                >
                  <CalendarIcon size={15} />
                </div>
                <div>
                  <h3 style={{ fontSize: 14, fontWeight: 800, color: '#222222', margin: 0, letterSpacing: '-0.01em' }}>
                    Saved &amp; Registered Events
                  </h3>
                  <p style={{ fontSize: 11, color: '#717171', margin: '1px 0 0' }}>
                    Your upcoming campus calendar schedule
                  </p>
                </div>
              </div>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 800,
                  padding: '2px 8px',
                  borderRadius: '9999px',
                  backgroundColor: '#FFF5F5',
                  color: '#EB1C24',
                  border: '1px solid #FECDD3',
                }}
              >
                {calendarEvents.length}
              </span>
            </div>

            {calendarEvents.length === 0 ? (
              <div
                style={{
                  padding: '18px 14px',
                  textAlign: 'center',
                  borderRadius: 12,
                  backgroundColor: '#F9FAFB',
                  border: '1px dashed #DDDDDD',
                }}
              >
                <p style={{ fontSize: 12.5, fontWeight: 700, color: '#4B5563', margin: 0 }}>
                  No saved or registered events yet
                </p>
                <p style={{ fontSize: 11, color: '#9CA3AF', margin: '4px 0 10px' }}>
                  Register or save events from the Feed to track them here.
                </p>
                {onNavigate && (
                  <button
                    type="button"
                    onClick={() => onNavigate('feed')}
                    style={{
                      padding: '6px 14px',
                      borderRadius: '9999px',
                      fontSize: 11.5,
                      fontWeight: 700,
                      backgroundColor: '#EB1C24',
                      color: '#FFFFFF',
                      border: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    Explore Events
                  </button>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {calendarEvents.map((ev) => {
                  const dt = new Date(ev.event_date)
                  const monthShort = dt.toLocaleString('en-US', { month: 'short' }).toUpperCase()
                  const dayNum = dt.getDate()
                  const weekdayTime = dt.toLocaleString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                    hour12: true,
                  })

                  return (
                    <div
                      key={ev.id}
                      style={{
                        padding: '11px 12px',
                        borderRadius: 12,
                        border: '1px solid #E5E7EB',
                        backgroundColor: '#FAFAFA',
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 11,
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {/* Calendar Date Box */}
                      <div
                        style={{
                          width: 44,
                          minHeight: 46,
                          borderRadius: 10,
                          backgroundColor: '#FFFFFF',
                          border: '1px solid #DDDDDD',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                        }}
                      >
                        <span style={{ fontSize: 9.5, fontWeight: 800, color: '#EB1C24', letterSpacing: '0.04em' }}>
                          {monthShort}
                        </span>
                        <span style={{ fontSize: 15, fontWeight: 900, color: '#222222', lineHeight: 1.1 }}>
                          {dayNum}
                        </span>
                      </div>

                      {/* Event Info: Title, Where, Day/Time */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, marginBottom: 2 }}>
                          <span
                            style={{
                              fontSize: 10,
                              fontWeight: 800,
                              color: '#EB1C24',
                              textTransform: 'uppercase',
                              letterSpacing: '0.04em',
                            }}
                          >
                            {ev.society_name || 'Campus Event'}
                          </span>
                          <span
                            style={{
                              fontSize: 9.5,
                              fontWeight: 700,
                              padding: '1px 6px',
                              borderRadius: '9999px',
                              backgroundColor: ev.is_registered ? '#ECFDF5' : '#EFF6FF',
                              color: ev.is_registered ? '#059669' : '#2563EB',
                              border: `1px solid ${ev.is_registered ? '#A7F3D0' : '#BFDBFE'}`,
                            }}
                          >
                            {ev.is_registered ? 'Registered' : 'Saved'}
                          </span>
                        </div>

                        <h4
                          style={{
                            fontSize: 12.5,
                            fontWeight: 800,
                            color: '#222222',
                            margin: '0 0 4px',
                            lineHeight: 1.3,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                          title={ev.title}
                        >
                          {ev.title}
                        </h4>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#4B5563', fontWeight: 600 }}>
                            <MapPin size={11} style={{ color: '#EB1C24', flexShrink: 0 }} />
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {ev.venue || 'Thapar Campus'}
                            </span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4, fontSize: 10.5, color: '#717171' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                              <Clock size={10.5} style={{ flexShrink: 0 }} />
                              <span>{weekdayTime}</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemoveCalendarEvent(ev.id)}
                              title="Remove from calendar"
                              style={{
                                border: 'none',
                                background: 'transparent',
                                color: '#9CA3AF',
                                fontSize: 10.5,
                                fontWeight: 600,
                                cursor: 'pointer',
                                padding: '0 2px',
                              }}
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Role Actions & Settings */}
        <div className="md:col-span-7" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

          {/* 1. Student Profile & Bio Card (For Students) */}
          {isStudent && (
            <div
              className="surface-card"
              style={{ padding: 22, border: '1px solid #DDDDDD', backgroundColor: '#FFFFFF', borderRadius: 16 }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: '9999px',
                      backgroundColor: '#F3F4F6',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#222222',
                    }}
                  >
                    <User size={16} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: 15, fontWeight: 800, color: '#222222', margin: 0 }}>
                      Student Profile &amp; Bio
                    </h3>
                    <p style={{ fontSize: 11, color: '#717171', margin: '2px 0 0' }}>
                      Customize your campus details and public bio
                    </p>
                  </div>
                </div>
                {studentSaved && (
                  <span style={{ fontSize: 11.5, color: '#10B981', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Check size={14} /> Saved
                  </span>
                )}
              </div>

              <form onSubmit={handleSaveStudentBio} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 700, color: '#717171', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 6 }}>
                    About Me (Bio)
                  </label>
                  <textarea
                    className="input-standard resize-none"
                    rows={2}
                    value={studentBio}
                    onChange={(e) => setStudentBio(e.target.value)}
                    placeholder="Tell your batchmates about yourself..."
                  />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 11, color: '#717171' }}>
                    Thapar Institute • TIET Patiala
                  </span>
                  <button
                    type="submit"
                    className="btn-primary"
                    style={{ padding: '8px 18px', fontSize: 12.5 }}
                    disabled={studentSaving}
                  >
                    {studentSaving ? <Loader2 size={13} className="animate-spin" /> : 'Save Bio'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* 2. Society Flair & Hierarchy Badge (Optional Add-on) */}
          <div
            className="surface-card"
            style={{ padding: 20, border: '1px solid #DDDDDD', backgroundColor: '#FFFFFF', borderRadius: 16 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: '9999px',
                    backgroundColor: '#FFF5F5',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#EB1C24',
                    flexShrink: 0,
                  }}
                >
                  <Tag size={16} />
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <h3 style={{ fontSize: 14.5, fontWeight: 800, color: '#222222', margin: 0 }}>
                      Society Flair
                    </h3>
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        padding: '1px 6px',
                        borderRadius: 6,
                        backgroundColor: '#F3F4F6',
                        color: '#6B7280',
                      }}
                    >
                      Optional Add-on
                    </span>
                  </div>
                  <p style={{ fontSize: 11, color: '#717171', margin: '2px 0 0' }}>
                    Optional society badge displayed beside your name in campus forum replies
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {user?.flair?.society_name && !flairAddonExpanded && (
                  <SocietyFlairBadge flair={user.flair} size="sm" showStatus={true} />
                )}
                <button
                  type="button"
                  onClick={() => setFlairAddonExpanded(!flairAddonExpanded)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: 9999,
                    border: '1px solid #DDDDDD',
                    backgroundColor: flairAddonExpanded ? '#222222' : '#FFFFFF',
                    color: flairAddonExpanded ? '#FFFFFF' : '#222222',
                    fontSize: 11.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {flairAddonExpanded ? 'Collapse' : user?.flair?.society_name ? 'Edit Flair Add-on' : 'Add Society Flair'}
                </button>
              </div>
            </div>

            {/* Active Flair Status Banner (when expanded) */}
            {user?.flair?.society_name && flairAddonExpanded && (
              <div
                style={{
                  marginTop: 14,
                  padding: '10px 14px',
                  borderRadius: 12,
                  backgroundColor: user.flair.status === 'PENDING' ? '#FFFBEB' : '#ECFDF5',
                  border: `1px solid ${user.flair.status === 'PENDING' ? '#FDE68A' : '#A7F3D0'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {user.flair.status === 'PENDING' ? (
                    <Clock size={16} style={{ color: '#D97706', flexShrink: 0 }} />
                  ) : (
                    <CheckCircle2 size={16} style={{ color: '#059669', flexShrink: 0 }} />
                  )}
                  <div>
                    <p style={{ fontSize: 12, fontWeight: 800, color: user.flair.status === 'PENDING' ? '#92400E' : '#065F46', margin: 0 }}>
                      {user.flair.status === 'PENDING'
                        ? `Flair Pending Approval (${user.flair.society_name} · ${user.flair.tier_label || user.flair.tier})`
                        : `Verified Flair Active (${user.flair.society_name} · ${user.flair.tier_label || user.flair.tier || 'Member'})`}
                    </p>
                    <p style={{ fontSize: 11, color: user.flair.status === 'PENDING' ? '#B45309' : '#047857', margin: '2px 0 0' }}>
                      {user.flair.status === 'PENDING'
                        ? `Awaiting approval from ${user.flair.required_approver_label}`
                        : `Approved by ${user.flair.approved_by || `${user.flair.society_name} Hierarchy`}`}
                    </p>
                  </div>
                </div>
                <SocietyFlairBadge flair={user.flair} size="sm" showStatus={true} />
              </div>
            )}

            {/* Expanded Form */}
            {flairAddonExpanded && (
              <form onSubmit={handleSaveFlair} style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #F3F4F6', display: 'flex', flexDirection: 'column', gap: 14 }}>
                {/* 1. Select Society */}
                <div>
                  <label style={{ fontSize: 11, fontWeight: 700, color: '#717171', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 8 }}>
                    1. Select Society
                  </label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {POPULAR_SOCIETIES.map((soc) => {
                      const isSelected = flairSociety === soc
                      return (
                        <button
                          key={soc}
                          type="button"
                          onClick={() => setFlairSociety(soc)}
                          style={{
                            padding: '5px 12px',
                            borderRadius: '9999px',
                            fontSize: 12,
                            fontWeight: isSelected ? 700 : 500,
                            backgroundColor: isSelected ? '#000000' : '#FFFFFF',
                            color: isSelected ? '#FFFFFF' : '#222222',
                            border: isSelected ? '1px solid #000000' : '1px solid #DDDDDD',
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                          }}
                        >
                          {soc}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* 2. Select Hierarchy Level */}
                <div>
                  <label style={{ fontSize: 11, fontWeight: 700, color: '#717171', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 8 }}>
                    2. Select Hierarchy Tier
                  </label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {HIERARCHY_TIERS.map((tierItem) => {
                      const isSelected = flairTier === tierItem.id
                      const TierIcon = tierItem.icon
                      return (
                        <button
                          key={tierItem.id}
                          type="button"
                          onClick={() => handleTierSelect(tierItem.id)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '10px 14px',
                            borderRadius: 12,
                            textAlign: 'left',
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                            backgroundColor: isSelected ? '#FFF5F5' : '#FFFFFF',
                            border: isSelected ? '1.5px solid #EB1C24' : '1px solid #DDDDDD',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div
                              style={{
                                width: 32,
                                height: 32,
                                borderRadius: '9999px',
                                backgroundColor: isSelected ? '#EB1C24' : '#F3F4F6',
                                color: isSelected ? '#FFFFFF' : '#4B5563',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                              }}
                            >
                              <TierIcon size={15} />
                            </div>
                            <div>
                              <p style={{ fontSize: 13, fontWeight: 800, color: '#222222', margin: 0 }}>
                                {tierItem.label}
                              </p>
                              <p style={{ fontSize: 11, color: '#717171', margin: '1px 0 0' }}>
                                {tierItem.approverDesc}
                              </p>
                            </div>
                          </div>
                          <span
                            style={{
                              fontSize: 10.5,
                              fontWeight: 700,
                              padding: '3px 8px',
                              borderRadius: '9999px',
                              backgroundColor: isSelected ? '#EB1C24' : '#F3F4F6',
                              color: isSelected ? '#FFFFFF' : '#4B5563',
                            }}
                          >
                            {tierItem.shortLabel}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* 3. Specific Role */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <label style={{ fontSize: 12, fontWeight: 700, color: '#222222' }}>
                      3. Specific Role / Designation ({currentTierObj.shortLabel})
                    </label>
                    <span style={{ fontSize: 11, color: '#EB1C24', fontWeight: 600 }}>
                      {currentTierObj.approverDesc}
                    </span>
                  </div>
                  <input
                    className="input-standard"
                    value={flairRole}
                    onChange={(e) => setFlairRole(e.target.value)}
                    placeholder={`e.g. ${currentTierObj.presets.slice(0, 3).join(', ')}`}
                    style={{ marginBottom: 6 }}
                  />
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                    {currentTierObj.presets.map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setFlairRole(r)}
                        style={{
                          padding: '3px 8px',
                          fontSize: 10.5,
                          fontWeight: 600,
                          backgroundColor: flairRole === r ? '#222222' : '#FFFFFF',
                          border: '1px solid #E5E7EB',
                          borderRadius: 6,
                          color: flairRole === r ? '#FFFFFF' : '#4B5563',
                          cursor: 'pointer',
                        }}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Flair Visibility Toggle */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 14px',
                    borderRadius: 10,
                    backgroundColor: '#F7F7F7',
                    border: '1px solid #DDDDDD',
                  }}
                >
                  <div>
                    <p style={{ fontSize: 12, fontWeight: 700, color: '#222222', margin: 0 }}>
                      Display Flair in Discussions
                    </p>
                    <p style={{ fontSize: 11, color: '#717171', margin: '2px 0 0' }}>
                      Shows next to your forum comments once verified
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={flairActive}
                    onChange={(e) => setFlairActive(e.target.checked)}
                    style={{ width: 18, height: 18, cursor: 'pointer', accentColor: '#EB1C24' }}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 11, color: '#717171' }}>
                    {isAlreadyApprovedForSelection
                      ? `✓ You already hold verified ${currentTierObj.shortLabel} status`
                      : `Requires approval from: ${flairTier === 'EB' ? `${flairSociety} Official Society Account` : flairTier === 'CORE' ? `${flairSociety} Executive Board (EB)` : `${flairSociety} Core Committee`}`}
                  </span>
                  <button
                    type="submit"
                    className="btn-primary"
                    style={{ padding: '8px 18px', fontSize: 12.5 }}
                    disabled={savingFlair}
                  >
                    {savingFlair ? (
                      <Loader2 size={13} className="animate-spin" />
                    ) : isAlreadyApprovedForSelection ? (
                      'Equip Verified Flair'
                    ) : (
                      'Request Flair Approval'
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* 2. Hierarchical Flair Approvals Panel (Level-Above Approval Queue) */}
          {Boolean((isAdmin || isApprovedSociety || user?.flair?.tier === 'EB' || user?.flair?.tier === 'CORE') && approvableRequests.length > 0) && (
            <div
              className="surface-card"
              style={{ padding: 22, border: '1px solid #DDDDDD', backgroundColor: '#FFFFFF', borderRadius: 16 }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: '9999px',
                    backgroundColor: '#ECFDF5',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#059669',
                  }}
                >
                  <ShieldCheck size={16} />
                </div>
                <div>
                  <h3 style={{ fontSize: 15, fontWeight: 800, color: '#222222', margin: 0 }}>
                    Hierarchy Flair Approvals (Approve Tier Below You)
                  </h3>
                  <p style={{ fontSize: 11, color: '#717171', margin: '2px 0 0' }}>
                    {activeApproverLevel === 'SOCIETY_ACCOUNT'
                      ? 'Official Society Account → Approves Executive Board (EB) flairs'
                      : activeApproverLevel === 'EB'
                      ? 'Executive Board (EB) → Approves Core / Executive Committee flairs'
                      : 'Core / Executive Committee → Approves Member flairs'}
                  </p>
                </div>
              </div>
            </div>

            {/* Authority Level & Society Switcher */}
            <div
              style={{
                padding: '10px 12px',
                borderRadius: 12,
                backgroundColor: '#F9FAFB',
                border: '1px solid #E5E7EB',
                marginBottom: 14,
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: '#4B5563', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Acting Approver Authority:
                </span>
                <select
                  value={activeApproverSociety}
                  onChange={(e) => setActiveApproverSociety(e.target.value)}
                  style={{
                    fontSize: 11.5,
                    fontWeight: 700,
                    padding: '4px 10px',
                    borderRadius: 8,
                    border: '1px solid #DDDDDD',
                    backgroundColor: '#FFFFFF',
                    color: '#222222',
                    cursor: 'pointer',
                  }}
                >
                  <option value="ALL">All Societies</option>
                  {POPULAR_SOCIETIES.map((s) => (
                    <option key={s} value={s}>
                      {s} Society
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
                {[
                  { id: 'SOCIETY_ACCOUNT', label: 'Society Account', sub: 'Approves EB' },
                  { id: 'EB', label: 'Exec. Board (EB)', sub: 'Approves Core/EC' },
                  { id: 'CORE', label: 'Core Committee', sub: 'Approves Members' },
                ].map((lvl) => {
                  const isActive = activeApproverLevel === lvl.id
                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => setActiveApproverLevel(lvl.id)}
                      style={{
                        padding: '8px 6px',
                        borderRadius: 10,
                        border: isActive ? '1.5px solid #222222' : '1px solid #DDDDDD',
                        backgroundColor: isActive ? '#222222' : '#FFFFFF',
                        color: isActive ? '#FFFFFF' : '#222222',
                        cursor: 'pointer',
                        textAlign: 'center',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <div style={{ fontSize: 11.5, fontWeight: 800 }}>{lvl.label}</div>
                      <div style={{ fontSize: 10, opacity: isActive ? 0.85 : 0.65, marginTop: 1 }}>{lvl.sub}</div>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Pending Flair Requests List for this Authority Level */}
            {approvableRequests.length === 0 ? (
              <div
                style={{
                  padding: '20px 16px',
                  textAlign: 'center',
                  borderRadius: 12,
                  backgroundColor: '#F9FAFB',
                  border: '1px dashed #DDDDDD',
                }}
              >
                <p style={{ fontSize: 13, fontWeight: 700, color: '#4B5563', margin: 0 }}>
                  No pending{' '}
                  {activeApproverLevel === 'SOCIETY_ACCOUNT'
                    ? 'Executive Board (EB)'
                    : activeApproverLevel === 'EB'
                    ? 'Core / Executive Committee'
                    : 'Member'}{' '}
                  flair requests
                </p>
                <p style={{ fontSize: 11.5, color: '#9CA3AF', margin: '4px 0 0' }}>
                  When users request a flair one tier below your rank, it will appear here for approval.
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {approvableRequests.map((req) => (
                  <div
                    key={req.id}
                    style={{
                      padding: '12px 14px',
                      borderRadius: 12,
                      border: '1px solid #E5E7EB',
                      backgroundColor: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ flex: 1, minWidth: 180 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                        <span style={{ fontSize: 13, fontWeight: 800, color: '#222222' }}>{req.user_name}</span>
                        <span style={{ fontSize: 11, color: '#717171' }}>({req.user_email})</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 11, color: '#4B5563', fontWeight: 600 }}>Requested Flair:</span>
                        <SocietyFlairBadge
                          flair={{
                            society_name: req.society_name,
                            tier: req.tier,
                            role: req.role,
                            status: 'APPROVED',
                          }}
                          size="sm"
                        />
                        <span
                          style={{
                            fontSize: 10,
                            fontWeight: 700,
                            padding: '2px 7px',
                            borderRadius: 6,
                            backgroundColor: '#FFFBEB',
                            color: '#B45309',
                            border: '1px solid #FDE68A',
                          }}
                        >
                          Tier: {req.tier_label}
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <button
                        type="button"
                        onClick={() => handleApproveFlairRequest(req)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          padding: '6px 12px',
                          borderRadius: '9999px',
                          fontSize: 11.5,
                          fontWeight: 700,
                          backgroundColor: '#10B981',
                          color: '#FFFFFF',
                          border: 'none',
                          cursor: 'pointer',
                        }}
                      >
                        <CheckCircle2 size={13} />
                        <span>Approve</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRejectFlairRequest(req)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          padding: '6px 10px',
                          borderRadius: '9999px',
                          fontSize: 11.5,
                          fontWeight: 700,
                          backgroundColor: '#FEF2F2',
                          color: '#EF4444',
                          border: '1px solid #FECACA',
                          cursor: 'pointer',
                        }}
                      >
                        <XCircle size={13} />
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            </div>
          )}

          {/* 3. If User is Student & Pending Society Account Approval */}
          {isStudent && (appSubmitted || isPendingSociety) && (
            <div
              className="surface-card"
              style={{
                padding: 24,
                border: '1.5px solid #F59E0B',
                backgroundColor: '#FFFBEB',
                borderRadius: 16,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: '9999px',
                    backgroundColor: '#FEF3C7',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    color: '#D97706',
                  }}
                >
                  <Clock size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: 16, fontWeight: 800, color: '#92400E', margin: 0 }}>
                    Society Application Under Review
                  </h3>
                  <p style={{ fontSize: 13, color: '#78350F', margin: '6px 0 12px', lineHeight: 1.5 }}>
                    Your application for <strong>{user?.pending_society_name || applyData.society_name || 'Society Account'}</strong> has been submitted to System Administrator <strong>tkorde_be@thapar.edu</strong>.
                  </p>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: 12,
                      fontWeight: 700,
                      color: '#B45309',
                      backgroundColor: '#FDE68A',
                      padding: '4px 10px',
                      borderRadius: 8,
                    }}
                  >
                    <span>Status: Pending Admin Approval</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 4. If User is Student & Has NOT applied yet -> Society Application Form (Collapsible) */}
          {isStudent && !appSubmitted && !isPendingSociety && (
            <div
              className="surface-card"
              style={{
                padding: applySocietyExpanded ? 22 : '16px 20px',
                border: '1px solid #DDDDDD',
                backgroundColor: '#FFFFFF',
                borderRadius: 16,
                transition: 'all 0.2s ease',
              }}
            >
              {/* Collapsible Header */}
              <div
                onClick={() => setApplySocietyExpanded(!applySocietyExpanded)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  userSelect: 'none',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: '9999px',
                      backgroundColor: '#FFF5F5',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#EB1C24',
                      flexShrink: 0,
                    }}
                  >
                    <Building2 size={16} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <h3 style={{ fontSize: 14.5, fontWeight: 800, color: '#222222', margin: 0, letterSpacing: '-0.01em' }}>
                        Apply for Official Society Account
                      </h3>
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 700,
                          padding: '1px 6px',
                          borderRadius: 6,
                          backgroundColor: '#F3F4F6',
                          color: '#6B7280',
                        }}
                      >
                        Club Leads
                      </span>
                    </div>
                    <p style={{ fontSize: 11, color: '#717171', margin: '2px 0 0', lineHeight: 1.3 }}>
                      {applySocietyExpanded
                        ? 'Official Society Accounts can publish campus posts, host events, and approve Executive Board (EB) flairs.'
                        : 'Lead a club or chapter at Thapar? Click to submit verification for an official society account.'}
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setApplySocietyExpanded(!applySocietyExpanded)
                    }}
                    style={{
                      padding: '6px 14px',
                      borderRadius: 9999,
                      border: '1px solid #DDDDDD',
                      backgroundColor: applySocietyExpanded ? '#222222' : '#FFFFFF',
                      color: applySocietyExpanded ? '#FFFFFF' : '#222222',
                      fontSize: 11.5,
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      transition: 'all 0.15s ease',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                    }}
                  >
                    <span>{applySocietyExpanded ? 'Collapse' : 'Apply'}</span>
                    <ChevronDown
                      size={13}
                      style={{
                        transform: applySocietyExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s ease',
                      }}
                    />
                  </button>
                </div>
              </div>

              {/* Form Content (only visible when expanded) */}
              {applySocietyExpanded && (
                <form
                  onSubmit={handleSubmitApplication}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 14,
                    marginTop: 18,
                    paddingTop: 18,
                    borderTop: '1px solid #F0F0F0',
                  }}
                >
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700, color: '#222222', display: 'block', marginBottom: 6 }}>
                      Society / Club Name
                    </label>
                    <input
                      className="input-standard"
                      placeholder="e.g. CCS, OWASP, EDC, Mudra, Thapar Nautanki"
                      value={applyData.society_name}
                      onChange={(e) => setApplyData((p) => ({ ...p, society_name: e.target.value }))}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700, color: '#222222', display: 'block', marginBottom: 6 }}>
                      Category
                    </label>
                    <select
                      className="input-standard"
                      value={applyData.category}
                      onChange={(e) => setApplyData((p) => ({ ...p, category: e.target.value }))}
                      style={{ cursor: 'pointer' }}
                    >
                      {SOCIETY_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700, color: '#222222', display: 'block', marginBottom: 6 }}>
                      About Society / Mission
                    </label>
                    <textarea
                      className="input-standard resize-none"
                      rows={3}
                      placeholder="Tell us about your team, past flagships, and faculty coordinator..."
                      value={applyData.description}
                      onChange={(e) => setApplyData((p) => ({ ...p, description: e.target.value }))}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700, color: '#222222', display: 'block', marginBottom: 6 }}>
                      Society Logo
                    </label>
                    <input
                      type="file"
                      ref={applyFileInputRef}
                      onChange={handleApplyLogoUpload}
                      accept="image/*"
                      style={{ display: 'none' }}
                    />
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      {applyLogoPreview ? (
                        <div
                          style={{
                            width: 48,
                            height: 48,
                            borderRadius: '9999px',
                            border: '2px solid #EB1C24',
                            overflow: 'hidden',
                            flexShrink: 0,
                          }}
                        >
                          <img src={applyLogoPreview} alt="Logo Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                      ) : (
                        <div
                          style={{
                            width: 48,
                            height: 48,
                            borderRadius: '9999px',
                            border: '1px dashed #DDDDDD',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#717171',
                            flexShrink: 0,
                          }}
                        >
                          <ImageIcon size={18} />
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => applyFileInputRef.current?.click()}
                        style={{
                          padding: '8px 16px',
                          borderRadius: '9999px',
                          fontSize: 12,
                          fontWeight: 600,
                          backgroundColor: '#FFFFFF',
                          border: '1px solid #DDDDDD',
                          color: '#222222',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <UploadCloud size={14} />
                        <span>{applyLogoPreview ? 'Change Logo' : 'Upload Society Logo'}</span>
                      </button>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 4 }}>
                    <button
                      type="submit"
                      className="btn-primary"
                      style={{
                        flex: 1,
                        padding: '12px',
                        fontSize: 13,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                      }}
                      disabled={submittingApp}
                    >
                      {submittingApp ? <Loader2 size={15} className="animate-spin" /> : 'Submit for Admin Approval'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setApplySocietyExpanded(false)}
                      style={{
                        padding: '12px 18px',
                        borderRadius: 10,
                        border: '1px solid #DDDDDD',
                        backgroundColor: '#FFFFFF',
                        color: '#717171',
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* 5. If Verified Society or Admin: Show Society Profile Manager */}
          {(isApprovedSociety || isAdmin) && (
            <div
              className="surface-card"
              style={{ padding: 20, border: '1px solid #DDDDDD', backgroundColor: '#FFFFFF' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <div>
                  <h3 style={{ fontSize: 15, fontWeight: 800, color: '#222222', margin: 0, letterSpacing: '-0.01em' }}>
                    Society Account Details
                  </h3>
                  <p style={{ fontSize: 12, color: '#717171', margin: '3px 0 0' }}>
                    Update your official society brand &amp; bio
                  </p>
                </div>
                {saved && (
                  <span style={{ fontSize: 12, color: '#10B981', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Check size={14} /> Saved
                  </span>
                )}
              </div>

              <form onSubmit={handleSaveProfileInfo} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: '#222222', display: 'block', marginBottom: 4 }}>
                    Official Society Name
                  </label>
                  <input
                    className="input-standard"
                    value={societyName}
                    onChange={(e) => setSocietyName(e.target.value)}
                    placeholder="e.g. CCS, Mudra, Trident"
                    required
                  />
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: '#222222', display: 'block', marginBottom: 4 }}>
                    Society Tagline &amp; Bio
                  </label>
                  <textarea
                    className="input-standard resize-none"
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Describe your student chapter or club..."
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    type="submit"
                    className="btn-primary"
                    style={{ padding: '10px 20px', fontSize: 13 }}
                    disabled={saving}
                  >
                    {saving ? <Loader2 size={14} className="animate-spin" /> : 'Save Society Info'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Privacy Settings */}
          <div
            className="surface-card"
            style={{ padding: 20, border: '1px solid #DDDDDD', backgroundColor: '#FFFFFF' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div>
                <h3 style={{ fontSize: 15, fontWeight: 800, color: '#222222', margin: 0, letterSpacing: '-0.01em' }}>
                  Calendar Privacy
                </h3>
                <p style={{ fontSize: 12, color: '#717171', margin: '3px 0 0' }}>
                  Control who sees events you add to schedule
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {PRIVACY_OPTIONS.map((opt) => {
                const isActive = privacy === opt.value
                const Icon = opt.icon
                return (
                  <button
                    key={opt.value}
                    onClick={() => handlePrivacyChange(opt.value)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '14px 16px',
                      borderRadius: 12,
                      textAlign: 'left',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      backgroundColor: isActive ? '#FFF5F5' : '#FFFFFF',
                      border: isActive ? '1.5px solid #EB1C24' : '1px solid #DDDDDD',
                      boxShadow: isActive ? '0 2px 10px rgba(235,28,36,0.12)' : 'none',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <div
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: '9999px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          backgroundColor: isActive ? '#EB1C24' : '#F7F7F7',
                          color: isActive ? '#FFFFFF' : '#717171',
                          transition: 'all 0.15s ease',
                          border: '1px solid #DDDDDD',
                        }}
                      >
                        <Icon size={17} />
                      </div>
                      <div>
                        <p
                          style={{
                            fontSize: 14,
                            fontWeight: 700,
                            color: '#222222',
                            margin: 0,
                          }}
                        >
                          {opt.label}
                        </p>
                        <p style={{ fontSize: 12, color: '#717171', margin: '2px 0 0' }}>
                          {opt.sub}
                        </p>
                      </div>
                    </div>
                    <div
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: '9999px',
                        border: isActive ? '2px solid #EB1C24' : '2px solid #DDDDDD',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {isActive && (
                        <div
                          style={{
                            width: 10,
                            height: 10,
                            borderRadius: '9999px',
                            backgroundColor: '#EB1C24',
                          }}
                        />
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
