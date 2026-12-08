import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      nav: {
        Overview: 'Overview',
        Orders: 'Orders',
        Customers: 'Customers',
        Products: 'Products',
        Inventory: 'Inventory',
        Procurement: 'Procurement',
        Suppliers: 'Suppliers',
        Production: 'Production',
        'Quality Control': 'Quality Control',
        Artisans: 'Artisans',
        'My Workspace': 'My Workspace',
        Attendance: 'Attendance',
        Finance: 'Finance',
        'AI Intelligence': 'AI Intelligence',
        Reports: 'Reports',
        'Audit Logs': 'Audit Logs',
        'User Management': 'User Management',
        Settings: 'Settings',
      },
      common: {
        search: 'Search orders, artisans, materials...',
        notifications: 'Notifications',
        markAllRead: 'Mark all read',
        noNotifications: 'No notifications yet.',
        signOut: 'Sign Out',
        profile: 'Profile',
        settings: 'Settings',
      },
      artisan: {
        assignedTasks: 'Assigned Tasks',
        completedTasks: 'Completed Tasks',
        totalEarned: 'Total Earned',
        totalPaid: 'Total Paid',
        myTasks: 'My Assigned Tasks',
        markComplete: 'Mark Complete',
        awaitingApproval: 'Awaiting Approval',
        approved: 'Approved',
        wagesHistory: 'Earned Wages & Payment History',
      },
    },
  },
  ta: {
    translation: {
      nav: {
        Overview: 'முகப்பு',
        Orders: 'ஆர்டர்கள்',
        Customers: 'வாடிக்கையாளர்கள்',
        Products: 'பொருட்கள்',
        Inventory: 'சரக்கு',
        Procurement: 'கொள்முதல்',
        Suppliers: 'சப்ளையர்கள்',
        Production: 'உற்பத்தி',
        'Quality Control': 'தரக் கட்டுப்பாடு',
        Artisans: 'கைவினைஞர்கள்',
        'My Workspace': 'என் பணியிடம்',
        Attendance: 'வருகைப்பதிவு',
        Finance: 'நிதி',
        'AI Intelligence': 'AI நுண்ணறிவு',
        Reports: 'அறிக்கைகள்',
        'Audit Logs': 'தணிக்கை பதிவுகள்',
        'User Management': 'பயனர் மேலாண்மை',
        Settings: 'அமைப்புகள்',
      },
      common: {
        search: 'ஆர்டர்கள், கைவினைஞர்கள், பொருட்களைத் தேடுங்கள்...',
        notifications: 'அறிவிப்புகள்',
        markAllRead: 'அனைத்தையும் படித்ததாகக் குறி',
        noNotifications: 'அறிவிப்புகள் இல்லை.',
        signOut: 'வெளியேறு',
        profile: 'சுயவிவரம்',
        settings: 'அமைப்புகள்',
      },
      artisan: {
        assignedTasks: 'ஒதுக்கப்பட்ட பணிகள்',
        completedTasks: 'முடிக்கப்பட்ட பணிகள்',
        totalEarned: 'மொத்த வருமானம்',
        totalPaid: 'பெற்ற தொகை',
        myTasks: 'என் பணிகள்',
        markComplete: 'முடிந்ததாகக் குறி',
        awaitingApproval: 'ஒப்புதலுக்கு காத்திருக்கிறது',
        approved: 'ஒப்புதல் அளிக்கப்பட்டது',
        wagesHistory: 'சம்பளம் மற்றும் கட்டண வரலாறு',
      },
    },
  },
};

i18n.use(initReactI18next).init({
  resources,
  lng: localStorage.getItem('ruralerp_lang') || 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export default i18n;
