export interface Attendee {
  id?: string
  name: string
  email: string
  designation: string
  createdAt?: string
}

export interface Speaker {
  id?: string
  name: string
  bio: string
  image?: string
  company?: string
  position?: string
}

export interface Session {
  id?: string
  title: string
  description: string
  time: string
  duration: string
  speakerId: string
  speaker?: Speaker
}

export interface DesignationBreakdown {
  designation: string
  count: number
}

