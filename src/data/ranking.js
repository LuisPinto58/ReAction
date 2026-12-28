import { localDate } from './dates.js'

function monthOf(value) {
  if (typeof value !== 'string') return ''
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value.slice(0, 7)

  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : localDate(date).slice(0, 7)
}

function hasSameRate(left, right) {
  return left.participatingCount * right.eligibleCount === right.participatingCount * left.eligibleCount
}

export function calculateStartupRanking(startups, users, missionCompletions, wasteRecords, exchanges, month) {
  const firstDay = `${month}-01`
  const eligibleUsers = users.filter(
    (user) =>
      user.role === 'user' &&
      user.startupId != null &&
      typeof user.joinedAt === 'string' &&
      /^\d{4}-\d{2}-\d{2}/.test(user.joinedAt) &&
      user.joinedAt.slice(0, 10) <= firstDay,
  )
  const eligibleUserIds = new Set(eligibleUsers.map((user) => user.id))
  const participatingUserIds = new Set()
  const markParticipants = (userId) => {
    if (eligibleUserIds.has(userId)) participatingUserIds.add(userId)
  }

  missionCompletions.forEach((completion) => {
    if (monthOf(completion.completedAt) === month) markParticipants(completion.userId)
  })
  wasteRecords.forEach((record) => {
    if (monthOf(record.date) === month) markParticipants(record.userId)
  })
  exchanges.forEach((exchange) => {
    if (exchange.status !== 'accepted' || monthOf(exchange.acceptedAt) !== month) return
    markParticipants(exchange.fromUserId)
    markParticipants(exchange.toUserId)
  })

  const ranking = startups.map((startup) => {
    const startupUsers = eligibleUsers.filter((user) => user.startupId === startup.id)
    const participatingCount = startupUsers.filter((user) => participatingUserIds.has(user.id)).length
    const eligibleCount = startupUsers.length

    return {
      ...startup,
      eligibleCount,
      participatingCount,
      participation: eligibleCount ? Math.round((participatingCount / eligibleCount) * 100) : null,
      rank: null,
    }
  })

  ranking.sort((left, right) => {
    if (!left.eligibleCount || !right.eligibleCount) {
      if (left.eligibleCount !== right.eligibleCount) return right.eligibleCount - left.eligibleCount
      return left.name.localeCompare(right.name)
    }

    const leftRate = left.participatingCount * right.eligibleCount
    const rightRate = right.participatingCount * left.eligibleCount
    return rightRate - leftRate || left.name.localeCompare(right.name)
  })

  let previousRankedStartup = null
  ranking.forEach((startup, index) => {
    if (!startup.eligibleCount) return
    startup.rank = previousRankedStartup && hasSameRate(startup, previousRankedStartup)
      ? previousRankedStartup.rank
      : index + 1
    previousRankedStartup = startup
  })

  return ranking
}
