import Hero from '../components/Hero'
import SessionsSpeakers from '../components/SessionsSpeakers'
import Registration from '../components/Registration'
import Location from '../components/Location'
import Footer from '../components/Footer'

const Home = () => {
  return (
    <div className="min-h-screen">
      <Hero />
      <SessionsSpeakers />
      <Registration />
      <Location />
      <Footer />
    </div>
  )
}

export default Home

