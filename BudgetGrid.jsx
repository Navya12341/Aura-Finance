import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PieChart, Trash2, TrendingUp, AlertTriangle, Plus, Minus } from "lucide-react";
import { format } from "date-fns";
import { Budget } from '@/entities/Budget';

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

export default function BudgetGrid({ budgets, onDelete, selectedMonth, showHistory = false }) {
  const [adjustingBudget, setAdjustingBudget] = useState(null);
  const [adjustAmount, setAdjustAmount] = useState('');

  const handleAdjustBudget = async (budget, amount, isAdd) => {
    try {
      const newAmount = isAdd 
        ? budget.actual_amount + parseFloat(amount)
        : budget.actual_amount - parseFloat(amount);
      
      await Budget.update(budget.id, {
        actual_amount: Math.max(0, newAmount)
      });
      
      setAdjustingBudget(null);
      setAdjustAmount('');
      window.location.reload(); // Refresh to show updated data
    } catch (error) {
      console.error('Error adjusting budget:', error);
    }
  };

  if (budgets.length === 0) {
    return (
      <div className="text-center py-12">
        <PieChart className="w-16 h-16 text-slate-300 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-slate-700 mb-2">
          {showHistory ? 'No budget history' : 'No budget items for this month'}
        </h3>
        <p className="text-slate-500">
          {showHistory 
            ? 'Your budget history will appear here as you create budget items'
            : 'Start planning your budget by adding your first budget item'
          }
        </p>
      </div>
    );
  }

  const groupedBudgets = showHistory 
    ? budgets.reduce((acc, budget) => {
        const month = budget.month;
        if (!acc[month]) acc[month] = [];
        acc[month].push(budget);
        return acc;
      }, {})
    : { [selectedMonth]: budgets };

  return (
    <>
      <div className="space-y-8">
        {Object.entries(groupedBudgets)
          .sort(([a], [b]) => new Date(b).getTime() - new Date(a).getTime())
          .map(([month, monthBudgets]) => (
            <div key={month}>
              {showHistory && (
                <h3 className="text-lg font-semibold text-slate-900 mb-4">
                  {format(new Date(month), 'MMMM yyyy')}
                </h3>
              )}
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {monthBudgets.map((budget) => {
                  const spentPercentage = budget.budgeted_amount > 0 
                    ? (budget.actual_amount / budget.budgeted_amount) * 100 
                    : 0;
                  const isOverBudget = budget.actual_amount > budget.budgeted_amount;
                  const remaining = budget.budgeted_amount - budget.actual_amount;

                  return (
                    <Card key={budget.id} className={`glass-card metric-card border-none ${isOverBudget ? 'ring-2 ring-red-200' : ''}`}>
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">
                              {categoryIcons[budget.category] || categoryIcons.other}
                            </span>
                            <div>
                              <CardTitle className="text-lg font-bold text-slate-900 capitalize">
                                {budget.category.replace('_', ' ')}
                              </CardTitle>
                              {budget.is_investment_goal && (
                                <Badge className="bg-blue-100 text-blue-700 border-blue-200 mt-1">
                                  Investment Goal
                                </Badge>
                              )}
                            </div>
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => onDelete(budget.id)}
                            className="text-red-500 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardHeader>
                      
                      <CardContent className="space-y-4">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-slate-600">Budget Progress</span>
                            <span className={`text-sm font-semibold ${
                              isOverBudget ? 'text-red-600' : spentPercentage > 80 ? 'text-yellow-600' : 'text-green-600'
                            }`}>
                              {spentPercentage.toFixed(1)}%
                            </span>
                          </div>
                          <Progress 
                            value={Math.min(spentPercentage, 100)} 
                            className={`h-3 ${isOverBudget ? 'progress-danger' : 'progress-glow'}`}
                          />
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-slate-600">
                              ₹{budget.actual_amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} spent
                            </span>
                            <span className="text-slate-600">
                              ₹{budget.budgeted_amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} budget
                            </span>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => setAdjustingBudget({ budget, type: 'add' })}
                            className="flex-1 bg-green-500 hover:bg-green-600 text-white"
                          >
                            <Plus className="w-4 h-4 mr-1" />
                            Add Expense
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => setAdjustingBudget({ budget, type: 'subtract' })}
                            className="flex-1 bg-red-500 hover:bg-red-600 text-white"
                            disabled={budget.actual_amount <= 0}
                          >
                            <Minus className="w-4 h-4 mr-1" />
                            Subtract
                          </Button>
                        </div>

                        <div className="pt-3 border-t border-slate-200 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-slate-600">Remaining</span>
                            <span className={`text-sm font-semibold ${remaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {remaining >= 0 ? '+' : ''}₹{remaining.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                          </div>

                          {isOverBudget && (
                            <div className="flex items-center gap-2 text-red-600">
                              <AlertTriangle className="w-4 h-4" />
                              <span className="text-xs font-medium">Over budget</span>
                            </div>
                          )}

                          {budget.target_account_id && (
                            <div className="flex items-center gap-2 text-blue-600">
                              <TrendingUp className="w-4 h-4" />
                              <span className="text-xs font-medium">Linked to savings account</span>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          ))}
      </div>

      {/* Adjust Budget Modal */}
      <Dialog open={adjustingBudget !== null} onOpenChange={() => setAdjustingBudget(null)}>
        <DialogContent className="glass-card border-none max-w-md">
          <DialogHeader>
            <DialogTitle>
              {adjustingBudget?.type === 'add' ? 'Add Expense to' : 'Subtract from'} {adjustingBudget?.budget?.category.replace('_', ' ')}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-700">Amount</label>
              <Input
                type="number"
                step="0.01"
                value={adjustAmount}
                onChange={(e) => setAdjustAmount(e.target.value)}
                placeholder="Enter amount"
                className="mt-1"
              />
            </div>
            <div className="bg-slate-50 p-3 rounded-lg">
              <p className="text-sm text-slate-600">
                Current Spent: ₹{adjustingBudget?.budget?.actual_amount.toLocaleString('en-IN')}
              </p>
              <p className="text-sm text-slate-600">
                Budget: ₹{adjustingBudget?.budget?.budgeted_amount.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setAdjustingBudget(null)}>
                Cancel
              </Button>
              <Button 
                onClick={() => handleAdjustBudget(adjustingBudget.budget, adjustAmount, adjustingBudget.type === 'add')}
                className={adjustingBudget?.type === 'add' ? 'bg-green-500 hover:bg-green-600 text-white' : 'bg-red-500 hover:bg-red-600 text-white'}
                disabled={!adjustAmount || parseFloat(adjustAmount) <= 0}
              >
                {adjustingBudget?.type === 'add' ? 'Add Expense' : 'Subtract Amount'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}