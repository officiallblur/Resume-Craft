import React from 'react';

export default function Logo() {
  return (
    <div className="relative group">
      <img 
        src="/logo.png" 
        alt="Resume Craft Logo" 
        className="w-14 h-14 rounded-lg object-contain shadow-sm"
      />
    </div>
  );
}
