import React from "react";

export default function StatCard({ title, value, icon, subtext, colorClass = "text-indigo-400" }) {
  return (
    <div className="glass-card rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between h-36">
      {/* Decorative Glow */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-current opacity-5 rounded-full blur-2xl pointer-events-none -mr-8 -mt-8"></div>
      
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-medium text-gray-400 uppercase tracking-wider">{title}</p>
          <h3 className="text-3xl font-bold mt-2 text-white">{value}</h3>
        </div>
        <div className={`p-3 rounded-xl bg-gray-800/60 border border-gray-700/50 ${colorClass}`}>
          {icon}
        </div>
      </div>
      
      {subtext && (
        <div className="mt-4 flex items-center text-xs text-gray-400">
          <span>{subtext}</span>
        </div>
      )}
    </div>
  );
}
