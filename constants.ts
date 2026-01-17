import { Lead } from './types';

export const MOCK_LEADS: Lead[] = [
  {
    id: '1',
    project_title: 'HVAC Replacement - Building B',
    agency: 'Dept of Defense',
    sub_agency: 'Army Corps of Engineers',
    value: 2400000,
    contractor_name: 'Turner Construction',
    description: 'Complete replacement of HVAC systems in Building B, including ductwork, air handling units, and controls. Project includes demolition of existing systems and installation of energy-efficient replacements compliant with new federal mandates.',
    location_state: 'VA',
    location_city: 'Arlington',
    award_date: '2026-01-14',
    contact_info: {
      email: 'contracts@turner.com',
      email_verified: true,
      phone: '2125550123',
      phone_formatted: '(212) 555-0123',
      phone_verified: true,
      website: 'https://turnerconstruction.com',
      address: '123 Main St, New York, NY'
    },
    contact_verified: true,
    stock_ticker: 'TUR',
    is_publicly_traded: true,
    news_feed: [
      {
        headline: 'Turner Construction Wins Major DoD Contract',
        source: 'Construction Weekly',
        url: '#',
        published_at: '2026-01-14T10:30:00Z'
      },
      {
        headline: 'Turner Q4 Earnings Beat Expectations',
        source: 'Reuters',
        url: '#',
        published_at: '2026-01-10T08:00:00Z'
      }
    ],
    tags: ['Construction', 'High Value', 'Green Energy'],
    project_type: 'Construction',
    is_new: true
  },
  {
    id: '2',
    project_title: 'IT Infrastructure Modernization',
    agency: 'GSA',
    value: 890000,
    contractor_name: 'Booz Allen Hamilton',
    description: ' modernization of cloud infrastructure and cybersecurity protocols for the General Services Administration regional office.',
    location_state: 'DC',
    location_city: 'Washington',
    award_date: '2026-01-13',
    contact_info: {
      email: 'gov_proposals@bah.com',
      email_verified: true,
      phone: null,
      phone_verified: false,
      website: 'https://boozallen.com',
      address: null
    },
    contact_verified: true,
    stock_ticker: 'BAH',
    is_publicly_traded: true,
    news_feed: [],
    tags: ['IT', 'Cybersecurity'],
    project_type: 'IT Services',
    is_new: false
  },
  {
    id: '3',
    project_title: 'Road Resurfacing Highway 101',
    agency: 'Dept of Transportation',
    value: 1200000,
    contractor_name: 'Smith Paving LLC',
    description: 'Asphalt resurfacing and lane striping for 10 miles of Highway 101.',
    location_state: 'CA',
    location_city: 'San Jose',
    award_date: '2026-01-13',
    contact_info: {
      email: null,
      email_verified: false,
      phone: '408-555-9988',
      phone_formatted: '(408) 555-9988',
      phone_verified: false,
      website: null,
      address: 'San Jose, CA'
    },
    contact_verified: false,
    stock_ticker: null,
    is_publicly_traded: false,
    news_feed: [],
    tags: ['Infrastructure', 'Transport'],
    project_type: 'Construction',
    is_new: false
  },
  {
    id: '4',
    project_title: 'Scientific Research Equipment Supply',
    agency: 'NASA',
    value: 450000,
    contractor_name: 'Thermo Fisher Scientific',
    description: 'Supply of mass spectrometers and laboratory consumables for JPL.',
    location_state: 'CA',
    location_city: 'Pasadena',
    award_date: '2026-01-12',
    contact_info: {
      email: 'sales@thermofisher.com',
      email_verified: true,
      phone: '800-555-1234',
      phone_formatted: '(800) 555-1234',
      phone_verified: true,
      website: 'thermofisher.com',
      address: null
    },
    contact_verified: true,
    stock_ticker: 'TMO',
    is_publicly_traded: true,
    news_feed: [],
    tags: ['Supplies', 'R&D'],
    project_type: 'Supplies',
    is_new: false
  },
  {
    id: '5',
    project_title: 'Security Personnel Services',
    agency: 'Dept of Homeland Security',
    value: 3100000,
    contractor_name: 'SecureGuard Inc.',
    description: 'Provision of armed security personnel for federal facilities in the southwest region.',
    location_state: 'TX',
    location_city: 'Austin',
    award_date: '2026-01-11',
    contact_info: {
      email: 'bids@secureguard.com',
      email_verified: true,
      phone: null,
      phone_verified: false,
      website: 'secureguard.com',
      address: null
    },
    contact_verified: true,
    stock_ticker: null,
    is_publicly_traded: false,
    news_feed: [],
    tags: ['Services', 'Security'],
    project_type: 'Services',
    is_new: false
  }
];

export const FILTER_TYPES = [
  { id: 'all', label: 'All Types' },
  { id: 'construction', label: 'Construction' },
  { id: 'it', label: 'IT Services' },
  { id: 'services', label: 'Pro. Services' },
  { id: 'supplies', label: 'Supplies' },
];

export const LOCATION_OPTIONS = ['CA', 'VA', 'DC', 'TX', 'NY', 'FL'];