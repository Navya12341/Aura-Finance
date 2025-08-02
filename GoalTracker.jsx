import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Target, Calendar, Star, TrendingUp, Clock } from "lucide-react";
import { format, differenceInDays, differenceInMonths } from "date-fns";

export default function GoalTracker({ goals, accounts }) {
  const activeGoals = goals.filter(goal => goal.is_active);
  const priorityGoal = activeGoals.find(goal => goal.priority === 'high') || activeGoals[0];

  // Calculate prediction based on current financial trajectory
  const calculateGoalPrediction = (goal) => {
    if (!goal || !accounts.length) return null;

    const totalAssets = accounts
      .filter(account => account.category === 'asset')
      .reduce((sum, account) => sum + account.current_balance, 0);

    // Estimate monthly savings capacity (conservative 20% of total assets as monthly capacity)
    const estimatedMonthlySavings = Math.max(goal.monthly_contribution || totalAssets * 0.05, 5000);
    const remainingAmount = goal.target_amount - goal.current_amount;
    const monthsToComplete = Math.ceil(remainingAmount / estimatedMonthlySavings);
    
    const projectedDate = new Date();
    projectedDate.setMonth(projectedDate.getMonth() + monthsToComplete);
    
    const targetDate = new Date(goal.target_date);
    const isOnTrack = projectedDate <= targetDate;
    
    return {
      monthsToComplete,
      projectedDate,
      isOnTrack,
      estimatedMonthlySavings
    };
  };

  if (!priorityGoal) {
    return (
      <Card className="glass-card metric-card border-none col-span-full">
        <CardHeader className="pb-3">
          <CardTitle className="text-slate-600 font-semibold text-lg flex items-center gap-2">
            Financial Goals
            <Target className="w-5 h-5 text-purple-500" />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Target className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 font-medium">No active goals yet</p>
            <p className="text-sm text-slate-400 mt-1">Set your first financial milestone</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const progress = (priorityGoal.current_amount / priorityGoal.target_amount) * 100;
  const daysLeft = differenceInDays(new Date(priorityGoal.target_date), new Date());
  const prediction = calculateGoalPrediction(priorityGoal);

  const categoryColors = {
    emergency_fund: 'bg-blue-100 text-blue-700 border-blue-200',
    retirement: 'bg-purple-100 text-purple-700 border-purple-200',
    house_downpayment: 'bg-green-100 text-green-700 border-green-200',
    vacation: 'bg-orange-100 text-orange-700 border-orange-200',
    debt_payoff: 'bg-red-100 text-red-700 border-red-200',
    investment: 'bg-indigo-100 text-indigo-700 border-indigo-200',
    education: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    other: 'bg-gray-100 text-gray-700 border-gray-200'
  };

  return (
    <Card className="glass-card metric-card border-none col-span-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-slate-600 font-semibold text-lg flex items-center gap-2">
          Priority Goal
          {priorityGoal.priority === 'high' && <Star className="w-5 h-5 text-yellow-500 fill-current" />}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-bold text-slate-900">{priorityGoal.title}</h3>
              <Badge className={categoryColors[priorityGoal.category] || categoryColors.other}>
                {priorityGoal.category.replace('_', ' ')}
              </Badge>
            </div>
            
            <div className="flex items-baseline justify-between mb-3">
              <span className="text-2xl font-bold text-slate-900">
                ₹{priorityGoal.current_amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <span className="text-sm text-slate-500">
                of ₹{priorityGoal.target_amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>

            <Progress 
              value={Math.min(progress, 100)} 
              className="h-3 progress-glow mb-2"
            />

            <div className="flex justify-between text-sm">
              <span className={`font-semibold ${
                progress >= 100 ? 'text-green-600' : 
                prediction?.isOnTrack ? 'text-blue-600' : 'text-orange-600'
              }`}>
                {progress.toFixed(1)}% complete
              </span>
              <span className="text-slate-500">
                {daysLeft > 0 ? `${daysLeft} days left` : 'Goal date passed'}
              </span>
            </div>
          </div>

          {/* Goal Prediction Section */}
          {prediction && (
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-3 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-4 h-4 text-blue-500" />
                  <span className="text-sm font-semibold text-blue-800">Goal Prediction</span>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-slate-700">
                    <span className="font-medium">Projected completion:</span> {format(prediction.projectedDate, 'MMM yyyy')}
                  </p>
                  <p className="text-sm text-slate-700">
                    <span className="font-medium">Estimated monthly savings needed:</span> ₹{prediction.estimatedMonthlySavings.toLocaleString('en-IN')}
                  </p>
                  <Badge className={`${
                    prediction.isOnTrack 
                      ? 'bg-green-100 text-green-700 border-green-200' 
                      : 'bg-orange-100 text-orange-700 border-orange-200'
                  }`}>
                    {prediction.isOnTrack ? 'On Track' : `${prediction.monthsToComplete - differenceInMonths(new Date(priorityGoal.target_date), new Date())} months behind`}
                  </Badge>
                </div>
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-400" />
                <span className="text-sm text-slate-600">Target Date</span>
              </div>
              <span className="text-sm font-semibold text-slate-900">
                {format(new Date(priorityGoal.target_date), 'MMM d, yyyy')}
              </span>
            </div>

            {priorityGoal.monthly_contribution && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Monthly Goal</span>
                <span className="text-sm font-semibold text-green-600">
                  ₹{priorityGoal.monthly_contribution.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}