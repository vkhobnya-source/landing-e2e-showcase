export const SITE_ORIGIN = process.env.E2E_BASE_URL ?? 'http://127.0.0.1:4173'
export const EDC_PATH = '/electronic-data-capture/'
export const BOOK_DEMO_PATH = '/book-a-demo/'
export const DEMO_URL = `${SITE_ORIGIN}${BOOK_DEMO_PATH}`

export const EXPECTED_EDC_TITLE =
  'Electronic Data Capture (EDC) Software for Clinical Trials | Aster EDC'
export const EXPECTED_BOOK_DEMO_TITLE = 'Book a Demo | Aster EDC'
export const EXPECTED_DESCRIPTION =
  'Aster EDC is a modern electronic data capture platform for clinical research teams. Book a demo.'

export const EDC_H1 = 'Electronic Data Capture with Aster EDC'

export const HERO_COPY = {
  valueProposition:
    'An all-in-one, easy-to-use EDC platform for modern clinical trials.',
  socialProof: 'Trusted by 500+ research teams across 50 therapeutic areas.',
}

export const STATS = [
  { value: '500', label: 'Active Clients' },
  { value: '50', label: 'Therapeutic Areas' },
  { value: '15,000+', label: 'Global Sites' },
] as const

export const EDC_HEADINGS = [
  'EDC',
  'Reporting and Analytics',
  'Building your first study in Aster EDC',
  'Choose the right EDC tier for your study',
  'Aster EDC Solutions',
  'Customer Testimonials',
  'Global security and compliance',
  'Frequently Asked Questions (FAQ)',
  'Book a Demo',
] as const

export const TIERS = [
  {
    number: 'Tier 01',
    name: 'EDC Essentials',
    detail: 'site-based clinical trials',
  },
  {
    number: 'Tier 02',
    name: 'EDC Plus',
    detail: 'Randomization, Medical Coding, and offline data capture',
  },
  {
    number: 'Tier 03',
    name: 'EDC Complete',
    detail: 'ePRO, eConsent, and remote data collection',
  },
] as const

export const SOLUTIONS = [
  'Study Start-Up',
  'Safety Reporting',
  'Reporting and Analytics',
  'Patient Engagement',
  'Medical Coding',
  'Data Integrations',
] as const

export const SOLUTION_LINKS = [
  `${SITE_ORIGIN}/reporting-advanced-analytics/`,
  `${SITE_ORIGIN}/patient-engagement/`,
  `${SITE_ORIGIN}/esource-integrations/`,
] as const

export const CASE_STUDIES = [
  {
    title: 'Accelerating a Pediatric Oncology Registry with Aster EDC',
    href: `${SITE_ORIGIN}/resources/pediatric-oncology-registry/`,
  },
  {
    title: 'Running Digital Cognition Assessments in Decentralized Trials',
    href: `${SITE_ORIGIN}/resources/digital-cognition-assessments/`,
  },
  {
    title: 'Delivering Real-Time Insights from Patient Registry Data',
    href: `${SITE_ORIGIN}/resources/patient-registry-insights/`,
  },
  {
    title: 'Reaching Underserved Communities with Remote Data Collection',
    href: `${SITE_ORIGIN}/resources/underserved-communities/`,
  },
] as const

export const COMPLIANCE_BADGE_ALTS = [
  'GDPR Compliant logo',
  'FISMA compliance icon badge',
  'FDA 21 CFR Part 11 icon badge',
  'ISO 27001 icon badge',
  'HITRUST icon badge',
  'HIPAA compliance icon badge',
  'ISO 27017 icon badge',
  'ISO 27018 icon badge',
] as const

export const FAQS = [
  {
    question: 'What is the difference between EDC and a CDMS?',
    answerSnippet:
      'Electronic Data Capture (EDC) refers specifically to the digital collection of clinical trial data via validated electronic Case Report Forms (eCRFs).',
  },
  {
    question: 'What does 21 CFR Part 11 compliance mean for an EDC system?',
    answerSnippet: '21 CFR Part 11',
  },
  {
    question: 'How long does it take to deploy a study on Aster EDC?',
    answerSnippet: 'Aster EDC',
  },
  {
    question: 'Can Aster EDC support decentralized and hybrid clinical trials?',
    answerSnippet: 'decentralized',
  },
] as const

export const FOOTER_LINKS = [
  { name: 'Electronic Data Capture (EDC) & CDMS', href: EDC_PATH },
  { name: 'Patient Engagement (ePRO, eConsent, & DCT)', href: '/patient-engagement/' },
  { name: 'eSource Integrations', href: '/esource-integrations/' },
  { name: 'Reporting & Advanced Analytics', href: '/reporting-advanced-analytics/' },
  { name: 'Medical Device & MedTech', href: '/medical-device-edc/' },
  { name: 'Biotech', href: '/electronic-data-capture-for-biotech/' },
  { name: 'Novel Therapeutics', href: '/novel-therapeutics/' },
  { name: 'Real-World Evidence (RWE)', href: '/real-world-data/' },
  { name: 'Academic Research', href: '/academic-research/' },
  { name: 'Hospitals & Health Systems', href: '/health-systems/' },
  { name: 'About Aster EDC', href: '/company/' },
  { name: 'News & Resources', href: '/resources/' },
  { name: 'Careers', href: '/company/#careers' },
  { name: 'LinkedIn', href: 'https://www.linkedin.com/company/aster-edc' },
  { name: 'Privacy Policy', href: '/privacy-policy/' },
  { name: 'Cookie Policy', href: '/cookie-policy/' },
  { name: 'Terms of Use', href: '/terms-of-use/' },
] as const

export const BOOK_DEMO_REQUIRED_FIELDS = [
  { label: 'First Name', name: 'firstname' },
  { label: 'Last Name', name: 'lastname' },
  { label: 'Email', name: 'emailaddress1' },
  { label: 'Phone number', name: 'mobilephone' },
  { label: 'Title', name: 'jobtitle' },
  { label: 'Company name', name: 'companyname' },
  { label: 'Project Details', name: 'new_study_project' },
] as const
