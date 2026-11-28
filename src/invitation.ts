export type InvitationData = {
  host: string
  eventTitle: string
  date: string
  eventDate: string
  time: string
  calendarStart: string
  calendarDurationMinutes: number
  whatsappNumber: string
  venue: string
  address: string
  mapsDestination: string
  dressCode: string
  invitationMessage: string
  hostMessage: string
  closingMessage: string
  heroImage: string
  hostPhoto: string
  hostPhotoAlt: string
}

const invitationData = document.getElementById('invitation-data')

if (!invitationData?.textContent) {
  throw new Error('Invitation details are missing from index.html.')
}

export const invitation = JSON.parse(invitationData.textContent) as InvitationData
