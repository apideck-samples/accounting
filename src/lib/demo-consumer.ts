import { randomUUID } from 'crypto'

const COOKIE_NAME = 'demo_consumer_id'
const PREFIX = 'demo-accounting-'
const PATTERN = new RegExp(`^${PREFIX}[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$`)

/**
 * Every visitor gets a random consumer ID, kept in an httpOnly cookie so that
 * connections survive an expired session. The server never accepts a consumer ID
 * from the query string or the request body: whoever picks the consumer ID can
 * read that consumer's data.
 *
 * In production, take the consumer ID from your own authenticated user instead.
 */
export const getDemoConsumerId = (cookieValue?: string): string =>
  cookieValue && PATTERN.test(cookieValue) ? cookieValue : `${PREFIX}${randomUUID()}`

export const demoConsumerCookie = (consumerId: string): string =>
  [
    `${COOKIE_NAME}=${consumerId}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${60 * 60 * 24 * 30}`,
    ...(process.env.NODE_ENV === 'production' ? ['Secure'] : [])
  ].join('; ')

export const DEMO_CONSUMER_COOKIE = COOKIE_NAME

/** Only these profile fields may come from the visitor. */
export const pickConsumerMetadata = (input: unknown) => {
  const source = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
  const text = (value: unknown) =>
    typeof value === 'string' && value ? value.slice(0, 500) : undefined
  return {
    userName: text(source.userName),
    email: text(source.email),
    image: text(source.image)
  }
}
