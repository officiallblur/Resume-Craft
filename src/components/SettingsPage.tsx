import React from 'react';
import { useAuth } from '../lib/AuthContext';
import { User, Shield, Bell, CreditCard, LogOut } from 'lucide-react';
import { motion } from 'motion/react';

export default function SettingsPage() {
  const { user, logout } = useAuth();

  if (!user) return null;

  const sections = [
    {
      title: 'Profile Information',
      icon: User,
      items: [
        { label: 'Display Name', value: user.displayName },
        { label: 'Email Address', value: user.email },
        { label: 'User ID', value: user.uid, mono: true },
      ]
    },
    {
      title: 'Security',
      icon: Shield,
      items: [
        { label: 'Authentication', value: 'Google OAuth 2.0' },
        { label: 'Account Status', value: 'Verified' },
      ]
    }
  ];

  return (
    <div className="space-y-8 max-w-3xl">
      <h1 className="text-3xl font-extrabold text-primary font-headline">Settings</h1>

      <div className="space-y-6">
        {sections.map((section, idx) => (
          <motion.section 
            key={section.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-surface-container-lowest p-6 rounded-xl shadow-sm border border-outline-variant"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-primary/5 rounded-lg">
                <section.icon className="w-5 h-5 text-primary" />
              </div>
              <h2 className="text-lg font-bold text-primary">{section.title}</h2>
            </div>

            <div className="space-y-4">
              {section.items.map((item) => (
                <div key={item.label} className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 border-b border-outline-variant/30 pb-4 last:border-0 last:pb-0">
                  <span className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">{item.label}</span>
                  <span className={`text-sm text-on-surface ${item.mono ? 'font-mono text-[10px]' : 'font-medium'}`}>
                    {item.value || 'Not set'}
                  </span>
                </div>
              ))}
            </div>
          </motion.section>
        ))}

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="pt-4"
        >
          <button 
            onClick={logout}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 bg-error/10 text-error font-bold rounded-lg hover:bg-error/20 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Sign Out of Account
          </button>
        </motion.div>
      </div>
    </div>
  );
}
