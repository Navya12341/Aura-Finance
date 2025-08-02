
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, DollarSign } from "lucide-react";

export default function InvestmentOverview({ investments }) {
  const totalValue = investments.reduce((sum, inv) => sum + (inv.shares * inv.current_price), 0);
  const totalCost = investments.reduce((sum, inv) => sum + (inv.shares * inv.purchase_price), 0);
  const totalGainLoss = totalValue - totalCost;
  const gainLossPercentage = totalCost > 0 ? ((totalGainLoss / totalCost) * 100) : 0;
  const isPositive = totalGainLoss >= 0;

  const topPerformer = investments.length > 0 ? investments.reduce((best, current) => {
    const currentGain = ((current.current_price - current.purchase_price) / current.purchase_price) * 100;
    const bestGain = ((best.current_price - best.purchase_price) / best.purchase_price) * 100;
    return currentGain > bestGain ? current : best;
  }) : null;

  const worstPerformer = investments.length > 0 ? investments.reduce((worst, current) => {
    const currentGain = ((current.current_price - current.purchase_price) / current.purchase_price) * 100;
    const worstGain = ((worst.current_price - worst.purchase_price) / worst.purchase_price) * 100;
    return currentGain < worstGain ? current : worst;
  }) : null;

  return (
    <Card className="glass-card metric-card border-none">
      <CardHeader className="pb-3">
        <CardTitle className="text-slate-600 font-semibold text-lg flex items-center gap-2">
          Investment Portfolio
          <DollarSign className="w-5 h-5 text-blue-500" />
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="animate-counter">
            <h3 className="text-2xl font-bold text-slate-900">
              ₹{totalValue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              <span className={`text-sm font-semibold ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                {isPositive ? '+' : ''}₹{totalGainLoss.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <Badge className={`text-xs ${
                isPositive ? 'bg-green-100 text-green-700 border-green-200' : 'bg-red-100 text-red-700 border-red-200'
              }`}>
                {isPositive ? '+' : ''}{gainLossPercentage.toFixed(1)}%
              </Badge>
            </div>
          </div>

          {investments.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-slate-200">
              {topPerformer && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-green-500" />
                    <span className="text-sm font-medium text-slate-700">Best Performer</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-slate-900">{topPerformer.symbol}</p>
                    <p className="text-xs text-green-600 font-medium">
                      +{(((topPerformer.current_price - topPerformer.purchase_price) / topPerformer.purchase_price) * 100).toFixed(1)}%
                    </p>
                  </div>
                </div>
              )}

              {worstPerformer && topPerformer?.symbol !== worstPerformer?.symbol && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TrendingDown className="w-4 h-4 text-red-500" />
                    <span className="text-sm font-medium text-slate-700">Needs Attention</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-slate-900">{worstPerformer.symbol}</p>
                    <p className="text-xs text-red-600 font-medium">
                      {(((worstPerformer.current_price - worstPerformer.purchase_price) / worstPerformer.purchase_price) * 100).toFixed(1)}%
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
