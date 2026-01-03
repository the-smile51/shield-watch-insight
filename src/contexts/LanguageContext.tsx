import React, { createContext, useContext, useState, useEffect } from "react";

type Language = "en" | "ar";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  isRTL: boolean;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    // Navigation
    "nav.dashboard": "Dashboard",
    "nav.search": "Search",
    "nav.exposures": "Exposures",
    "nav.risk": "Risk Analysis",
    "nav.activity": "Activity Log",
    "nav.reports": "Reports",
    "nav.users": "Users",
    "nav.security": "Security",
    "nav.databases": "Databases",
    "nav.settings": "Settings",
    "nav.profile": "Profile",
    
    // Profile page
    "profile.title": "User Profile",
    "profile.personalInfo": "Personal Information",
    "profile.personalInfoDesc": "Update your personal details",
    "profile.fullName": "Full Name",
    "profile.email": "Email Address",
    "profile.avatarUrl": "Avatar URL",
    "profile.avatarUrlHint": "Enter a URL for your profile picture",
    
    // Security section
    "security.title": "Account Security",
    "security.description": "Manage your security settings",
    "security.password": "Password",
    "security.passwordHint": "Last changed 30 days ago",
    "security.changePassword": "Change Password",
    "security.2fa": "Two-Factor Authentication",
    "security.2faHint": "Add an extra layer of security",
    "security.enable2fa": "Enable 2FA",
    "security.disable2fa": "Disable 2FA",
    "security.2faEnabled": "2FA is enabled",
    
    // Password change dialog
    "password.title": "Change Password",
    "password.description": "Enter your current password and a new password",
    "password.current": "Current Password",
    "password.new": "New Password",
    "password.confirm": "Confirm New Password",
    "password.submit": "Update Password",
    "password.success": "Password updated successfully",
    "password.error": "Failed to update password",
    "password.mismatch": "Passwords do not match",
    
    // 2FA dialog
    "2fa.setup.title": "Set Up Two-Factor Authentication",
    "2fa.setup.step1": "1. Scan QR Code",
    "2fa.setup.step1Desc": "Scan this QR code with your authenticator app",
    "2fa.setup.step2": "2. Enter Verification Code",
    "2fa.setup.step2Desc": "Enter the 6-digit code from your authenticator app",
    "2fa.setup.verify": "Verify & Enable",
    "2fa.setup.success": "2FA enabled successfully",
    "2fa.setup.error": "Failed to enable 2FA",
    "2fa.disable.title": "Disable Two-Factor Authentication",
    "2fa.disable.description": "Enter a verification code to disable 2FA",
    "2fa.disable.confirm": "Disable 2FA",
    
    // Account info
    "account.title": "Account Information",
    "account.description": "Your account details",
    "account.memberSince": "Member Since",
    "account.lastLogin": "Last Login",
    "account.status": "Account Status",
    "account.active": "Active",
    
    // Language settings
    "language.title": "Language Settings",
    "language.description": "Choose your preferred language",
    "language.select": "Select Language",
    "language.english": "English",
    "language.arabic": "العربية",
    
    // Common
    "common.save": "Save Changes",
    "common.saving": "Saving...",
    "common.cancel": "Cancel",
    "common.success": "Success",
    "common.error": "Error",
    "common.loading": "Loading...",
    
    // Roles
    "role.super_admin": "Super Admin",
    "role.security_analyst": "Security Analyst",
    "role.auditor": "Auditor",
    "role.read_only": "Read Only",
    
    // Sidebar
    "sidebar.intelligence": "Intelligence",
    "sidebar.management": "Management",
    "sidebar.systemStatus": "System Status",
    "sidebar.systemOnline": "All Systems Online",
    
    // Header
    "header.search": "Search exposures, domains, identifiers...",
    "header.profileSettings": "Profile Settings",
    "header.preferences": "Preferences",
    "header.signOut": "Sign Out",
    
    // Dashboard
    "dashboard.title": "Security Dashboard",
    "dashboard.description": "Real-time threat intelligence overview",
    
    // Auth
    "auth.signIn": "Sign In",
    "auth.signUp": "Sign Up",
    "auth.email": "Email",
    "auth.password": "Password",
    "auth.fullName": "Full Name",
    "auth.noAccount": "Don't have an account?",
    "auth.hasAccount": "Already have an account?",
  },
  ar: {
    // Navigation
    "nav.dashboard": "لوحة التحكم",
    "nav.search": "البحث",
    "nav.exposures": "التعرضات",
    "nav.risk": "تحليل المخاطر",
    "nav.activity": "سجل النشاط",
    "nav.reports": "التقارير",
    "nav.users": "المستخدمين",
    "nav.security": "الأمان",
    "nav.databases": "قواعد البيانات",
    "nav.settings": "الإعدادات",
    "nav.profile": "الملف الشخصي",
    
    // Profile page
    "profile.title": "الملف الشخصي",
    "profile.personalInfo": "المعلومات الشخصية",
    "profile.personalInfoDesc": "تحديث بياناتك الشخصية",
    "profile.fullName": "الاسم الكامل",
    "profile.email": "البريد الإلكتروني",
    "profile.avatarUrl": "رابط الصورة الشخصية",
    "profile.avatarUrlHint": "أدخل رابط لصورتك الشخصية",
    
    // Security section
    "security.title": "أمان الحساب",
    "security.description": "إدارة إعدادات الأمان",
    "security.password": "كلمة المرور",
    "security.passwordHint": "تم تغييرها قبل 30 يوماً",
    "security.changePassword": "تغيير كلمة المرور",
    "security.2fa": "المصادقة الثنائية",
    "security.2faHint": "إضافة طبقة أمان إضافية",
    "security.enable2fa": "تفعيل 2FA",
    "security.disable2fa": "تعطيل 2FA",
    "security.2faEnabled": "المصادقة الثنائية مفعلة",
    
    // Password change dialog
    "password.title": "تغيير كلمة المرور",
    "password.description": "أدخل كلمة المرور الحالية والجديدة",
    "password.current": "كلمة المرور الحالية",
    "password.new": "كلمة المرور الجديدة",
    "password.confirm": "تأكيد كلمة المرور الجديدة",
    "password.submit": "تحديث كلمة المرور",
    "password.success": "تم تحديث كلمة المرور بنجاح",
    "password.error": "فشل تحديث كلمة المرور",
    "password.mismatch": "كلمات المرور غير متطابقة",
    
    // 2FA dialog
    "2fa.setup.title": "إعداد المصادقة الثنائية",
    "2fa.setup.step1": "1. مسح رمز QR",
    "2fa.setup.step1Desc": "امسح رمز QR بتطبيق المصادقة",
    "2fa.setup.step2": "2. إدخال رمز التحقق",
    "2fa.setup.step2Desc": "أدخل الرمز المكون من 6 أرقام",
    "2fa.setup.verify": "تحقق وتفعيل",
    "2fa.setup.success": "تم تفعيل المصادقة الثنائية",
    "2fa.setup.error": "فشل تفعيل المصادقة الثنائية",
    "2fa.disable.title": "تعطيل المصادقة الثنائية",
    "2fa.disable.description": "أدخل رمز التحقق لتعطيل المصادقة الثنائية",
    "2fa.disable.confirm": "تعطيل 2FA",
    
    // Account info
    "account.title": "معلومات الحساب",
    "account.description": "تفاصيل حسابك",
    "account.memberSince": "تاريخ الانضمام",
    "account.lastLogin": "آخر دخول",
    "account.status": "حالة الحساب",
    "account.active": "نشط",
    
    // Language settings
    "language.title": "إعدادات اللغة",
    "language.description": "اختر لغتك المفضلة",
    "language.select": "اختر اللغة",
    "language.english": "English",
    "language.arabic": "العربية",
    
    // Common
    "common.save": "حفظ التغييرات",
    "common.saving": "جاري الحفظ...",
    "common.cancel": "إلغاء",
    "common.success": "نجاح",
    "common.error": "خطأ",
    "common.loading": "جاري التحميل...",
    
    // Roles
    "role.super_admin": "المدير العام",
    "role.security_analyst": "محلل أمني",
    "role.auditor": "مدقق",
    "role.read_only": "قراءة فقط",
    
    // Sidebar
    "sidebar.intelligence": "الاستخبارات",
    "sidebar.management": "الإدارة",
    "sidebar.systemStatus": "حالة النظام",
    "sidebar.systemOnline": "جميع الأنظمة تعمل",
    
    // Header
    "header.search": "البحث في التعرضات، النطاقات...",
    "header.profileSettings": "إعدادات الملف الشخصي",
    "header.preferences": "التفضيلات",
    "header.signOut": "تسجيل الخروج",
    
    // Dashboard
    "dashboard.title": "لوحة التحكم الأمنية",
    "dashboard.description": "نظرة عامة على المخاطر",
    
    // Auth
    "auth.signIn": "تسجيل الدخول",
    "auth.signUp": "إنشاء حساب",
    "auth.email": "البريد الإلكتروني",
    "auth.password": "كلمة المرور",
    "auth.fullName": "الاسم الكامل",
    "auth.noAccount": "ليس لديك حساب؟",
    "auth.hasAccount": "لديك حساب بالفعل؟",
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem("language");
    return (saved as Language) || "en";
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("language", lang);
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  };

  useEffect(() => {
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = language;
  }, [language]);

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  const isRTL = language === "ar";

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, isRTL }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
