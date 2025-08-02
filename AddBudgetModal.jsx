import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";

const budgetCategories = [
  { value: 'housing', label: 'Housing' },
  { value: 'transportation', label: 'Transportation' },
  { value: 'food', label: 'Food & Dining' },
  { value: 'utilities', label: 'Utilities' },
  { value: 'entertainment', label: 'Entertainment' },
  { value: 'healthcare', label: 'Healthcare' },
  { value: 'shopping', label: 'Shopping' },
  { value: 'investments', label: 'Investments' },
  { value: 'savings', label: 'Savings' },
  { value: 'debt_payment', label: 'Debt Payment' },
  { value: 'other', label: 'Other' }
];

export default function AddBudgetModal({ isOpen, onClose, onSave, accounts, selectedMonth }) {
  const [formData, setFormData] = useState({
    month: selectedMonth,
    category: '',
    budgeted_amount: '',
    actual_amount: '0',
    is_investment_goal: false,
    target_account_id: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...formData,
      budgeted_amount: parseFloat(formData.budgeted_amount) || 0,
      actual_amount: parseFloat(formData.actual_amount) || 0
    });
    setFormData({
      month: selectedMonth,
      category: '',
      budgeted_amount: '',
      actual_amount: '0',
      is_investment_goal: false,
      target_account_id: ''
    });
  };

  const savingsAccounts = accounts.filter(account => 
    account.category === 'asset' && (account.type === 'savings' || account.type === 'investment')
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="glass-card border-none">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-slate-900">Add Budget Item</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category" className="text-sm font-semibold text-slate-700">Category</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData({...formData, category: value})}
                required
              >
                <SelectTrigger className="border-slate-200 focus:border-blue-500">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {budgetCategories.map((category) => (
                    <SelectItem key={category.value} value={category.value}>
                      {category.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="month" className="text-sm font-semibold text-slate-700">Month</Label>
              <Input
                id="month"
                type="month"
                value={formData.month.slice(0, 7)}
                onChange={(e) => setFormData({...formData, month: e.target.value + '-01'})}
                className="border-slate-200 focus:border-blue-500"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="budgeted_amount" className="text-sm font-semibold text-slate-700">Budgeted Amount</Label>
              <Input
                id="budgeted_amount"
                type="number"
                step="0.01"
                value={formData.budgeted_amount}
                onChange={(e) => setFormData({...formData, budgeted_amount: e.target.value})}
                placeholder="25000"
                className="border-slate-200 focus:border-blue-500"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="actual_amount" className="text-sm font-semibold text-slate-700">Current Spent</Label>
              <Input
                id="actual_amount"
                type="number"
                step="0.01"
                value={formData.actual_amount}
                onChange={(e) => setFormData({...formData, actual_amount: e.target.value})}
                placeholder="0"
                className="border-slate-200 focus:border-blue-500"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="is_investment_goal"
                checked={formData.is_investment_goal}
                onCheckedChange={(checked) => setFormData({...formData, is_investment_goal: checked})}
              />
              <Label htmlFor="is_investment_goal" className="text-sm font-medium text-slate-700">
                This is an investment or savings goal
              </Label>
            </div>

            {(formData.is_investment_goal || formData.category === 'savings' || formData.category === 'investments') && savingsAccounts.length > 0 && (
              <div className="space-y-2">
                <Label htmlFor="target_account_id" className="text-sm font-semibold text-slate-700">Target Account (Optional)</Label>
                <Select
                  value={formData.target_account_id}
                  onValueChange={(value) => setFormData({...formData, target_account_id: value})}
                >
                  <SelectTrigger className="border-slate-200 focus:border-blue-500">
                    <SelectValue placeholder="Select savings account" />
                  </SelectTrigger>
                  <SelectContent>
                    {savingsAccounts.map((account) => (
                      <SelectItem key={account.id} value={account.id}>
                        {account.name} - ₹{account.current_balance.toLocaleString('en-IN')}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-6 border-t border-slate-200">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className="wealth-gradient text-white">
              Add Budget Item
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}