import React from 'react';
import { motion } from 'framer-motion';

export default function StatCard({ title, value, icon: Icon, gradient, trend }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden bg-white rounded-2xl p-6 shadow-lg border border-slate-200/60 hover:shadow-xl transition-all duration-300"
    >
      <div className={`absolute top-0 right-0 w-32 h-32 ${gradient} opacity-10 rounded-full blur-3xl`} />
      
      <div className="relative">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
            <p className="text-3xl font-bold text-slate-900">{value}</p>
          </div>
          <div className={`p-3 rounded-xl ${gradient} bg-opacity-10`}>
            <Icon className={`w-6 h-6 ${gradient.replace('bg-', 'text-').replace('-500', '-600')}`} />
          </div>
        </div>
        
        {trend && (
          <div className="flex items-center gap-1 text-sm">
            <span className={`font-medium ${trend.positive ? 'text-green-600' : 'text-slate-500'}`}>
              {trend.value}
            </span>
            <span className="text-slate-400">{trend.label}</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}