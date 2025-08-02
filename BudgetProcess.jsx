
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { PiggyBank, AlertTriangle, CheckCircle } from "lucide-react";

export default function BudgetProgress({ budgetItems }) {
  const totalBudgeted = budgetItems.reduce((sum, item) => sum + item.budgeted_amount, 0);
  const totalSpent = budgetItems.reduce((sum, item) => sum + item.actual_amount, 0);
  const remaining = totalBudgeted - totalSpent;
  const spentPercentage = totalBudgeted > 0 ? (totalSpent / totalBudgeted) * 100 : 0;

  const getStatusColor = () => {
    if (spentPercentage <= 70) return 'text-green-600';
    if (spentPercentage <= 90) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getStatusIcon = () => {
    if (spentPercentage <= 70) return <CheckCircle className="w-5 h-5 text-green-500" />;
    if (spentPercentage <= 90) return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
    return <AlertTriangle className="w-5 h-5 text-red-500" />;
  };

  const investmentBudget = budgetItems.filter(item => item.is_investment_goal);
  const totalInvestmentBudget = investmentBudget.reduce((sum, item) => sum + item.budgeted_amount, 0);

  return (
    <Card className="glass-card metric-card border-none">
      <CardHeader className="pb-3">
        <CardTitle className="text-slate-600 font-semibold text-lg flex items-center gap-2">
          Monthly Budget
          {getStatusIcon()}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="animate-counter">
            <div className="flex items-baseline justify-between mb-2">
              <h3 className="text-2xl font-bold text-slate-900">
                ₹{remaining.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </h3>
              <span className="text-sm text-slate-500">remaining</span>
            </div>
            
            <Progress 
              value={Math.min(spentPercentage, 100)} 
              className="h-3 progress-glow"
            />
            
            <div className="flex justify-between mt-2 text-sm">
              <span className="text-slate-600">
                ₹{totalSpent.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} spent
              </span>
              <span className={`font-semibold ${getStatusColor()}`}>
                {spentPercentage.toFixed(0)}%
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <PiggyBank className="w-4 h-4 text-blue-500" />
                <span className="text-sm font-medium text-slate-700">Investment Goals</span>
              </div>
              <Badge className="bg-blue-100 text-blue-700 border-blue-200">
                ₹{totalInvestmentBudget.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </Badge>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">Budget Discipline</span>
              <Badge className={`${
                spentPercentage <= 70 ? 'bg-green-100 text-green-700 border-green-200' :
                spentPercentage <= 90 ? 'bg-yellow-100 text-yellow-700 border-yellow-200' :
                'bg-red-100 text-red-700 border-red-200'
              }`}>
                {spentPercentage <= 70 ? 'Excellent' : spentPercentage <= 90 ? 'Good' : 'Over Budget'}
              </Badge>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
