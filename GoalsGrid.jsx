import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Target, Trash2, Calendar, TrendingUp, CheckCircle2, Plus, Minus } from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { Goal } from '@/entities/Goal';

export default function GoalGrid({ goals, onDelete, title, emptyMessage, showCompleted = false }) {
  const [adjustingGoal, setAdjustingGoal] = useState(null);
  const [adjustAmount, setAdjustAmount] = useState('');

  const handleAdjustGoal = async (goal, amount, isAdd) => {
    try {
      const newAmount = isAdd 
        ? goal.current_amount + parseFloat(amount)
        : goal.current_amount - parseFloat(amount);
      
      await Goal.update(goal.id, {
        current_amount: Math.max(0, newAmount)
      });
      
      setAdjustingGoal(null);
      setAdjustAmount('');
      window.location.reload(); // Refresh to show updated data
    } catch (error) {
      console.error('Error adjusting goal:', error);
    }
  };

  if (goals.length === 0) {
    return (
      <div className="text-center py-12">
        <Target className="w-16 h-16 text-slate-300 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-slate-700 mb-2">{title}</h3>
        <p className="text-slate-500">{emptyMessage}</p>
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

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {goals.map((goal) => {
          const progress = Math.min((goal.current_amount / goal.target_amount) * 100, 100);
          const daysLeft = differenceInDays(new Date(goal.target_date), new Date());
          const isCompleted = progress >= 100;
          const isOverdue = daysLeft < 0 && !isCompleted;

          return (
            <Card key={goal.id} className={`glass-card metric-card border-none ${isCompleted ? 'ring-2 ring-green-200' : ''}`}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      {goal.title}
                      {isCompleted && <CheckCircle2 className="w-5 h-5 text-green-500" />}
                    </CardTitle>
                    <p className="text-sm text-slate-600 mt-1 line-clamp-2">{goal.description}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onDelete(goal.id)}
                    className="text-red-500 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Progress</span>
                    <span className="text-sm font-semibold text-slate-900">
                      {progress.toFixed(1)}%
                    </span>
                  </div>
                  <Progress 
                    value={progress} 
                    className={`h-3 ${isCompleted ? 'progress-glow' : ''}`}
                  />
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600">
                      ₹{goal.current_amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                    <span className="text-slate-600">
                      ₹{goal.target_amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => setAdjustingGoal({ goal, type: 'add' })}
                    className="flex-1 bg-green-500 hover:bg-green-600 text-white"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Add
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => setAdjustingGoal({ goal, type: 'subtract' })}
                    className="flex-1 bg-red-500 hover:bg-red-600 text-white"
                    disabled={goal.current_amount <= 0}
                  >
                    <Minus className="w-4 h-4 mr-1" />
                    Subtract
                  </Button>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      <span className="text-sm text-slate-600">Target Date</span>
                    </div>
                    <span className="text-sm font-semibold text-slate-900">
                      {format(new Date(goal.target_date), 'MMM d, yyyy')}
                    </span>
                  </div>

                  {goal.monthly_contribution && (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-slate-400" />
                        <span className="text-sm text-slate-600">Monthly Goal</span>
                      </div>
                      <span className="text-sm font-semibold text-green-600">
                        ₹{goal.monthly_contribution.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  )}

                  <div className="flex gap-2 flex-wrap">
                    <Badge className={categoryColors[goal.category] || categoryColors.other}>
                      {goal.category.replace('_', ' ')}
                    </Badge>
                    <Badge className={priorityColors[goal.priority]}>
                      {goal.priority} priority
                    </Badge>
                    {isOverdue && (
                      <Badge className="bg-red-100 text-red-700 border-red-200">
                        Overdue
                      </Badge>
                    )}
                    {isCompleted && (
                      <Badge className="bg-green-100 text-green-700 border-green-200">
                        Completed!
                      </Badge>
                    )}
                  </div>

                  {daysLeft > 0 && !isCompleted && (
                    <p className="text-xs text-slate-500">
                      {daysLeft} days remaining
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Adjust Goal Modal */}
      <Dialog open={adjustingGoal !== null} onOpenChange={() => setAdjustingGoal(null)}>
        <DialogContent className="glass-card border-none max-w-md">
          <DialogHeader>
            <DialogTitle>
              {adjustingGoal?.type === 'add' ? 'Add Money to' : 'Subtract Money from'} {adjustingGoal?.goal?.title}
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
                Current Progress: ₹{adjustingGoal?.goal?.current_amount.toLocaleString('en-IN')}
              </p>
              <p className="text-sm text-slate-600">
                Target: ₹{adjustingGoal?.goal?.target_amount.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setAdjustingGoal(null)}>
                Cancel
              </Button>
              <Button 
                onClick={() => handleAdjustGoal(adjustingGoal.goal, adjustAmount, adjustingGoal.type === 'add')}
                className={adjustingGoal?.type === 'add' ? 'bg-green-500 hover:bg-green-600 text-white' : 'bg-red-500 hover:bg-red-600 text-white'}
                disabled={!adjustAmount || parseFloat(adjustAmount) <= 0}
              >
                {adjustingGoal?.type === 'add' ? 'Add Money' : 'Subtract Money'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}