import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Lightbulb, Target, RefreshCw, Plus, Calendar, DollarSign } from "lucide-react";

export default function GoalSuggestions({ suggestions, isLoading, onRefresh, onAddGoal }) {
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold text-slate-900">AI-Powered Goal Suggestions</h3>
          <Button disabled variant="outline">
            <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
            Generating...
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {Array(4).fill(0).map((_, i) => (
            <div key={i} className="glass-card border-none p-6 animate-pulse">
              <div className="h-6 bg-slate-200 rounded mb-4"></div>
              <div className="space-y-2">
                <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                <div className="h-4 bg-slate-200 rounded w-1/2"></div>
                <div className="h-4 bg-slate-200 rounded w-2/3"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (suggestions.length === 0) {
    return (
      <div className="text-center py-12">
        <Lightbulb className="w-16 h-16 text-slate-300 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-slate-700 mb-2">No suggestions yet</h3>
        <p className="text-slate-500 mb-6">Click "Get Suggestions" to receive AI-powered goal recommendations</p>
        <Button onClick={onRefresh} className="wealth-gradient text-white">
          <Lightbulb className="w-4 h-4 mr-2" />
          Get Suggestions
        </Button>
      </div>
    );
  }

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

  const priorityColors = {
    high: 'bg-red-100 text-red-700 border-red-200',
    medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    low: 'bg-green-100 text-green-700 border-green-200'
  };

  const handleAddSuggestion = (suggestion) => {
    const targetDate = new Date();
    targetDate.setMonth(targetDate.getMonth() + suggestion.timeframe_months);
    
    onAddGoal({
      title: suggestion.title,
      description: suggestion.description,
      target_amount: suggestion.target_amount,
      current_amount: 0,
      target_date: targetDate.toISOString().split('T')[0],
      category: suggestion.category,
      priority: suggestion.priority,
      monthly_contribution: suggestion.monthly_contribution,
      is_active: true
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold text-slate-900 flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-yellow-500" />
            AI-Powered Goal Suggestions
          </h3>
          <p className="text-slate-600 mt-1">Personalized financial goals based on your profile</p>
        </div>
        <Button onClick={onRefresh} variant="outline" className="border-purple-200 text-purple-700 hover:bg-purple-50">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {suggestions.map((suggestion, index) => (
          <Card key={index} className="glass-card metric-card border-none">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Target className="w-5 h-5 text-purple-500" />
                    {suggestion.title}
                  </CardTitle>
                  <p className="text-sm text-slate-600 mt-2 line-clamp-2">{suggestion.description}</p>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wide">Target Amount</p>
                  <div className="flex items-center gap-1">
                    <DollarSign className="w-4 h-4 text-green-500" />
                    <p className="font-bold text-green-600">
                      ₹{suggestion.target_amount?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wide">Timeframe</p>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4 text-blue-500" />
                    <p className="font-semibold text-blue-600">{suggestion.timeframe_months} months</p>
                  </div>
                </div>
              </div>

              {suggestion.monthly_contribution && (
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Suggested Monthly Contribution</p>
                  <p className="font-semibold text-purple-600">
                    ₹{suggestion.monthly_contribution.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                </div>
              )}

              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wide mb-2">Why this goal?</p>
                <p className="text-sm text-slate-700 leading-relaxed">{suggestion.explanation}</p>
              </div>

              <div className="flex gap-2 flex-wrap pt-3 border-t border-slate-200">
                <Badge className={categoryColors[suggestion.category] || categoryColors.other}>
                  {suggestion.category?.replace('_', ' ')}
                </Badge>
                <Badge className={priorityColors[suggestion.priority] || priorityColors.medium}>
                  {suggestion.priority} priority
                </Badge>
              </div>

              <Button
                onClick={() => handleAddSuggestion(suggestion)}
                className="w-full wealth-gradient text-white mt-4"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add This Goal
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}