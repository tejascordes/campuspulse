import { useState } from 'react'
import { Flag, X, Loader2, CheckCircle2 } from 'lucide-react'
import { postsApi } from '../api.js'

const REPORT_REASONS = [
  'Spam or Promotional',
  'Harassment or Hate Speech',
  'Misinformation / Fake Event',
  'Inappropriate Content',
  'Off-Topic / Duplicate',
]

export default function ReportModal({
  isOpen,
  onClose,
  targetType, // 'POST' | 'COMMENT'
  targetId,
  postId,
  targetTitle,
  targetContent,
  targetAuthor,
  user,
  onSubmitted,
}) {
  const [reason, setReason] = useState(REPORT_REASONS[0])
  const [details, setDetails] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  if (!isOpen) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    setSubmitting(true)
    try {
      await postsApi.reportContent({
        target_type: targetType,
        target_id: targetId,
        post_id: postId,
        reason,
        details: details.trim(),
        target_title: targetTitle || '',
        target_content: targetContent || '',
        target_author: targetAuthor || 'Campus User',
        reporter_name: user?.name || user?.society_name || 'Student User',
        reporter_email: user?.email || 'student@thapar.edu',
      })
      setSubmitted(true)
      if (onSubmitted) onSubmitted(targetType, targetId)
      setTimeout(() => {
        setSubmitted(false)
        setDetails('')
        onClose()
      }, 1200)
    } catch (err) {
      console.error('Failed to submit report:', err)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      onClick={(e) => {
        e.stopPropagation()
        onClose()
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2600,
        backgroundColor: 'rgba(0,0,0,0.48)',
        backdropFilter: 'blur(3px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 420,
          backgroundColor: '#FFFFFF',
          borderRadius: 16,
          border: '1px solid #DDDDDD',
          boxShadow: '0 20px 48px rgba(0,0,0,0.2)',
          padding: 22,
        }}
      >
        {submitted ? (
          <div style={{ textAlign: 'center', padding: '18px 8px' }}>
            <CheckCircle2 size={40} style={{ color: '#10B981', margin: '0 auto 10px' }} />
            <h3 style={{ fontSize: 16, fontWeight: 800, color: '#222222', margin: 0 }}>
              Report Sent to Admins
            </h3>
            <p style={{ fontSize: 12.5, color: '#717171', margin: '6px 0 0' }}>
              This {targetType === 'COMMENT' ? 'comment' : 'post'} is now queued in the Admin Dashboard for review.
            </p>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: '9999px',
                    backgroundColor: '#FFF5F5',
                    color: '#FF385C',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Flag size={16} />
                </div>
                <div>
                  <h3 style={{ fontSize: 15.5, fontWeight: 800, color: '#222222', margin: 0 }}>
                    Report {targetType === 'COMMENT' ? 'Comment' : 'Post'}
                  </h3>
                  <p style={{ fontSize: 11.5, color: '#717171', margin: '1px 0 0' }}>
                    Flagged content will be reviewed by CampusPulse Admins
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: '9999px',
                  border: '1px solid #DDDDDD',
                  backgroundColor: '#FFFFFF',
                  color: '#555555',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <X size={14} />
              </button>
            </div>

            {/* Preview of reported content */}
            <div
              style={{
                padding: '10px 12px',
                borderRadius: 10,
                backgroundColor: '#F9FAFB',
                border: '1px solid #E5E7EB',
                marginBottom: 14,
              }}
            >
              <p style={{ fontSize: 11, fontWeight: 700, color: '#6B7280', margin: '0 0 3px' }}>
                {targetAuthor || 'Campus User'} · {targetType === 'COMMENT' ? 'Comment' : 'Post'}
              </p>
              {targetTitle && (
                <p style={{ fontSize: 12.5, fontWeight: 700, color: '#222222', margin: '0 0 2px' }}>
                  {targetTitle}
                </p>
              )}
              <p
                style={{
                  fontSize: 12,
                  color: '#4B5563',
                  margin: 0,
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {targetContent}
              </p>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 700, color: '#222222', display: 'block', marginBottom: 6 }}>
                  Reason for reporting
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {REPORT_REASONS.map((r) => {
                    const active = reason === r
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setReason(r)}
                        style={{
                          padding: '6px 11px',
                          borderRadius: '9999px',
                          border: active ? '1.5px solid #FF385C' : '1px solid #DDDDDD',
                          backgroundColor: active ? '#FFF5F5' : '#FFFFFF',
                          color: active ? '#FF385C' : '#374151',
                          fontSize: 11.5,
                          fontWeight: active ? 700 : 600,
                          cursor: 'pointer',
                        }}
                      >
                        {r}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <label style={{ fontSize: 11.5, fontWeight: 700, color: '#222222', display: 'block', marginBottom: 5 }}>
                  Additional Context (Optional)
                </label>
                <textarea
                  className="input-standard resize-none"
                  rows={2}
                  placeholder="Briefly explain why this violates campus guidelines..."
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                <button
                  type="button"
                  onClick={onClose}
                  style={{
                    flex: 1,
                    padding: '10px',
                    borderRadius: 10,
                    border: '1px solid #DDDDDD',
                    backgroundColor: '#FFFFFF',
                    fontSize: 12.5,
                    fontWeight: 700,
                    color: '#555555',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  style={{ flex: 2, padding: '10px', fontSize: 12.5, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                  disabled={submitting}
                >
                  {submitting ? <Loader2 size={14} className="animate-spin" /> : <Flag size={13} />}
                  <span>Submit Report</span>
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
