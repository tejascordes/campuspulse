import { useState, useEffect, useMemo, useCallback } from 'react'
import { MapContainer, ImageOverlay, CircleMarker, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Search, Loader2, Compass, ZoomIn, ZoomOut, RotateCw, Calendar, Link2, Plus, X, Unlink, MapPin, Check } from 'lucide-react'
import { mapApi, eventsApi } from '../api.js'
import BottomSheet from '../components/BottomSheet.jsx'

// Fix Leaflet default icon in Vite
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const BASE_WIDTH = 1024
const BASE_HEIGHT = 576

const CATEGORIES = ['Hostels', 'Academic', 'Society Hub', 'Food', 'Sports', 'Recreational']

function getRotationConfig(rotation) {
  switch (rotation) {
    case 90:
      return {
        imageUrl: '/campus_map_90cw.jpg',
        bounds: [
          [0, 0],
          [BASE_WIDTH, BASE_HEIGHT],
        ],
        transformCoords: (lat, lng) => [BASE_WIDTH - lng, lat],
      }
    case 270:
      return {
        imageUrl: '/campus_map_90ccw.jpg',
        bounds: [
          [0, 0],
          [BASE_WIDTH, BASE_HEIGHT],
        ],
        transformCoords: (lat, lng) => [lng, BASE_HEIGHT - lat],
      }
    case 180:
      return {
        imageUrl: '/campus_map_180.jpg',
        bounds: [
          [0, 0],
          [BASE_HEIGHT, BASE_WIDTH],
        ],
        transformCoords: (lat, lng) => [BASE_HEIGHT - lat, BASE_WIDTH - lng],
      }
    case 0:
    default:
      return {
        imageUrl: '/campus_map_0.jpg',
        bounds: [
          [0, 0],
          [BASE_HEIGHT, BASE_WIDTH],
        ],
        transformCoords: (lat, lng) => [lat, lng],
      }
  }
}

function MapInstanceBridge({ onMapReady, selectedPin, bounds, transformCoords }) {
  const map = useMap()

  useEffect(() => {
    onMapReady(map)
  }, [map, onMapReady])

  useEffect(() => {
    map.fitBounds(bounds)
  }, [bounds, map])

  useEffect(() => {
    if (selectedPin) {
      const [lat, lng] = transformCoords(selectedPin.latitude, selectedPin.longitude)
      map.flyTo([lat, lng], Math.max(map.getZoom(), 0.4), {
        duration: 0.6,
      })
    }
  }, [selectedPin, transformCoords, map])

  return null
}

function PinMarker({ pin, position, isSelected, eventCount, onClick }) {
  return (
    <>
      {/* Outer halo / drop ring */}
      <CircleMarker
        center={position}
        radius={isSelected ? 22 : eventCount > 0 ? 16 : 14}
        pathOptions={{
          color: isSelected ? '#EB1C24' : eventCount > 0 ? '#10B981' : '#1E293B',
          fillColor: isSelected ? '#EB1C24' : '#FFFFFF',
          fillOpacity: isSelected ? 0.35 : 0.95,
          weight: isSelected ? 3 : eventCount > 0 ? 2.5 : 2,
          opacity: 0.95,
        }}
        eventHandlers={{ click: () => onClick(pin) }}
      />
      {/* Inner vibrant coral center */}
      <CircleMarker
        center={position}
        radius={isSelected ? 9 : 6}
        pathOptions={{
          color: '#FFFFFF',
          fillColor: '#EB1C24',
          fillOpacity: 1,
          weight: 2,
          opacity: 1,
        }}
        eventHandlers={{ click: () => onClick(pin) }}
      />
    </>
  )
}

