import type { ContactInfo } from '../types/resume'
import { normalizeUrl } from './duration'

export function getProfileLinks(contact: ContactInfo) {
  return ([
    { label: 'LinkedIn', url: contact.linkedin },
    { label: 'GitHub', url: contact.github },
    { label: 'LeetCode', url: contact.leetcode },
    { label: 'Portfolio', url: contact.portfolio },
  ] as const).flatMap(({ label, url }) => {
    const href = normalizeUrl(url?.trim() ?? '')
    return href ? [{ label, href }] : []
  })
}
