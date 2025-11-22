import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Clock, User } from 'lucide-react'
import { sessionsApi, speakersApi } from '../services/api'
import type { Session, Speaker } from '../types'

const SessionsSpeakers = () => {
  const [sessions, setSessions] = useState<Session[]>([])
  const [speakers, setSpeakers] = useState<Speaker[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [sessionsData, speakersData] = await Promise.all([
          sessionsApi.getAll(),
          speakersApi.getAll(),
        ])

        // Enrich sessions with speaker data
        const enrichedSessions = sessionsData.map(session => ({
          ...session,
          speaker: speakersData.find(s => s.id === session.speakerId),
        }))

        setSessions(enrichedSessions)
        setSpeakers(speakersData)
      } catch (error) {
        console.error('Error fetching sessions and speakers:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  if (loading) {
    return (
      <section id="sessions" className="py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">Loading sessions...</div>
        </div>
      </section>
    )
  }

  return (
    <section id="sessions" className="py-20 bg-gradient-to-b from-white to-gray-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4 gradient-text">
            Sessions & Speakers
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Discover amazing sessions led by industry experts
          </p>
        </motion.div>

        {sessions.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            No sessions available yet. Check back soon!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {sessions.map((session, index) => (
              <motion.div
                key={session.id || index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="glass-effect rounded-2xl p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2"
              >
                <div className="mb-4">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    {session.title}
                  </h3>
                  <p className="text-gray-600 mb-4">{session.description}</p>
                </div>

                {session.speaker && (
                  <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-200">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold text-lg">
                      {session.speaker.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{session.speaker.name}</p>
                      {session.speaker.position && (
                        <p className="text-sm text-gray-500">{session.speaker.position}</p>
                      )}
                      {session.speaker.company && (
                        <p className="text-sm text-gray-500">{session.speaker.company}</p>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <Clock size={16} />
                    <span>{session.time}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <User size={16} />
                    <span>{session.duration}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default SessionsSpeakers

