// ============================================
// SAMPLE TICKETS — FOR DEMO AND TESTING
// ============================================

import type { SampleTicket } from '@/types/ticket';

export const SAMPLE_TICKETS: SampleTicket[] = [
  {
    id: 'sample-1',
    title: '🔒 Security Breach',
    text: 'My account was accessed by someone else and I can no longer log in. I noticed unauthorized transactions on my account yesterday evening. My email was changed without my knowledge. Please help immediately — this is very urgent. My account ID is ACC-49281.',
    expectedCategory: 'Security Concern',
    expectedPriority: 'Critical',
  },
  {
    id: 'sample-2',
    title: '💳 Double Billing',
    text: 'I was charged twice for my subscription this month. The first charge was on the 1st and the second charge appeared on the 3rd. My order ID is ORD-88712. I need this corrected as soon as possible. I have been a loyal customer for 3 years and this is really frustrating.',
    expectedCategory: 'Billing',
    expectedPriority: 'High',
  },
  {
    id: 'sample-3',
    title: '💡 Feature Request',
    text: 'I love the product and use it every day! It would be great if you could add a dark mode option to the dashboard. Many of us work late at night and the bright interface can be hard on the eyes. Also, it would be amazing to have keyboard shortcuts for common actions. Keep up the great work!',
    expectedCategory: 'Feature Request',
    expectedPriority: 'Low',
  },
  {
    id: 'sample-4',
    title: '📦 Missing Delivery',
    text: 'I ordered a laptop on August 15th and the tracking shows it was delivered on August 20th, but I never received the package. I checked with my neighbors and the building reception — no one has seen it. Order number is ORD-55423. This is a $1,200 purchase and I am very concerned. Please investigate this urgently.',
    expectedCategory: 'Delivery Issue',
    expectedPriority: 'High',
  },
  {
    id: 'sample-5',
    title: '🐛 Application Bug',
    text: 'The export feature in the analytics dashboard has been broken since last Tuesday. Every time I click "Export to CSV", the page crashes and shows a white screen error. I have tried on Chrome, Firefox, and Edge — same issue on all browsers. This is blocking my weekly reporting. I need this fixed ASAP. Error code shown is ERR-5502.',
    expectedCategory: 'Technical Issue',
    expectedPriority: 'High',
  },
];
