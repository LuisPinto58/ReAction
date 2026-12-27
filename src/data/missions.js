// Recebem dados e devolvem valores; as stores e as páginas chamam-nas. Nada aqui altera o estado.
import { localDate } from './dates'

// Constantes do formulário "Propose a mission"

export const MAX_PEOPLE_OPTIONS = [5, 8, 10, 12, 15, 20, 25, 30, 40, 50]
export const TIME_SLOTS = ['09:00', '12:30', '16:00', '17:30']
export const MISSION_DURATION_HOURS = 2 // o formulário não pede hora de fim: cada missão dura 2 h
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024
export const PHOTO_TYPES = ['image/jpeg', 'image/png']
export const TOP_MISSIONS = 3

// Semanas

export function startOfWeek(date = new Date()) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const daysSinceMonday = (d.getDay() + 6) % 7 // getDay(): domingo = 0
  d.setDate(d.getDate() - daysSinceMonday)
  return d
}

export function addDays(date, days) {
  const d = new Date(date)
  d.setDate(d.getDate() + days)
  return d
}

// Identificador da semana guarda-se em weekProposed
export function weekKey(date = new Date()) {
  return localDate(startOfWeek(date))
}

//A votação fecha ao domingo às 23:59
export function votingClosesAt(now = new Date()) {
  const sunday = addDays(startOfWeek(now), 6)
  sunday.setHours(23, 59, 59, 999)
  return sunday
}

//Texto: "Voting open · closes in 3 days" 
export function votingClosesLabel(now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const sunday = addDays(startOfWeek(now), 6)
  const daysLeft = Math.round((sunday - today) / 864e5) // 864e5 ms = 1 dia
  if (daysLeft <= 0) return 'Voting open · closes tonight'
  return `Voting open · closes in ${daysLeft} ${daysLeft === 1 ? 'day' : 'days'}`
}

export function toLocalDateTime(date) {
  const hh = String(date.getHours()).padStart(2, '0')
  const mm = String(date.getMinutes()).padStart(2, '0')
  return `${localDate(date)}T${hh}:${mm}`
}

export function parseDateTime(value) {
  return new Date(value)
}

export function addHours(isoDateTime, hours) {
  const d = parseDateTime(isoDateTime)
  d.setHours(d.getHours() + hours)
  return toLocalDateTime(d)
}

// Horários que se podem escolher numa proposta
export function nextWeekSlots(now = new Date()) {
  const monday = addDays(startOfWeek(now), 7)
  const slots = []
  for (let day = 0; day < 7; day++) {
    const date = addDays(monday, day)
    for (const time of TIME_SLOTS) {
      const value = `${localDate(date)}T${time}`
      slots.push({ value, label: `${formatDay(date)} · ${time}` })
    }
  }
  return slots
}

// Confirmação que a data de início cai na semana seguinte
export function isInNextWeek(isoDateTime, now = new Date()) {
  return weekKey(parseDateTime(isoDateTime)) === weekKey(addDays(now, 7))
}

const fmtDay = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
const fmtDayMonth = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' })
const fmtMonth = new Intl.DateTimeFormat('en-GB', { month: 'long' })

export function formatDay(date) {
  return fmtDay.format(date).replace(',', '')
}

export function monthName(date = new Date()) {
  return fmtMonth.format(date)
}

function timeOf(date) {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

function isAllDay(start, end) {
  return timeOf(start) === '00:00' && end - start >= 23 * 3600e3
}

function formatRange(start, end) {
  if (start.getMonth() === end.getMonth()) return `${start.getDate()}–${fmtDayMonth.format(end)}`
  return `${fmtDayMonth.format(start)} – ${fmtDayMonth.format(end)}`
}

const sameDay = (a, b) => localDate(a) === localDate(b)

export function formatMissionWhen({ start, end }) {
  const s = parseDateTime(start)
  const e = parseDateTime(end)
  if (!sameDay(s, e)) return formatRange(s, e)
  return `${formatDay(s)}, ${isAllDay(s, e) ? 'all day' : timeOf(s)}`
}

// Cartões do top 3: "11–15 Nov" · "Fri 15 Nov · 12:30"
export function formatTopWhen({ start, end }) {
  const s = parseDateTime(start)
  const e = parseDateTime(end)
  if (!sameDay(s, e)) return formatRange(s, e)
  return `${formatDay(s)} · ${isAllDay(s, e) ? 'all day' : timeOf(s)}`
}

// Local da missão: "Zone F · Garden", ou "Whole hub" quando não tem zona 
export function formatZone(zoneId, zones) {
  if (!zoneId) return 'Whole hub'
  const zone = zones.find((z) => z.id === zoneId)
  return zone ? `Zone ${zone.id} · ${zone.name}` : `Zone ${zoneId}`
}

// Estado da missão, igual para todos: 'scheduled' | 'ongoing' | 'closed' 
export function missionStatus(mission, now = new Date()) {
  if (now < parseDateTime(mission.start)) return 'scheduled'
  if (now < parseDateTime(mission.end)) return 'ongoing'
  return 'closed'
}

//Ordena por votos (mais votada primeiro). Em caso de empate, fica à frente a proposta mais antiga.
export function sortByVotes(missions, votesOf) {
  return [...missions].sort((a, b) => votesOf(b.id) - votesOf(a.id) || a.id - b.id)
}

// Código de 4 dígitos, diferente dos que já existem 
export function generateMissionCode(existingCodes = []) {
  let code
  do {
    code = String(Math.floor(1000 + Math.random() * 9000))
  } while (existingCodes.includes(code))
  return code
}

const COVER_GRADIENTS = [
  'linear-gradient(135deg, #1f5c43 0%, #5cd68a 100%)',
  'linear-gradient(135deg, #edf65d 0%, #5cd68a 100%)',
  'linear-gradient(135deg, #2f4a2a 0%, #edf65d 100%)',
  'linear-gradient(135deg, #dfe2df 0%, #193b30 100%)',
  'linear-gradient(135deg, #5cd68a 0%, #1f5c43 100%)',
]

export function coverBackground(mission) {
  if (mission.photo) return `center / cover no-repeat url("${mission.photo}")`
  return COVER_GRADIENTS[mission.id % COVER_GRADIENTS.length]
}

export function timeLeftLabel(to, now = new Date()) {
  const ms = to - now
  const days = Math.floor(ms / 864e5)
  if (days >= 1) return `${days} d left`
  const hours = Math.floor(ms / 3600e3)
  if (hours >= 1) return `${hours} h left`
  return `${Math.max(1, Math.ceil(ms / 60e3))} min left`
}

export function startsInLabel(start, now = new Date()) {
  return timeLeftLabel(start, now).replace(/^(.*) left$/, 'Starts in $1')
}