import { Link } from 'react-router-dom'
import { Shield } from 'lucide-react'

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white py-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div>
            <h3 className="text-2xl font-bold mb-4 gradient-text bg-clip-text text-transparent bg-gradient-to-r from-primary-400 to-primary-600">
              NOVA
            </h3>
            <p className="text-gray-400">
              Your premier event management platform. Making event registration simple and seamless.
            </p>
          </div>
          
          <div>
            <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-gray-400">
              <li>
                <a href="#sessions" className="hover:text-primary-400 transition-colors">
                  Sessions
                </a>
              </li>
              <li>
                <a href="#registration" className="hover:text-primary-400 transition-colors">
                  Register
                </a>
              </li>
              <li>
                <a href="#location" className="hover:text-primary-400 transition-colors">
                  Location
                </a>
              </li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-lg font-semibold mb-4">Admin</h4>
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 text-gray-400 hover:text-primary-400 transition-colors"
            >
              <Shield size={18} />
              Admin Login
            </Link>
          </div>
        </div>
        
        <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
          <p>&copy; {new Date().getFullYear()} NOVA. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer

