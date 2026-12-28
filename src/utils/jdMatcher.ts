import type { ResumeData } from '../types/resume'

const KNOWN_SKILLS = [
  'C#',
  '.NET 8',
  '.NET Core',
  '.NET',
  'ASP.NET Core Web API',
  'ASP.NET Core',
  'ASP.NET MVC',
  'ASP.NET Web Forms',
  'Web API',
  'Entity Framework Core',
  'Entity Framework',
  'EF Core',
  'Dapper',
  'LINQ',
  'Dependency Injection',
  'Middleware',
  'Async/Await',
  'React Native',
  'React.js',
  'React',
  'Next.js',
  'Angular',
  'Vue.js',
  'Vue',
  'TypeScript',
  'JavaScript',
  'jQuery',
  'HTML5',
  'CSS3',
  'Tailwind CSS',
  'Tailwind',
  'Radix UI',
  'Microservices',
  'Micro Frontends',
  'Clean Architecture',
  'CQRS',
  'SOA',
  'Event-Driven Architecture',
  'Design Patterns',
  'OOP',
  'SOLID',
  'REST API',
  'RESTful APIs',
  'GraphQL',
  'gRPC',
  'Microsoft Azure',
  'Azure AKS',
  'AKS',
  'App Services',
  'Azure Functions',
  'Blob Storage',
  'Azure SQL',
  'Service Bus',
  'Key Vault',
  'Active Directory',
  'Azure DevOps',
  'Azure',
  'AWS EKS',
  'EKS',
  'MSK',
  'SNS',
  'SES',
  'SQS',
  'RDS',
  'ECS',
  'Lambda',
  'S3',
  'AWS',
  'GCP',
  'Docker',
  'Kubernetes',
  'Terraform',
  'CI/CD',
  'GitHub Actions',
  'Jenkins',
  'IIS',
  'SQL Server',
  'T-SQL',
  'Stored Procedures',
  'Query Optimization',
  'Indexing',
  'PostgreSQL',
  'MySQL',
  'MongoDB',
  'Cosmos DB',
  'Oracle',
  'Redis',
  'Elasticsearch',
  'RabbitMQ',
  'Kafka',
  'JWT',
  'JWKS',
  'OAuth 2.0',
  'OAuth',
  'OWIN',
  'OpenID',
  'SAML',
  'xUnit',
  'NUnit',
  'Jest',
  'Playwright',
  'Cypress',
  'Postman',
  'SonarQube',
  'Datadog',
  'Grafana',
  'Prometheus',
  'Serilog',
  'NLog',
  'Log4net',
  'Health Checks',
  'Cursor',
  'GitHub Copilot',
  'ChatGPT',
  'Python',
  'Node.js',
  'Java',
  'Go',
  'Agile',
  'Scrum',
  'JIRA',
  'Git',
  'TFS',
  'Technical Lead',
  'Code Review',
  'Mentoring',
  'Solution Design',
  'System Design',
  'Microfrontend',
]

export interface JdPreset {
  id: string
  label: string
  text: string
}

export const JD_PRESETS: JdPreset[] = [
  {
    id: 'dotnet-lead',
    label: '.NET Tech Lead',
    text: 'Looking for a .NET Technical Lead with 8+ years experience in C#, .NET 8, ASP.NET Core Web API, Microservices, Clean Architecture, CQRS, Entity Framework Core, Dapper, SQL Server, Azure AKS, Docker, Kubernetes, CI/CD, GitHub Actions, Redis, JWT, OAuth 2.0, xUnit, Mentoring, Code Review, and Agile Scrum.',
  },
  {
    id: 'fullstack-react',
    label: 'Full Stack React + .NET',
    text: 'Senior Full Stack Engineer skilled in React, Next.js, TypeScript, Tailwind CSS, ASP.NET Core Web API, C#, .NET 8, GraphQL, REST API, SQL Server, PostgreSQL, MongoDB, Docker, Azure DevOps, Jest, xUnit, Playwright, and CI/CD.',
  },
  {
    id: 'cloud-architect',
    label: 'Cloud Architect (Azure/AWS)',
    text: 'Seeking an Azure & AWS Cloud Developer / Lead with hands-on Microservices, Event-Driven Architecture, Service Bus, RabbitMQ, Kafka, Azure AKS, Azure Functions, Key Vault, Lambda, EKS, S3, Terraform, Docker, Kubernetes, Datadog, Serilog, SonarQube, and Solution Design.',
  },
]

export interface JdMatchResult {
  score: number
  matched: string[]
  missing: string[]
  totalKeywords: number
}

function buildResumeCorpus(resume: ResumeData): string {
  const parts: string[] = [
    resume.headline,
    resume.summary,
    resume.coreCompetencies.join(' '),
    resume.technicalSkills.map((g) => `${g.category} ${g.items.join(' ')}`).join(' '),
    resume.domainKnowledge.join(' '),
    resume.leadership.join(' '),
    resume.experience.map((e) => `${e.role} ${e.company} ${e.bullets.join(' ')}`).join(' '),
    resume.projects.map((p) => `${p.name} ${p.role} ${p.description} ${p.technologies.join(' ')}`).join(' '),
    resume.certifications.join(' '),
    resume.awards.join(' '),
  ]
  return parts.join(' ').toLowerCase()
}

function containsTerm(haystackLower: string, term: string): boolean {
  const escaped = term.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  // Use boundary logic that works with C#, .NET, CI/CD
  const pattern = new RegExp(`(^|[^a-z0-9])${escaped}($|[^a-z0-9])`, 'i')
  return pattern.test(haystackLower)
}

export function matchJobDescription(resume: ResumeData, jdText: string): JdMatchResult {
  const cleaned = jdText.trim()
  if (!cleaned) {
    return { score: 0, matched: [], missing: [], totalKeywords: 0 }
  }
  const jdLower = cleaned.toLowerCase()
  const corpus = buildResumeCorpus(resume)

  // Also include resume's own technical skill tokens so custom uploaded skills match too
  const dynamicSkills = resume.technicalSkills
    .flatMap((g) => g.items)
    .map((s) => s.replace(/\([^)]*\)/g, '').trim())
    .filter((s) => s.length >= 2 && s.length <= 28)

  const candidateTerms = Array.from(new Set([...KNOWN_SKILLS, ...dynamicSkills]))

  // Sort longer phrases first to avoid noisy sub-token duplicates
  candidateTerms.sort((a, b) => b.length - a.length)

  const requested: string[] = []
  const seenLower = new Set<string>()
  for (const term of candidateTerms) {
    const key = term.toLowerCase()
    if (seenLower.has(key)) continue
    if (containsTerm(jdLower, term)) {
      // Avoid adding generic ".NET" if ".NET 8" or ".NET Core" already matched and it's redundant
      if (key === '.net' && (seenLower.has('.net 8') || seenLower.has('.net core'))) continue
      if (key === 'react' && seenLower.has('react.js')) continue
      if (key === 'vue' && seenLower.has('vue.js')) continue
      if (key === 'ef core' && seenLower.has('entity framework core')) continue
      if (key === 'oauth' && seenLower.has('oauth 2.0')) continue
      if (key === 'rest api' && seenLower.has('restful apis')) continue
      seenLower.add(key)
      requested.push(term)
    }
  }

  const matched: string[] = []
  const missing: string[] = []

  for (const term of requested) {
    // Allow minor aliases
    const found =
      containsTerm(corpus, term) ||
      (term.toLowerCase() === 'ef core' && containsTerm(corpus, 'entity framework core')) ||
      (term.toLowerCase() === 'code review' && containsTerm(corpus, 'code reviews')) ||
      (term.toLowerCase() === 'rest api' &&
        (containsTerm(corpus, 'rest apis') || containsTerm(corpus, 'restful apis'))) ||
      (term.toLowerCase() === 'microfrontend' && containsTerm(corpus, 'micro frontends')) ||
      (term.toLowerCase() === 'tailwind' && containsTerm(corpus, 'tailwind css'))

    if (found) matched.push(term)
    else missing.push(term)
  }

  const totalKeywords = requested.length
  const score = totalKeywords === 0 ? 0 : Math.round((matched.length / totalKeywords) * 100)
  return { score, matched, missing, totalKeywords }
}

export function textMatchesTerm(text: string, term: string): boolean {
  if (!term.trim()) return false
  return text.toLowerCase().includes(term.trim().toLowerCase())
}

export function buildRecruiterPitch(resume: ResumeData, match?: JdMatchResult | null): string {
  const topCompanies = resume.experience
    .slice(0, 3)
    .map((e) => e.company)
    .filter(Boolean)
    .join(', ')
  const lines = [
    `Candidate Snapshot: ${resume.name}`,
    `Role: ${resume.headline}`,
    `Location: ${resume.contact.location}`,
    `Experience Highlights: ${topCompanies || 'Enterprise software delivery'}`,
    resume.contact.availability ? `Availability: ${resume.contact.availability}` : '',
    match && match.totalKeywords > 0
      ? `JD Keyword Match: ${match.score}% (${match.matched.length}/${match.totalKeywords} matched: ${match.matched.slice(0, 10).join(', ')})`
      : '',
    `Contact: ${resume.contact.email} | ${resume.contact.phone}`,
    resume.contact.linkedin ? `LinkedIn: ${resume.contact.linkedin}` : '',
    resume.contact.github ? `GitHub: ${resume.contact.github}` : '',
  ]
  return lines.filter(Boolean).join('\n')
}
