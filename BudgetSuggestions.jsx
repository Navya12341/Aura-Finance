
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Lightbulb, PieChart, RefreshCw, Plus, TrendingUp } from "lucide-react";

const categoryIcons = {
  housing: '🏠',
  transportation: '🚗',
  food: '🍽️',
  utilities: '⚡',
  entertainment: '🎬',
  healthcare: '🏥',
  shopping: '🛍️',
  investments: '📈',
  savings: '💰',
  debt_payment: '💳',
  other: '📝'
};

export default function BudgetSuggestions({ suggestions, isLoading, onRefresh, onAddBudget, selectedMonth, userProfile }) {
  const [hasSetupBasics, setHasSetupBasics] = useState(false);

  // Default budget categories with medium rates
  const basicBudgetCategories = [
    {
      category: 'housing',
      percentage: 30,
      tips: ['Compare rent prices in different areas', 'Negotiate with landlord for better rates', 'Consider shared accommodation']
    },
    {
      category: 'food',
      percentage: 15,
      tips: ['Cook at home more often', 'Buy groceries in bulk', 'Use meal planning to reduce waste']
    },
    {
      category: 'transportation',
      percentage: 15,
      tips: ['Use public transport', 'Consider carpooling', 'Maintain vehicle regularly for better mileage']
    },
    {
      category: 'utilities',
      percentage: 8,
      tips: ['Use energy-efficient appliances', 'Switch off unused electronics', 'Choose appropriate mobile and internet plans']
    },
    {
      category: 'healthcare',
      percentage: 5,
      tips: ['Get health insurance', 'Regular health checkups', 'Use generic medicines when possible']
    },
    {
      category: 'entertainment',
      percentage: 7,
      tips: ['Use OTT subscriptions wisely', 'Look for free entertainment options', 'Set monthly entertainment budget']
    },
    {
      category: 'shopping',
      percentage: 10,
      tips: ['Make shopping lists', 'Compare prices online', 'Buy during sales and discounts']
    },
    {
      category: 'savings',
      percentage: 10,
      tips: ['Automate savings', 'Use high-yield savings accounts', 'Start emergency fund first']
    }
  ];

  const setupBasicBudget = async () => {
    const monthlyIncome = userProfile?.annual_income ? userProfile.annual_income / 12 : 50000;
    
    for (const category of basicBudgetCategories) {
      const recommendedAmount = (monthlyIncome * category.percentage) / 100;
      
      await onAddBudget({
        month: selectedMonth,
        category: category.category,
        budgeted_amount: recommendedAmount,
        actual_amount: 0,
        is_investment_goal: category.category === 'savings' // Only savings is considered an investment goal for basic setup
      });
    }
    
    setHasSetupBasics(true);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold text-slate-900">AI Budget Plan</h3>
          <Button disabled variant="outline">
            <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
            Generating...
          </Button>
        </div>
        <div className="glass-card border-none p-8 animate-pulse">
          <div className="space-y-4">
            <div className="h-6 bg-slate-200 rounded w-1/3"></div>
            <div className="grid grid-cols-2 gap-4">
              {Array(6).fill(0).map((_, i) => (
                <div key={i} className="h-20 bg-slate-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleAddCategory = (category) => {
    onAddBudget({
      month: selectedMonth,
      category: category.category,
      budgeted_amount: category.recommended_amount,
      actual_amount: 0,
      is_investment_goal: category.category === 'investments' || category.category === 'savings'
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold text-slate-900 flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-yellow-500" />
            Budget Planning
          </h3>
          <p className="text-slate-600 mt-1">Set up your monthly budget with smart recommendations</p>
        </div>
        <div className="flex gap-2">
          {!hasSetupBasics && (
            <Button onClick={setupBasicBudget} className="wealth-gradient text-white">
              <Plus className="w-4 h-4 mr-2" />
              Setup Basic Budget
            </Button>
          )}
          <Button onClick={onRefresh} variant="outline" className="border-blue-200 text-blue-700 hover:bg-blue-50">
            <RefreshCw className="w-4 h-4 mr-2" />
            Get AI Plan
          </Button>
        </div>
      </div>

      {/* Basic Budget Setup */}
      {!hasSetupBasics && (
        <Card className="glass-card border-none">
          <CardHeader>
            <CardTitle className="text-slate-600 font-semibold text-lg flex items-center gap-2">
              <PieChart className="w-5 h-5 text-blue-500" />
              Quick Budget Setup
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-slate-600">
                Get started with a basic budget template based on the 50/30/20 rule and Indian spending patterns.
              </p>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {basicBudgetCategories.map((category, index) => (
                  <div key={index} className="text-center p-3 bg-slate-50 rounded-lg">
                    <div className="text-2xl mb-1">
                      {categoryIcons[category.category] || categoryIcons.other}
                    </div>
                    <p className="text-sm font-medium text-slate-800 capitalize">
                      {category.category.replace('_', ' ')}
                    </p>
                    <p className="text-xs text-slate-600">{category.percentage}%</p>
                  </div>
                ))}
              </div>
              
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-blue-800">
                  <strong>Monthly Income Estimate:</strong> ₹{userProfile?.annual_income ? (userProfile.annual_income / 12).toLocaleString('en-IN') : '50,000'}
                </p>
                <p className="text-xs text-blue-600 mt-1">
                  This will create budget categories based on recommended percentages. You can adjust amounts later.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* AI Suggestions */}
      {suggestions ? (
        <Card className="glass-card border-none">
          <CardHeader>
            <CardTitle className="text-slate-600 font-semibold text-lg flex items-center gap-2">
              <PieChart className="w-5 h-5 text-blue-500" />
              AI-Optimized Budget Plan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-6">
              <p className="text-sm text-slate-600 mb-2">Recommended Monthly Income</p>
              <p className="text-3xl font-bold text-green-600">
                ₹{suggestions.total_monthly_income?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || 'Not specified'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {suggestions.categories?.map((category, index) => (
                <Card key={index} className="border border-slate-200 hover:border-blue-300 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">
                          {categoryIcons[category.category] || categoryIcons.other}
                        </span>
                        <span className="font-semibold text-slate-900 capitalize">
                          {category.category.replace('_', ' ')}
                        </span>
                      </div>
                      <Badge className="bg-blue-100 text-blue-700 border-blue-200">
                        {category.percentage}%
                      </Badge>
                    </div>

                    <div className="mb-3">
                      <p className="text-2xl font-bold text-slate-900">
                        ₹{category.recommended_amount?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                      <p className="text-xs text-slate-500">Recommended monthly amount</p>
                    </div>

                    {category.tips && category.tips.length > 0 && (
                      <div className="mb-3">
                        <p className="text-xs font-semibold text-slate-600 mb-1">Money-saving tips:</p>
                        <ul className="text-xs text-slate-600 space-y-1">
                          {category.tips.slice(0, 2).map((tip, tipIndex) => (
                            <li key={tipIndex} className="flex items-start gap-1">
                              <span className="text-green-500 mt-0.5">•</span>
                              <span>{tip}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <Button
                      onClick={() => handleAddCategory(category)}
                      size="sm"
                      className="w-full wealth-gradient text-white"
                    >
                      <Plus className="w-3 h-3 mr-1" />
                      Add to Budget
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            {suggestions.financial_advice && suggestions.financial_advice.length > 0 && (
              <div className="mt-6 pt-6 border-t border-slate-200">
                <h4 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-green-500" />
                  Financial Advice
                </h4>
                <ul className="space-y-2">
                  {suggestions.financial_advice.map((advice, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm text-slate-700">
                      <span className="text-green-500 mt-1">✓</span>
                      <span>{advice}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="text-center py-12">
          <Lightbulb className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-slate-700 mb-2">Ready for AI optimization?</h3>
          <p className="text-slate-500 mb-6">Set up basic budget first, then get AI-powered recommendations</p>
        </div>
      )}
    </div>
  );
}
