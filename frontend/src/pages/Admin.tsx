import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts'
import { Lock, Users, UserPlus, X, Edit, Trash2, Plus, LogOut, User as UserIcon, Calendar, Clock } from 'lucide-react'
import { adminApi, attendeesApi, speakersApi, sessionsApi } from '../services/api'
import toast from 'react-hot-toast'
import type { Attendee, Speaker, Session, DesignationBreakdown } from '../types'

const COLORS = ['#0ea5e9', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#ef4444', '#6366f1']

const Admin = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<'attendees' | 'speakers' | 'sessions' | 'stats'>('attendees')
  
  const [attendees, setAttendees] = useState<Attendee[]>([])
  const [speakers, setSpeakers] = useState<Speaker[]>([])
  const [sessions, setSessions] = useState<Session[]>([])
  const [designationData, setDesignationData] = useState<DesignationBreakdown[]>([])
  
  const [showSpeakerForm, setShowSpeakerForm] = useState(false)
  const [showSessionForm, setShowSessionForm] = useState(false)
  const [editingSpeaker, setEditingSpeaker] = useState<Speaker | null>(null)
  const [editingSession, setEditingSession] = useState<Session | null>(null)
  
  const [speakerForm, setSpeakerForm] = useState({
    name: '',
    bio: '',
    company: '',
    position: '',
    image: '',
  })
  
  const [sessionForm, setSessionForm] = useState({
    title: '',
    description: '',
    time: '',
    duration: '',
    speakerId: '',
  })

  const navigate = useNavigate()

  useEffect(() => {
    // Check if already authenticated
    const token = localStorage.getItem('admin_token')
    if (token) {
      setIsAuthenticated(true)
      loadData()
    }
  }, [])

  useEffect(() => {
    if (isAuthenticated) {
      loadData()
    }
  }, [isAuthenticated, activeTab])

  const loadData = async () => {
    try {
      if (activeTab === 'attendees' || activeTab === 'stats') {
        const [attendeesData, breakdown] = await Promise.all([
          attendeesApi.getAll(),
          attendeesApi.getByDesignation(),
        ])
        setAttendees(attendeesData)
        setDesignationData(breakdown)
      } else if (activeTab === 'speakers') {
        const speakersData = await speakersApi.getAll()
        setSpeakers(speakersData)
      } else if (activeTab === 'sessions') {
        const sessionsData = await sessionsApi.getAll()
        setSessions(sessionsData)
      }
    } catch (error: any) {
      if (error.response?.status === 401) {
        handleLogout()
      } else {
        toast.error('Error loading data')
      }
    }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await adminApi.login(password)
      localStorage.setItem('admin_token', response.token)
      setIsAuthenticated(true)
      toast.success('Login successful!')
      loadData()
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Invalid password')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('admin_token')
    setIsAuthenticated(false)
    setPassword('')
    navigate('/')
  }

  const handleSpeakerSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editingSpeaker) {
        await speakersApi.update(editingSpeaker.id!, speakerForm)
        toast.success('Speaker updated successfully')
      } else {
        await speakersApi.create(speakerForm)
        toast.success('Speaker added successfully')
      }
      setShowSpeakerForm(false)
      setEditingSpeaker(null)
      setSpeakerForm({ name: '', bio: '', company: '', position: '', image: '' })
      loadData()
    } catch (error) {
      toast.error('Error saving speaker')
    }
  }

  const handleSessionSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editingSession) {
        await sessionsApi.update(editingSession.id!, sessionForm)
        toast.success('Session updated successfully')
      } else {
        await sessionsApi.create(sessionForm)
        toast.success('Session added successfully')
      }
      setShowSessionForm(false)
      setEditingSession(null)
      setSessionForm({ title: '', description: '', time: '', duration: '', speakerId: '' })
      loadData()
    } catch (error) {
      toast.error('Error saving session')
    }
  }

  const handleDeleteSpeaker = async (id: string) => {
    if (!confirm('Are you sure you want to delete this speaker?')) return
    
    try {
      await speakersApi.delete(id)
      toast.success('Speaker deleted successfully')
      loadData()
    } catch (error) {
      toast.error('Error deleting speaker')
    }
  }

  const handleDeleteSession = async (id: string) => {
    if (!confirm('Are you sure you want to delete this session?')) return
    
    try {
      await sessionsApi.delete(id)
      toast.success('Session deleted successfully')
      loadData()
    } catch (error) {
      toast.error('Error deleting session')
    }
  }

  const openSpeakerForm = (speaker?: Speaker) => {
    if (speaker) {
      setEditingSpeaker(speaker)
      setSpeakerForm({
        name: speaker.name,
        bio: speaker.bio,
        company: speaker.company || '',
        position: speaker.position || '',
        image: speaker.image || '',
      })
    } else {
      setEditingSpeaker(null)
      setSpeakerForm({ name: '', bio: '', company: '', position: '', image: '' })
    }
    setShowSpeakerForm(true)
  }

  const openSessionForm = async (session?: Session) => {
    // Ensure speakers are loaded for the dropdown
    if (speakers.length === 0) {
      try {
        const speakersData = await speakersApi.getAll()
        setSpeakers(speakersData)
      } catch (error) {
        toast.error('Error loading speakers')
        return
      }
    }

    if (session) {
      setEditingSession(session)
      setSessionForm({
        title: session.title,
        description: session.description,
        time: session.time,
        duration: session.duration,
        speakerId: session.speakerId,
      })
    } else {
      setEditingSession(null)
      setSessionForm({ title: '', description: '', time: '', duration: '', speakerId: '' })
    }
    setShowSessionForm(true)
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800 p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl"
        >
          <div className="text-center mb-8">
            <Lock className="mx-auto text-primary-600 mb-4" size={48} />
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Login</h1>
            <p className="text-gray-600">Enter password to access admin panel</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">
                Password
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                placeholder="Enter admin password"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-primary-600 to-primary-500 text-white font-semibold py-3 px-6 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <header className="bg-white shadow-lg sticky top-0 z-40">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold gradient-text">NOVA Admin Panel</h1>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-primary-600 transition-colors"
            >
              <LogOut size={20} />
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          {(['attendees', 'speakers', 'sessions', 'stats'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 rounded-lg font-semibold transition-all duration-300 ${
                activeTab === tab
                  ? 'bg-primary-600 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'attendees' && (
            <motion.div
              key="attendees"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="glass-effect rounded-2xl p-8"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-3xl font-bold text-gray-900">Attendees</h2>
                <div className="flex items-center gap-2 text-gray-600">
                  <Users size={24} />
                  <span className="font-semibold">{attendees.length} Total</span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Email</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Designation</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Registered</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendees.map((attendee) => (
                      <tr key={attendee.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4">{attendee.name}</td>
                        <td className="py-3 px-4 text-gray-600">{attendee.email}</td>
                        <td className="py-3 px-4">
                          <span className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm font-semibold">
                            {attendee.designation}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-gray-600 text-sm">
                          {attendee.createdAt ? new Date(attendee.createdAt).toLocaleDateString() : 'N/A'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {activeTab === 'speakers' && (
            <motion.div
              key="speakers"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="glass-effect rounded-2xl p-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-3xl font-bold text-gray-900">Speakers</h2>
                  <button
                    onClick={() => openSpeakerForm()}
                    className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                  >
                    <Plus size={20} />
                    Add Speaker
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {speakers.map((speaker) => (
                    <div
                      key={speaker.id}
                      className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold text-xl">
                          {speaker.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => openSpeakerForm(speaker)}
                            className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                          >
                            <Edit size={18} />
                          </button>
                          <button
                            onClick={() => handleDeleteSpeaker(speaker.id!)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 mb-1">{speaker.name}</h3>
                      {speaker.position && (
                        <p className="text-sm text-gray-600 mb-1">{speaker.position}</p>
                      )}
                      {speaker.company && (
                        <p className="text-sm text-gray-500 mb-3">{speaker.company}</p>
                      )}
                      <p className="text-gray-600 text-sm">{speaker.bio}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'sessions' && (
            <motion.div
              key="sessions"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="glass-effect rounded-2xl p-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-3xl font-bold text-gray-900">Sessions</h2>
                  <button
                    onClick={() => openSessionForm()}
                    className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                  >
                    <Plus size={20} />
                    Add Session
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {sessions.map((session) => (
                    <div
                      key={session.id}
                      className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-gray-900 mb-2">{session.title}</h3>
                          <p className="text-gray-600 mb-4">{session.description}</p>
                        </div>
                        <div className="flex gap-2 ml-4">
                          <button
                            onClick={() => openSessionForm(session)}
                            className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                          >
                            <Edit size={18} />
                          </button>
                          <button
                            onClick={() => handleDeleteSession(session.id!)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Clock size={16} />
                          <span>{session.time}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar size={16} />
                          <span>{session.duration}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'stats' && (
            <motion.div
              key="stats"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="glass-effect rounded-2xl p-8"
            >
              <h2 className="text-3xl font-bold text-gray-900 mb-8">Attendee Statistics</h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">Designation Breakdown (Pie Chart)</h3>
                  <ResponsiveContainer width="100%" height={400}>
                    <PieChart>
                      <Pie
                        data={designationData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ designation, count }) => `${designation}: ${count}`}
                        outerRadius={120}
                        fill="#8884d8"
                        dataKey="count"
                      >
                        {designationData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">Designation Breakdown (Bar Chart)</h3>
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={designationData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="designation" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="count" fill="#0ea5e9" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Speaker Form Modal */}
        <AnimatePresence>
          {showSpeakerForm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => {
                setShowSpeakerForm(false)
                setEditingSpeaker(null)
              }}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-bold text-gray-900">
                    {editingSpeaker ? 'Edit Speaker' : 'Add Speaker'}
                  </h3>
                  <button
                    onClick={() => {
                      setShowSpeakerForm(false)
                      setEditingSpeaker(null)
                    }}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <X size={24} />
                  </button>
                </div>

                <form onSubmit={handleSpeakerSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Name *</label>
                    <input
                      type="text"
                      value={speakerForm.name}
                      onChange={(e) => setSpeakerForm({ ...speakerForm, name: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Bio *</label>
                    <textarea
                      value={speakerForm.bio}
                      onChange={(e) => setSpeakerForm({ ...speakerForm, bio: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                      rows={4}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Position</label>
                      <input
                        type="text"
                        value={speakerForm.position}
                        onChange={(e) => setSpeakerForm({ ...speakerForm, position: e.target.value })}
                        className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Company</label>
                      <input
                        type="text"
                        value={speakerForm.company}
                        onChange={(e) => setSpeakerForm({ ...speakerForm, company: e.target.value })}
                        className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Image URL</label>
                    <input
                      type="url"
                      value={speakerForm.image}
                      onChange={(e) => setSpeakerForm({ ...speakerForm, image: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-primary-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-primary-700 transition-colors"
                  >
                    {editingSpeaker ? 'Update Speaker' : 'Add Speaker'}
                  </button>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Session Form Modal */}
        <AnimatePresence>
          {showSessionForm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => {
                setShowSessionForm(false)
                setEditingSession(null)
              }}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-bold text-gray-900">
                    {editingSession ? 'Edit Session' : 'Add Session'}
                  </h3>
                  <button
                    onClick={() => {
                      setShowSessionForm(false)
                      setEditingSession(null)
                    }}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <X size={24} />
                  </button>
                </div>

                <form onSubmit={handleSessionSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Title *</label>
                    <input
                      type="text"
                      value={sessionForm.title}
                      onChange={(e) => setSessionForm({ ...sessionForm, title: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Description *</label>
                    <textarea
                      value={sessionForm.description}
                      onChange={(e) => setSessionForm({ ...sessionForm, description: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                      rows={4}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Time *</label>
                      <input
                        type="text"
                        value={sessionForm.time}
                        onChange={(e) => setSessionForm({ ...sessionForm, time: e.target.value })}
                        placeholder="e.g., 10:00 AM - 11:30 AM"
                        className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Duration *</label>
                      <input
                        type="text"
                        value={sessionForm.duration}
                        onChange={(e) => setSessionForm({ ...sessionForm, duration: e.target.value })}
                        placeholder="e.g., 90 mins"
                        className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Speaker *</label>
                    <select
                      value={sessionForm.speakerId}
                      onChange={(e) => setSessionForm({ ...sessionForm, speakerId: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                      required
                    >
                      <option value="">Select a speaker</option>
                      {speakers.map((speaker) => (
                        <option key={speaker.id} value={speaker.id}>
                          {speaker.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-primary-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-primary-700 transition-colors"
                  >
                    {editingSession ? 'Update Session' : 'Add Session'}
                  </button>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default Admin

