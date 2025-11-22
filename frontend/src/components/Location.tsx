import { motion } from 'framer-motion'
import { MapPin, Calendar, Clock } from 'lucide-react'

const Location = () => {
  return (
    <section id="location" className="py-20 bg-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4 gradient-text">
            Event Location
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Join us at our stunning venue
          </p>
        </motion.div>

        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Event Details */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <div className="glass-effect rounded-2xl p-8">
              <div className="flex items-start gap-4 mb-6">
                <MapPin className="text-primary-600 mt-1" size={24} />
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Venue</h3>
                  <p className="text-gray-600">
                    Amanora Park Town<br />
                    Hadapsar, Pune<br />
                    Maharashtra, India
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 mb-6">
                <Calendar className="text-primary-600 mt-1" size={24} />
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Date</h3>
                  <p className="text-gray-600">
                    Coming Soon<br />
                    Check back for updates
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <Clock className="text-primary-600 mt-1" size={24} />
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Time</h3>
                  <p className="text-gray-600">
                    9:00 AM - 6:00 PM<br />
                    Full day event
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Map */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="rounded-2xl overflow-hidden shadow-xl"
          >
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15132.863029027885!2d73.93045920088802!3d18.519149671183367!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bc2c22145c0bf1b%3A0x785e59a319ccc1cd!2sAmanora%20Park%20Town%2C%20Hadapsar%2C%20Pune%2C%20Maharashtra%2C%20India!5e0!3m2!1sen!2sca!4v1763792954333!5m2!1sen!2sca"
              width="100%"
              height="450"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full"
            />
          </motion.div>
        </div>
      </div>
    </section>
  )
}

export default Location

