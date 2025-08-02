import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

const accountTypes = [
  { value: 'checking', label: 'Checking Account', category: 'asset' },
  { value: 'savings', label: 'Savings Account', category: 'asset' },
  { value: 'investment', label: 'Investment Account', category: 'asset' },
  { value: 'retirement', label: 'Retirement Account', category: 'asset' },
  { value: 'property', label: 'Real Estate', category: 'asset' },
  { value: 'crypto', label: 'Cryptocurrency', category: 'asset' },
  { value: 'credit_card', label: 'Credit Card', category: 'liability' },
  { value: 'loan', label: 'Personal Loan', category: 'liability' },
  { value: 'mortgage', label: 'Mortgage', category: 'liability' },
  { value: 'other', label: 'Other', category: 'asset' }
];

const colorOptions = [
  '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', 
  '#06b6d4', '#84cc16', '#f97316', '#ec4899', '#6366f1'
];

export default function AddAccountModal({ isOpen, onClose, onSave }) {
  const [formData, setFormData] = useState({
    name: '',
    type: '',
    category: 'asset',
    current_balance: '',
    institution: '',
    currency: 'INR',
    color: colorOptions[0]
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...formData,
      current_balance: parseFloat(formData.current_balance) || 0,
      is_active: true
    });
    setFormData({
      name: '',
      type: '',
      category: 'asset',
      current_balance: '',
      institution: '',
      currency: 'INR',
      color: colorOptions[0]
    });
  };

  const selectedAccountType = accountTypes.find(type => type.value === formData.type);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="glass-card border-none">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-slate-900">Add New Account</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-semibold text-slate-700">Account Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="e.g., HDFC Savings"
                className="border-slate-200 focus:border-blue-500"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="institution" className="text-sm font-semibold text-slate-700">Institution</Label>
              <Input
                id="institution"
                value={formData.institution}
                onChange={(e) => setFormData({...formData, institution: e.target.value})}
                placeholder="e.g., HDFC Bank"
                className="border-slate-200 focus:border-blue-500"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="type" className="text-sm font-semibold text-slate-700">Account Type</Label>
            <Select
              value={formData.type}
              onValueChange={(value) => {
                const accountType = accountTypes.find(type => type.value === value);
                setFormData({
                  ...formData, 
                  type: value,
                  category: accountType?.category || 'asset'
                });
              }}
            >
              <SelectTrigger className="border-slate-200 focus:border-blue-500">
                <SelectValue placeholder="Select account type" />
              </SelectTrigger>
              <SelectContent>
                <div className="p-2">
                  <p className="text-xs font-semibold text-green-600 uppercase tracking-wide mb-2">Assets</p>
                  {accountTypes.filter(type => type.category === 'asset').map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                  <p className="text-xs font-semibold text-red-600 uppercase tracking-wide mb-2 mt-4">Liabilities</p>
                  {accountTypes.filter(type => type.category === 'liability').map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </div>
              </SelectContent>
            </Select>
            {selectedAccountType && (
              <Badge className={`mt-2 ${
                selectedAccountType.category === 'asset' 
                  ? 'bg-green-100 text-green-700 border-green-200' 
                  : 'bg-red-100 text-red-700 border-red-200'
              }`}>
                {selectedAccountType.category === 'asset' ? 'Increases Net Worth' : 'Decreases Net Worth'}
              </Badge>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="balance" className="text-sm font-semibold text-slate-700">
                Current {formData.category === 'liability' ? 'Balance Owed' : 'Balance'}
              </Label>
              <Input
                id="balance"
                type="number"
                step="0.01"
                value={formData.current_balance}
                onChange={(e) => setFormData({...formData, current_balance: e.target.value})}
                placeholder="0.00"
                className="border-slate-200 focus:border-blue-500"
                required
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-semibold text-slate-700">Display Color</Label>
              <div className="flex gap-2 flex-wrap">
                {colorOptions.map((color) => (
                  <button
                    key={color}
                    type="button"
                    className={`w-8 h-8 rounded-full border-2 transition-all ${
                      formData.color === color ? 'border-slate-400 scale-110' : 'border-slate-200'
                    }`}
                    style={{ backgroundColor: color }}
                    onClick={() => setFormData({...formData, color})}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-6 border-t border-slate-200">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className="wealth-gradient text-white">
              Add Account
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}