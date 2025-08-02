import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { PieChart, TrendingUp, TrendingDown, AlertTriangle } from "lucide-react";
import { format } from "date-fns";

export default function BudgetOverview({ budgets, selectedMonth, onMonthChange }) {
  const totalBudgeted = budgets.reduce((sum, item) => sum + item.budgeted_amount, 0);
  const totalSpent = budgets.reduce((sum, item) => sum + item.actual_amount, 0);
  const remaining = totalBudgeted - totalSpent;
  const spentPercentage = totalBudgeted > 0 ? (totalSpent / totalBudgeted) * 100 : 0;

  const overBudgetItems = budgets.filter(item => item.actual_amount > item.budgeted_amount);
  const investmentBudget = budgets.filter(item => item.is_investment_goal);
  const totalInvestmentBudget = investmentBudget.reduce((sum, item) => sum + item.budgeted_amount, 0);

  // Generate month options (last 12 months + next 6 months)
  const monthOptions = [];
  const currentDate = new Date();
  for (let i = -12; i <= 6; i++) {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth() + i, 1);
    const monthValue = date.toISOString().slice(0, 7) + '-01';
    monthOptions.push({
      value: monthValue,
      label: format(date, 'MMMM yyyy')
    });
  }

  const getStatusColor = () => {
    if (spentPercentage <= 70) return 'text-green-600';
    if (spentPercentage <= 90) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Select value={selectedMonth} onValueChange={onMonthChange}>
          <SelectTrigger className="w-48 glass-card border-none">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {monthOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="glass-card metric-card border-none">
          <CardHeader className="pb-3">
            <CardTitle className="text-slate-600 font-semibold text-lg flex items-center gap-2">
              Total Budgeted
              <PieChart className="w-5 h-5 text-blue-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-slate-900">
              ₹{totalBudgeted.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="text-sm text-slate-500 mt-1">{budgets.length} budget items</p>
          </CardContent>
        </Card>

        <Card className="glass-card metric-card border-none">
          <CardHeader className="pb-3">
            <CardTitle className="text-slate-600 font-semibold text-lg flex items-center gap-2">
              Total Spent
              <TrendingDown className="w-5 h-5 text-red-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-slate-900">
              ₹{totalSpent.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <div className="flex items-center gap-2 mt-1">
              <Progress value={Math.min(spentPercentage, 100)} className="flex-1 h-2" />
              <span className={`text-sm font-semibold ${getStatusColor()}`}>
                {spentPercentage.toFixed(0)}%
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card metric-card border-none">
          <CardHeader className="pb-3">
            <CardTitle className="text-slate-600 font-semibold text-lg flex items-center gap-2">
              Remaining
              <TrendingUp className="w-5 h-5 text-green-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className={`text-3xl font-bold ${remaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              ₹{remaining.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="text-sm text-slate-500 mt-1">
              {remaining >= 0 ? 'Under budget' : 'Over budget'}
            </p>
          </CardContent>
        </Card>

        <Card className="glass-card metric-card border-none">
          <CardHeader className="pb-3">
            <CardTitle className="text-slate-600 font-semibold text-lg flex items-center gap-2">
              Investments
              <TrendingUp className="w-5 h-5 text-purple-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-purple-600">
              ₹{totalInvestmentBudget.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="text-sm text-slate-500 mt-1">{investmentBudget.length} investment goals</p>
          </CardContent>
        </Card>
      </div>

      {overBudgetItems.length > 0 && (
        <Card className="glass-card border-none border-l-4 border-l-red-500">
          <CardHeader>
            <CardTitle className="text-red-700 font-semibold text-lg flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              Over Budget Alert
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-red-600 mb-3">
              {overBudgetItems.length} categories are over budget this month:
            </p>
            <div className="space-y-2">
              {overBudgetItems.map((item) => (
                <div key={item.id} className="flex justify-between items-center">
                  <span className="text-sm font-medium text-slate-700 capitalize">
                    {item.category.replace('_', ' ')}
                  </span>
                  <span className="text-sm text-red-600 font-semibold">
                    +₹{(item.actual_amount - item.budgeted_amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}