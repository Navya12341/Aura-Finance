import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown } from "lucide-react";

export default function NetWorthCard({ totalAssets, totalLiabilities, previousNetWorth }) {
  const netWorth = totalAssets - totalLiabilities;
  const change = previousNetWorth ? netWorth - previousNetWorth : 0;
  const changePercentage = previousNetWorth ? ((change / previousNetWorth) * 100) : 0;
  const isPositiveChange = change >= 0;

  return (
    <Card className="glass-card metric-card border-none col-span-2">
      <CardHeader className="pb-3">
        <CardTitle className="text-slate-600 font-semibold text-lg flex items-center gap-2">
          Net Worth
          {isPositiveChange ? (
            <TrendingUp className="w-5 h-5 text-green-500" />
          ) : (
            <TrendingDown className="w-5 h-5 text-red-500" />
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="animate-counter">
            <h2 className="text-4xl font-bold text-slate-900">
              ₹{netWorth.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h2>
            <div className="flex items-center gap-2 mt-2">
              <span className={`text-sm font-semibold ${isPositiveChange ? 'text-green-600' : 'text-red-600'}`}>
                {isPositiveChange ? '+' : ''}₹{change.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <span className={`text-xs px-2 py-1 rounded-full ${
                isPositiveChange ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
              }`}>
                {isPositiveChange ? '+' : ''}{changePercentage.toFixed(1)}%
              </span>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-200">
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Assets</p>
              <p className="text-xl font-bold text-green-600 mt-1">
                ₹{totalAssets.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Liabilities</p>
              <p className="text-xl font-bold text-red-600 mt-1">
                ₹{totalLiabilities.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}