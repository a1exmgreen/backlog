import React, { useState } from 'react';
import { Clock } from 'lucide-react';

const TIME_UNITS = ['hours', 'days', 'years', 'minutes', 'seconds'];

function formatPlaytime(totalHours, unit) {
  switch (unit) {
    case 'days':
      return {
        label: 'Days Logged',
        value: `${(totalHours / 24).toFixed(1)}d`,
      };
    case 'years':
      return {
        label: 'Years Logged',
        value: `${(totalHours / (24 * 365.25)).toFixed(3)}y`,
      };
    case 'minutes':
      return {
        label: 'Minutes Logged',
        value: `${Math.round(totalHours * 60).toLocaleString()}m`,
      };
    case 'seconds':
      return {
        label: 'Seconds Logged',
        value: `${Math.round(totalHours * 3600).toLocaleString()}s`,
      };
    case 'hours':
    default:
      return {
        label: 'Hours Logged',
        value: `${Math.round(totalHours).toLocaleString()}h`,
      };
  }
}

export default function HoursLoggedCard({ totalHours = 0 }) {
  const [unitIndex, setUnitIndex] = useState(0);
  const currentUnit = TIME_UNITS[unitIndex];
  const display = formatPlaytime(totalHours, currentUnit);

  const cycleUnit = () => {
    setUnitIndex((prev) => (prev + 1) % TIME_UNITS.length);
  };

  return (
    <button
      type="button"
      onClick={cycleUnit}
      title="Click to cycle units (hours → days → years → minutes → seconds)"
      className="w-full bg-cardBg border border-gray-800 hover:border-accentCyan/50 rounded-2xl p-5 text-left transition-colors cursor-pointer group"
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-medium text-gray-400">
          {display.label}
        </span>
        <span className="w-8 h-8 rounded-lg bg-purple-500/15 text-purple-400 flex items-center justify-center group-hover:bg-purple-500/25 transition-colors">
          <Clock className="w-4 h-4" />
        </span>
      </div>
      <div className="text-2xl font-extrabold text-white tracking-tight">
        {display.value}
      </div>
    </button>
  );
}