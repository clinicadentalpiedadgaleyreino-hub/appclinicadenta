
import React from 'react';

export const COLORS = {
  sapBlue: '#005491',
  sapLightBlue: '#e5f2fb',
  sapYellow: '#f9d616',
  sapOrange: '#f26d21',
  sapGreen: '#39a95e',
  border: '#dcdcdc',
};

export const DrillDownArrow = ({ onClick }: { onClick?: () => void }) => (
  <button 
    onClick={onClick}
    className="w-5 h-5 bg-[#f9d616] flex items-center justify-center rounded-sm hover:brightness-90 transition-all cursor-pointer shadow-sm group"
  >
    <svg viewBox="0 0 24 24" className="w-4 h-4 text-black fill-current group-hover:scale-110 transition-transform">
      <path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z"/>
    </svg>
  </button>
);