export default function MapView({ token: _token, user }) {
  const [pins, setPins] = useState([])
  const [events, setEvents] = useState([])
  const [selectedPin, setSelectedPin] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  // Default to 90 degrees rotated as requested
  const [rotation, setRotation] = useState(90)
  const [mapInstance, setMapInstance] = useState(null)

  // Link Event to Place Modal State
  const [showLinkModal, setShowLinkModal] = useState(false)
  const [linkMode, setLinkMode] = useState('existing') // 'existing' | 'create'
  const [targetPinId, setTargetPinId] = useState('')
  const [selectedEventId, setSelectedEventId] = useState('')
  const [linkingBusy, setLinkingBusy] = useState(false)
  const [linkToast, setLinkToast] = useState('')
  const [newEventForm, setNewEventForm] = useState({
    title: '',
    society_name: user?.society_name || user?.flair?.society_name || 'CCS',
    category: 'Tech',
    event_date: new Date(Date.now() + 2 * 24 * 3600000).toISOString().slice(0, 16),
    description: '',
  })

  const rotationConfig = useMemo(() => getRotationConfig(rotation), [rotation])

  const loadMapAndEvents = useCallback(async () => {
    try {
      const [pinsData, eventsData] = await Promise.all([
        mapApi.getPins(),
        eventsApi.getEvents(),
      ])
      setPins(pinsData || [])
      setEvents(Array.isArray(eventsData) ? eventsData : [])
    } catch (e) {
      console.error('Failed to load map data:', e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadMapAndEvents()
  }, [loadMapAndEvents])

  const getEventsForPin = useCallback(
    (pin) => {
      if (!pin) return []
      return events.filter((ev) => Number(ev.linked_pin_id) === Number(pin.id))
    },
    [events]
  )

  const selectedPinEvents = useMemo(
    () => getEventsForPin(selectedPin),
    [getEventsForPin, selectedPin]
  )

  const showToastMsg = (msg) => {
    setLinkToast(msg)
    setTimeout(() => setLinkToast(''), 3000)
  }

  const openLinkModalForPin = (pin = null) => {
    const resolvedPin = pin || selectedPin || pins[0] || null
    setTargetPinId(resolvedPin ? String(resolvedPin.id) : '')
    const unlinkedOrOther = events.find((e) => !resolvedPin || Number(e.linked_pin_id) !== Number(resolvedPin.id))
    setSelectedEventId(unlinkedOrOther ? String(unlinkedOrOther.id) : (events[0] ? String(events[0].id) : ''))
    setNewEventForm((prev) => ({
      ...prev,
      society_name: user?.society_name || user?.flair?.society_name || prev.society_name || 'CCS',
    }))
    setLinkMode('existing')
    setShowLinkModal(true)
  }

  const handleLinkExistingEvent = async (e) => {
    e.preventDefault()
    if (!targetPinId || !selectedEventId) return
    setLinkingBusy(true)
    try {
      const res = await eventsApi.linkToPin(selectedEventId, targetPinId)
      const updatedEvents = await eventsApi.getEvents()
      setEvents(Array.isArray(updatedEvents) ? updatedEvents : [])
      const linkedPin = pins.find((p) => Number(p.id) === Number(targetPinId))
      if (linkedPin) setSelectedPin(linkedPin)
      setShowLinkModal(false)
      showToastMsg(`✓ Linked "${res?.event?.title || 'Event'}" to ${linkedPin?.name || 'place'}`)
    } catch (err) {
      console.error('Failed to link event:', err)
    } finally {
      setLinkingBusy(false)
    }
  }

  const handleCreateAndLinkEvent = async (e) => {
    e.preventDefault()
    if (!targetPinId || !newEventForm.title.trim()) return
    setLinkingBusy(true)
    try {
      const linkedPin = pins.find((p) => Number(p.id) === Number(targetPinId))
      const created = await eventsApi.createEvent({
        title: newEventForm.title.trim(),
        society_name: newEventForm.society_name.trim() || 'Campus Community',
        category: newEventForm.category,
        venue: linkedPin?.name || 'Thapar Campus',
        linked_pin_id: Number(targetPinId),
        event_date: newEventForm.event_date ? new Date(newEventForm.event_date).toISOString() : new Date().toISOString(),
        description: newEventForm.description.trim() || `Hosted at ${linkedPin?.name || 'Thapar Campus'}`,
      })
      const updatedEvents = await eventsApi.getEvents()
      setEvents(Array.isArray(updatedEvents) ? updatedEvents : [])
      if (linkedPin) setSelectedPin(linkedPin)
      setNewEventForm((prev) => ({ ...prev, title: '', description: '' }))
      setShowLinkModal(false)
      showToastMsg(`✓ Created & linked "${created?.title || newEventForm.title}" to ${linkedPin?.name || 'place'}`)
    } catch (err) {
      console.error('Failed to create and link event:', err)
    } finally {
      setLinkingBusy(false)
    }
  }

  const handleUnlinkEvent = async (eventId) => {
    await eventsApi.unlinkFromPin(eventId)
    const updatedEvents = await eventsApi.getEvents()
    setEvents(Array.isArray(updatedEvents) ? updatedEvents : [])
    showToastMsg('Event unlinked from location')
  }

  const filteredPins = pins.filter(
    (p) =>
      !searchQuery ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handlePinClick = (pin) => setSelectedPin(pin)
  const handleCloseSheet = () => setSelectedPin(null)

  const handleResetView = () => {
    if (mapInstance) {
      mapInstance.fitBounds(rotationConfig.bounds)
    }
  }

  const handleRotate90 = () => {
    setRotation((prev) => (prev + 90) % 360)
  }

  return (
    <div className="h-full w-full flex flex-col overflow-hidden bg-white" style={{ backgroundColor: '#FFFFFF' }}>
      <div
        style={{
          flex: 1,
          maxWidth: '56rem',
          margin: '0 auto',
          width: '100%',
          height: '100%',
          position: 'relative',
        }}
        className="md:grid md:grid-cols-12 md:gap-4 md:py-4 md:px-2"
      >
        {/* Map Container */}
        <div
          className="md:col-span-8 md:rounded-2xl md:border"
          style={{
            height: '100%',
            position: 'relative',
            overflow: 'hidden',
            borderColor: '#DDDDDD',
            backgroundColor: '#C0DDA5',
          }}
        >
          {/* Link Toast Banner */}
          {linkToast && (
            <div
              style={{
                position: 'absolute',
                bottom: 16,
                left: '50%',
                transform: 'translateX(-50%)',
                zIndex: 1020,
                padding: '8px 16px',
                borderRadius: '9999px',
                backgroundColor: '#111827',
                color: '#FFFFFF',
                fontSize: 12,
                fontWeight: 700,
                boxShadow: '0 4px 16px rgba(0,0,0,0.22)',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                whiteSpace: 'nowrap',
              }}
            >
              <Check size={14} style={{ color: '#10B981' }} />
              <span>{linkToast}</span>
            </div>
          )}

          {/* OVERLAY CONTROLS (Outside MapContainer at zIndex: 1000 so they NEVER get hidden when zooming) */}
          <div
            style={{
              position: 'absolute',
              top: 16,
              right: 12,
              zIndex: 1000,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              pointerEvents: 'auto',
            }}
          >
            <button
              onClick={() => openLinkModalForPin(selectedPin)}
              title="Link an event to a campus place"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                padding: '6px 12px',
                borderRadius: '9999px',
                fontSize: 12,
                fontWeight: 700,
                backgroundColor: '#EB1C24',
                border: '1px solid #EB1C24',
                color: '#FFFFFF',
                boxShadow: '0 2px 8px rgba(235,28,36,0.28)',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              <Link2 size={13} />
              <span className="hidden sm:inline">Link Event</span>
            </button>
            <button
              onClick={handleResetView}
              title="Reset map view to whole campus"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                padding: '6px 12px',
                borderRadius: '9999px',
                fontSize: 12,
                fontWeight: 600,
                backgroundColor: '#FFFFFF',
                border: '1px solid #DDDDDD',
                color: '#222222',
                boxShadow: '0 2px 8px rgba(0,0,0,0.16)',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              <Compass size={14} style={{ color: '#EB1C24' }} />
              <span>Reset View</span>
            </button>
            <button
              onClick={handleRotate90}
              title="Rotate map 90 degrees"
              style={{
                width: 32,
                height: 32,
                borderRadius: '9999px',
                backgroundColor: '#FFFFFF',
                border: '1px solid #DDDDDD',
                color: '#222222',
                boxShadow: '0 2px 8px rgba(0,0,0,0.16)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <RotateCw size={14} />
            </button>
            <button
              onClick={() => mapInstance?.zoomIn()}
              title="Zoom in"
              style={{
                width: 32,
                height: 32,
                borderRadius: '9999px',
                backgroundColor: '#FFFFFF',
                border: '1px solid #DDDDDD',
                color: '#222222',
                boxShadow: '0 2px 8px rgba(0,0,0,0.16)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ZoomIn size={14} />
            </button>
            <button
              onClick={() => mapInstance?.zoomOut()}
              title="Zoom out"
              style={{
                width: 32,
                height: 32,
                borderRadius: '9999px',
                backgroundColor: '#FFFFFF',
                border: '1px solid #DDDDDD',
                color: '#222222',
                boxShadow: '0 2px 8px rgba(0,0,0,0.16)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ZoomOut size={14} />
            </button>
          </div>

          {/* Mobile floating search pill */}
          <div
            style={{
              position: 'absolute',
              top: 16,
              left: 12,
              right: 210,
              zIndex: 1000,
            }}
            className="md:hidden"
          >
            <div className="search-pill" style={{ pointerEvents: 'auto', backgroundColor: '#FFFFFF', border: '1px solid #DDDDDD' }}>
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: '9999px',
                  backgroundColor: '#EB1C24',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Search size={14} style={{ color: '#FFFFFF' }} />
              </div>
              <input
                style={{
                  background: 'transparent',
                  flex: 1,
                  outline: 'none',
                  fontSize: 13,
                  color: '#222222',
                  fontFamily: 'inherit',
                  fontWeight: 500,
                }}
                placeholder="Search campus…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Floating category legend pills overlaying the map (zIndex: 1000 so never covered on zoom) */}
          <div
            style={{
              position: 'absolute',
              top: 74,
              left: 12,
              zIndex: 1000,
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
              pointerEvents: 'auto',
            }}
          >
            {CATEGORIES.map((cat) => {
              const isActive = searchQuery === cat
              return (
                <button
                  key={cat}
                  onClick={() => setSearchQuery(searchQuery === cat ? '' : cat)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '5px 12px',
                    borderRadius: '9999px',
                    fontSize: 11,
                    fontWeight: 600,
                    backgroundColor: isActive ? '#222222' : '#FFFFFF',
                    border: isActive ? '1px solid #222222' : '1px solid #DDDDDD',
                    color: isActive ? '#FFFFFF' : '#222222',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.14)',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ width: 6, height: 6, borderRadius: '9999px', backgroundColor: '#EB1C24' }} />
                  <span>{cat}</span>
                </button>
              )
            })}
          </div>

          {/* Isolated Map Wrapper at zIndex: 1 so Leaflet panes (z-index 400) never cover overlay controls */}
          {!loading && (
            <div style={{ position: 'absolute', inset: 0, zIndex: 1 }}>
              <MapContainer
                key={rotation}
                crs={L.CRS.Simple}
                bounds={rotationConfig.bounds}
                maxBounds={rotationConfig.bounds}
                maxBoundsViscosity={0.85}
                minZoom={-1.5}
                maxZoom={2}
                zoomSnap={0.1}
                style={{ height: '100%', width: '100%', backgroundColor: '#C0DDA5' }}
                zoomControl={false}
              >
                <ImageOverlay
                  url={rotationConfig.imageUrl}
                  bounds={rotationConfig.bounds}
                />
                <MapInstanceBridge
                  onMapReady={setMapInstance}
                  selectedPin={selectedPin}
                  bounds={rotationConfig.bounds}
                  transformCoords={rotationConfig.transformCoords}
                />
                {filteredPins.map((pin) => {
                  const pos = rotationConfig.transformCoords(pin.latitude, pin.longitude)
                  return (
                    <PinMarker
                      key={pin.id}
                      pin={pin}
                      position={pos}
                      isSelected={selectedPin?.id === pin.id}
                      eventCount={getEventsForPin(pin).length}
                      onClick={handlePinClick}
                    />
                  )
                })}
              </MapContainer>
            </div>
          )}

          {loading && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                zIndex: 10,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#FFFFFF',
              }}
            >
              <div style={{ textAlign: 'center' }}>
                <Loader2 size={24} className="animate-spin" style={{ color: '#EB1C24', margin: '0 auto 8px' }} />
                <p style={{ fontSize: 13, color: '#717171' }}>Loading campus map…</p>
              </div>
            </div>
          )}

          {/* Mobile Bottom Sheet at zIndex: 1010 */}
          <div
            className="md:hidden"
            style={{ position: 'absolute', inset: 0, zIndex: 1010, pointerEvents: 'none' }}
          >
            <div style={{ position: 'absolute', inset: 0, pointerEvents: 'auto', display: selectedPin ? 'block' : 'none' }}>
              <BottomSheet
                pin={selectedPin}
                linkedEvents={selectedPinEvents}
                onOpenLinkModal={openLinkModalForPin}
                onUnlinkEvent={handleUnlinkEvent}
                onClose={handleCloseSheet}
              />
            </div>
          </div>
        </div>

        {/* Desktop Sidebar */}
        <div
          className="hidden md:flex md:col-span-4 flex-col gap-3"
          style={{ height: '100%', overflow: 'hidden' }}
        >
          {/* Desktop search pill */}
          <div className="search-pill" style={{ backgroundColor: '#FFFFFF', border: '1px solid #DDDDDD' }}>
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: '9999px',
                backgroundColor: '#EB1C24',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Search size={14} style={{ color: '#FFFFFF' }} />
            </div>
            <input
              style={{
                background: 'transparent',
                flex: 1,
                outline: 'none',
                fontSize: 13,
                color: '#222222',
                fontFamily: 'inherit',
                fontWeight: 500,
              }}
              placeholder="Search campus buildings…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Desktop category filter chips */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {CATEGORIES.map((cat) => {
              const isActive = searchQuery === cat
              return (
                <button
                  key={cat}
                  onClick={() => setSearchQuery(searchQuery === cat ? '' : cat)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '9999px',
                    fontSize: 12,
                    fontWeight: 600,
                    border: isActive ? 'none' : '1px solid #DDDDDD',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    backgroundColor: isActive ? '#000000' : '#FFFFFF',
                    color: isActive ? '#FFFFFF' : '#222222',
                    boxShadow: isActive ? '0 2px 8px rgba(0,0,0,0.14)' : '0 1px 4px rgba(0,0,0,0.06)',
                  }}
                >
                  {cat}
                </button>
              )
            })}
          </div>

          {/* Selected Place & Linked Events Card (Desktop) */}
          {selectedPin && (
            <div
              style={{
                padding: '12px 14px',
                borderRadius: 12,
                backgroundColor: '#FFF5F5',
                border: '1.5px solid #EB1C24',
                boxShadow: '0 2px 10px rgba(235,28,36,0.1)',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                <div style={{ minWidth: 0 }}>
                  <span style={{ fontSize: 10, fontWeight: 800, color: '#EB1C24', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Selected Place · {selectedPin.category}
                  </span>
                  <h4 style={{ fontSize: 13.5, fontWeight: 800, color: '#222222', margin: '2px 0 0', lineHeight: 1.25 }}>
                    {selectedPin.name}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => openLinkModalForPin(selectedPin)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    padding: '5px 10px',
                    borderRadius: '9999px',
                    fontSize: 11,
                    fontWeight: 700,
                    backgroundColor: '#EB1C24',
                    color: '#FFFFFF',
                    border: 'none',
                    cursor: 'pointer',
                    flexShrink: 0,
                  }}
                >
                  <Link2 size={11} />
                  <span>Link Event</span>
                </button>
              </div>

              {selectedPinEvents.length === 0 ? (
                <p style={{ fontSize: 11.5, color: '#717171', margin: 0 }}>
                  No events linked to this place yet. Click <strong>Link Event</strong> to attach one.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 130, overflowY: 'auto' }}>
                  {selectedPinEvents.map((ev) => (
                    <div
                      key={ev.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 8,
                        padding: '7px 10px',
                        borderRadius: 10,
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #FECDD3',
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <p style={{ fontSize: 12, fontWeight: 700, color: '#222222', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {ev.title}
                        </p>
                        <p style={{ fontSize: 10.5, color: '#717171', margin: '1px 0 0' }}>
                          {ev.society_name} · {new Date(ev.event_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleUnlinkEvent(ev.id)}
                        title="Unlink event from this place"
                        style={{
                          padding: '4px 6px',
                          borderRadius: 6,
                          border: '1px solid #E5E7EB',
                          backgroundColor: '#FFFFFF',
                          color: '#717171',
                          cursor: 'pointer',
                          flexShrink: 0,
                        }}
                      >
                        <Unlink size={11} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Location cards */}
          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8, paddingRight: 2 }}>
            {filteredPins.map((pin) => {
              const isSelected = selectedPin?.id === pin.id
              const pinEvents = getEventsForPin(pin)
              return (
                <div
                  key={pin.id}
                  onClick={() => setSelectedPin(pin)}
                  style={{
                    padding: '12px 14px',
                    borderRadius: 12,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    backgroundColor: isSelected ? '#FFF5F5' : '#FFFFFF',
                    border: isSelected ? '1.5px solid #EB1C24' : '1px solid #DDDDDD',
                    boxShadow: isSelected ? '0 2px 12px rgba(235,28,36,0.14)' : '0 1px 4px rgba(0,0,0,0.06)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4, gap: 6 }}>
                    <span style={{ fontSize: 11, fontWeight: 600, color: '#717171', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {pin.category}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      {pinEvents.length > 0 && (
                        <span
                          style={{
                            fontSize: 10,
                            fontWeight: 700,
                            padding: '1px 7px',
                            borderRadius: '9999px',
                            backgroundColor: '#ECFDF5',
                            color: '#059669',
                            border: '1px solid #A7F3D0',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 3,
                          }}
                        >
                          <Calendar size={10} />
                          {pinEvents.length} {pinEvents.length === 1 ? 'Event' : 'Events'}
                        </span>
                      )}
                      <span style={{ fontSize: 12, fontWeight: 700, color: '#F59E0B' }}>★ {pin.rating}</span>
                    </div>
                  </div>
                  <h4 style={{ fontSize: 13, fontWeight: 700, color: '#222222', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {pin.name}
                  </h4>
                  <p style={{ fontSize: 11, color: '#717171', margin: '3px 0 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {pin.description}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
                    <span style={{ fontSize: 10.5, color: '#9CA3AF', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '62%' }}>
                      {pinEvents.length > 0 ? `Next: ${pinEvents[0].title}` : pin.distance_metric || 'Tap to view on map'}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelectedPin(pin)
                        openLinkModalForPin(pin)
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        padding: '3px 9px',
                        borderRadius: '9999px',
                        fontSize: 10.5,
                        fontWeight: 700,
                        backgroundColor: '#FFFFFF',
                        color: '#EB1C24',
                        border: '1px solid #FECDD3',
                        cursor: 'pointer',
                        flexShrink: 0,
                      }}
                    >
                      <Link2 size={10} />
                      <span>Link Event</span>
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Link Event to Place Modal */}
      {showLinkModal && (
        <div
          onClick={() => setShowLinkModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 2500,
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
              maxWidth: 460,
              backgroundColor: '#FFFFFF',
              borderRadius: 16,
              border: '1px solid #DDDDDD',
              boxShadow: '0 20px 48px rgba(0,0,0,0.2)',
              padding: 22,
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: '9999px',
                    backgroundColor: '#FFF5F5',
                    color: '#EB1C24',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <MapPin size={17} />
                </div>
                <div>
                  <h3 style={{ fontSize: 16, fontWeight: 800, color: '#222222', margin: 0 }}>
                    Link Event to Campus Place
                  </h3>
                  <p style={{ fontSize: 11.5, color: '#717171', margin: '2px 0 0' }}>
                    Connect an existing event or create a new one on the map
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowLinkModal(false)}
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
                <X size={15} />
              </button>
            </div>

            {/* Mode Switch Tabs */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 16, padding: 4, borderRadius: 12, backgroundColor: '#F3F4F6' }}>
              {[
                { id: 'existing', label: 'Link Existing Event', icon: Link2 },
                { id: 'create', label: 'Create & Link New', icon: Plus },
              ].map((m) => {
                const active = linkMode === m.id
                const Icon = m.icon
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setLinkMode(m.id)}
                    style={{
                      padding: '8px 10px',
                      borderRadius: 9,
                      border: 'none',
                      backgroundColor: active ? '#FFFFFF' : 'transparent',
                      color: active ? '#222222' : '#6B7280',
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 5,
                      boxShadow: active ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
                    }}
                  >
                    <Icon size={13} />
                    <span>{m.label}</span>
                  </button>
                )
              })}
            </div>

            {linkMode === 'existing' ? (
              <form onSubmit={handleLinkExistingEvent} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: '#222222', display: 'block', marginBottom: 6 }}>
                    1. Choose Campus Place
                  </label>
                  <select
                    className="input-standard"
                    value={targetPinId}
                    onChange={(e) => setTargetPinId(e.target.value)}
                    required
                  >
                    {pins.map((p) => (
                      <option key={p.id} value={p.id}>
                        [{p.category}] {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: '#222222', display: 'block', marginBottom: 6 }}>
                    2. Choose Event to Link
                  </label>
                  <select
                    className="input-standard"
                    value={selectedEventId}
                    onChange={(e) => setSelectedEventId(e.target.value)}
                    required
                  >
                    {events.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        {ev.title} ({ev.society_name}) — {ev.venue}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                  <button
                    type="button"
                    onClick={() => setShowLinkModal(false)}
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
                    disabled={linkingBusy}
                  >
                    {linkingBusy ? <Loader2 size={14} className="animate-spin" /> : <Link2 size={14} />}
                    <span>Link Event to Place</span>
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleCreateAndLinkEvent} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: '#222222', display: 'block', marginBottom: 5 }}>
                    Campus Place
                  </label>
                  <select
                    className="input-standard"
                    value={targetPinId}
                    onChange={(e) => setTargetPinId(e.target.value)}
                    required
                  >
                    {pins.map((p) => (
                      <option key={p.id} value={p.id}>
                        [{p.category}] {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: '#222222', display: 'block', marginBottom: 5 }}>
                    Event Title
                  </label>
                  <input
                    className="input-standard"
                    placeholder="e.g. Hostel Night Jam / Coding Sprint"
                    value={newEventForm.title}
                    onChange={(e) => setNewEventForm((f) => ({ ...f, title: e.target.value }))}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700, color: '#222222', display: 'block', marginBottom: 5 }}>
                      Society / Host
                    </label>
                    <input
                      className="input-standard"
                      placeholder="e.g. CCS, Mudra"
                      value={newEventForm.society_name}
                      onChange={(e) => setNewEventForm((f) => ({ ...f, society_name: e.target.value }))}
                      required
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700, color: '#222222', display: 'block', marginBottom: 5 }}>
                      Category
                    </label>
                    <select
                      className="input-standard"
                      value={newEventForm.category}
                      onChange={(e) => setNewEventForm((f) => ({ ...f, category: e.target.value }))}
                    >
                      {['Tech', 'Non-Tech', 'Hackathons', 'Prizes Only', 'Refreshments'].map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: '#222222', display: 'block', marginBottom: 5 }}>
                    Date &amp; Time
                  </label>
                  <input
                    type="datetime-local"
                    className="input-standard"
                    value={newEventForm.event_date}
                    onChange={(e) => setNewEventForm((f) => ({ ...f, event_date: e.target.value }))}
                    required
                  />
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: '#222222', display: 'block', marginBottom: 5 }}>
                    Short Description
                  </label>
                  <textarea
                    className="input-standard resize-none"
                    rows={2}
                    placeholder="What is happening at this location?"
                    value={newEventForm.description}
                    onChange={(e) => setNewEventForm((f) => ({ ...f, description: e.target.value }))}
                  />
                </div>

                <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                  <button
                    type="button"
                    onClick={() => setShowLinkModal(false)}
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
                    disabled={linkingBusy}
                  >
                    {linkingBusy ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                    <span>Create &amp; Link Event</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
