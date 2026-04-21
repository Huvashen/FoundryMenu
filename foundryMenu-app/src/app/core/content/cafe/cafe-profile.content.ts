import {
  CafeAdminNote,
  CafeFaq,
  CafeFeature,
  CafeHighlight,
  CafeShowcaseStat
} from './cafe-content.models';

export const cafeProfile = {
  name: 'Foundry Park',
  tagline: 'Coffee, cafe deli favourites, daily specials, and easy collection ordering.',
  description:
    'A mobile-first menu for Foundry Park customers to browse toasties, rolls, burgers, drinks, chips, and daily specials without scrolling through WhatsApp status uploads.',
  shortStory:
    'Foundry Park serves customers looking for quick, affordable favourites and daily curry, pasta, briyani, and bunny specials shared through WhatsApp.',
  collectionWindow: 'Daily service hours managed in store',
  collectionPolicy: 'Orders can be placed online for collection and in-store payment. Delivery availability can still be confirmed directly with the cafe.',
  whatsappLabel: 'Use the WhatsApp link to open the full menu instead of posting multiple status images',
  phoneNumber: '084 670 5677',
  address: '18 Tottum Park, Foundry Park',
  neighbourhood: 'Foundry Park, Cornubia',
  pickupLeadTime: 'Most standard orders are ready in 10-20 minutes',
  logoUrl: '/assets/foundry-park-logo.svg',
  adminRoute: '/admin/login',
  stats: [
    { label: 'Menu sections', value: '6' },
    { label: 'Affordable favourites', value: 'R10+' },
    { label: 'Daily specials promoted', value: '4' }
  ] satisfies CafeShowcaseStat[],
  features: [
    {
      title: 'Real Menu, Not Status Images',
      description: 'Customers can browse actual categories and prices instead of paging through dozens of WhatsApp uploads.'
    },
    {
      title: 'Fast Collection Ordering',
      description: 'Customers can choose between toasties, burgers, rolls, drinks, and specials, then send a collection order through the site.'
    },
    {
      title: 'Daily Specials Management',
      description: 'Admin can switch curries, pasta, briyani, bunny chow, and other specials on and off in one place.'
    }
  ] satisfies CafeFeature[],
  highlights: [
    {
      title: 'Toasties and rolls',
      description: 'Simple, familiar favourites priced for fast counter service and everyday repeat orders.'
    },
    {
      title: 'Burgers, chips, and drinks',
      description: 'Build lunch combinations with burgers, chips, coffees, hot drinks, and cold beverages.'
    },
    {
      title: 'WhatsApp-first discovery',
      description: 'The site is designed to be shared by link so customers can see everything immediately on mobile.'
    }
  ] satisfies CafeHighlight[],
  faqs: [
    {
      question: 'How does pickup work?',
      answer: 'Customers place the order online, wait for confirmation, then collect and pay in store.'
    },
    {
      question: 'Can Foundry Park update daily specials?',
      answer: 'Yes. Admin can update curry, pasta, briyani, bunny chow, and other specials from the portal instead of posting new image batches.'
    },
    {
      question: 'Can customers still ask about delivery or venue hire?',
      answer: 'Yes. The site keeps the WhatsApp line visible, while venue hire and delivery can still be handled directly by staff.'
    }
  ] satisfies CafeFaq[],
  adminNotes: [
    {
      title: 'Morning setup',
      description: 'Confirm core menu stock, activate available drinks, and publish the day\'s curry, pasta, briyani, or bunny specials.'
    },
    {
      title: 'Lunch rush',
      description: 'Monitor the collection queue, pause sold-out burgers or rolls, and keep chips combos and hot specials current.'
    },
    {
      title: 'End of day',
      description: 'Mark sold-out items unavailable and prepare tomorrow\'s special lineup before sharing the WhatsApp link again.'
    }
  ] satisfies CafeAdminNote[]
};
