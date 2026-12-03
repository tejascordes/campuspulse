import { motion } from 'framer-motion'
import { Rss, MapPin, User, ShieldCheck } from 'lucide-react'

export default function Navbar({ activeTab, onTabChange, user }) {
  const isAdmin = user?.account_type === 'admin' || (!user?.is_role_preview && user?.email?.toLowerCase() === 'tkorde_be@thapar.edu')

  const tabs = [
    { id: 'feed', label: 'Feed', icon: Rss },
    { id: 'map', label: 'Explore', icon: MapPin },
    { id: 'profile', label: 'Profile', icon: User },
    ...(isAdmin ? [{ id: 'admin', label: 'Admin', icon: ShieldCheck }] : []),
  ]
  return (
    <nav
      className="w-full relative z-50 flex-shrink-0"
      style={{
        backgroundColor: '#FFFFFF',
        borderTop: '1px solid #DDDDDD',
        boxShadow: '0 -2px 12px rgba(0,0,0,0.06)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      <div
        style={{
          maxWidth: '56rem',
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-around',
          padding: '10px 16px 12px',
        }}
      >
        {tabs.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id
          return (
            <button
              key={id}
              onClick={() => onTabChange(id)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 3,
                minWidth: 64,
                padding: '2px 0',
                cursor: 'pointer',
                border: 'none',
                background: 'transparent',
                position: 'relative',
              }}
            >
              {/* Active indicator dot above icon */}
              {isActive && (
                <motion.div
                  layoutId="nav-dot"
                  style={{
                    position: 'absolute',
                    top: -8,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: 4,
                    height: 4,
                    borderRadius: '9999px',
                    backgroundColor: '#FF385C',
                  }}
                  transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                />
              )}

              <Icon
                size={22}
                strokeWidth={isActive ? 2.2 : 1.7}
                style={{
                  color: isActive ? '#FF385C' : '#717171',
                  transition: 'color 0.15s ease',
                }}
              />
              <span
                style={{
                  fontSize: 11,
                  fontWeight: isActive ? 700 : 500,
                  color: isActive ? '#FF385C' : '#717171',
                  letterSpacing: '-0.01em',
                  transition: 'color 0.15s ease, font-weight 0.15s ease',
                }}
              >
                {label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
