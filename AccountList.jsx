import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Account } from '@/entities/Account';
import { Goal } from '@/entities/Goal';
import { Budget } from '@/entities/Budget';
import { Investment } from '@/entities/Investment';
import { Banknote, Landmark, Wallet, Trash2, Edit, ArrowRightLeft, Target, PieChart, TrendingUp } from "lucide-react";

export default function AccountList({ accounts, onRefresh }) {
  const [editingAccount, setEditingAccount] = useState(null);
  const [transferModal, setTransferModal] = useState({ isOpen: false, fromAccount: null, transferType: 'account' });
  const [formData, setFormData] = useState({});
  const [transferData, setTransferData] = useState({
    toAccountId: '',
    amount: '',
    description: 'Transfer',
    goalId: '',
    budgetCategory: '',
    investmentData: {
      symbol: '',
      name: '',
      investment_type: 'stock'
    }
  });
  const [goals, setGoals] = useState([]);
  const [budgetCategories] = useState([
    'housing', 'transportation', 'food', 'utilities', 'entertainment', 
    'healthcare', 'shopping', 'investments', 'savings', 'debt_payment', 'other'
  ]);

  React.useEffect(() => {
    loadGoals();
  }, []);

  const loadGoals = async () => {
    try {
      const goalsData = await Goal.filter({ is_active: true });
      setGoals(goalsData);
    } catch (error) {
      console.error('Error loading goals:', error);
    }
  };

  const handleDeleteAccount = async (accountId) => {
    try {
      await Account.delete(accountId);
      onRefresh();
    } catch (error) {
      console.error('Error deleting account:', error);
    }
  };

  const handleEditAccount = (account) => {
    setEditingAccount(account);
    setFormData({
      name: account.name,
      current_balance: account.current_balance,
      institution: account.institution,
      type: account.type
    });
  };

  const handleSaveEdit = async () => {
    try {
      await Account.update(editingAccount.id, {
        ...formData,
        current_balance: parseFloat(formData.current_balance) || 0
      });
      setEditingAccount(null);
      onRefresh();
    } catch (error) {
      console.error('Error updating account:', error);
    }
  };

  const handleTransfer = async () => {
    try {
      const fromAccount = transferModal.fromAccount;
      const amount = parseFloat(transferData.amount);
      
      // Update source account
      await Account.update(fromAccount.id, {
        current_balance: fromAccount.current_balance - amount
      });

      // Handle different transfer types
      if (transferModal.transferType === 'account') {
        // Transfer to another account
        const toAccount = accounts.find(acc => acc.id === transferData.toAccountId);
        await Account.update(transferData.toAccountId, {
          current_balance: toAccount.current_balance + amount
        });
      } else if (transferModal.transferType === 'goal') {
        // Add money to goal
        const goal = goals.find(g => g.id === transferData.goalId);
        await Goal.update(transferData.goalId, {
          current_amount: goal.current_amount + amount
        });
      } else if (transferModal.transferType === 'budget') {
        // Add to budget (create or update budget item)
        const currentMonth = new Date().toISOString().slice(0, 7) + '-01';
        try {
          await Budget.create({
            month: currentMonth,
            category: transferData.budgetCategory,
            budgeted_amount: amount,
            actual_amount: 0
          });
        } catch (error) {
          // Budget item might already exist, handle accordingly
          console.log('Budget item creation handled');
        }
      } else if (transferModal.transferType === 'investment') {
        // Create investment
        await Investment.create({
          ...transferData.investmentData,
          shares: 1,
          purchase_price: amount,
          current_price: amount,
          account_id: fromAccount.id,
          last_updated: new Date().toISOString()
        });
      }
      
      setTransferModal({ isOpen: false, fromAccount: null, transferType: 'account' });
      setTransferData({
        toAccountId: '',
        amount: '',
        description: 'Transfer',
        goalId: '',
        budgetCategory: '',
        investmentData: { symbol: '', name: '', investment_type: 'stock' }
      });
      onRefresh();
    } catch (error) {
      console.error('Error transferring funds:', error);
    }
  };

  return (
    <>
      <Card className="glass-card border-none col-span-2">
        <CardHeader>
          <CardTitle className="text-slate-600 font-semibold text-lg flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wallet className="w-5 h-5 text-blue-500" />
              My Accounts
            </div>
            <Button
              onClick={() => setTransferModal({ isOpen: true, fromAccount: null, transferType: 'account' })}
              size="sm"
              className="wealth-gradient text-white"
            >
              Quick Transfer
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
            {accounts.length > 0 ? (
              accounts.map(account => (
                <div key={account.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-colors group">
                  <div className="flex items-center gap-3">
                    <span className="w-2 h-8 rounded-full" style={{ backgroundColor: account.color }}></span>
                    <div>
                      <p className="font-semibold text-slate-800">{account.name}</p>
                      <p className="text-sm text-slate-500 flex items-center gap-1">
                        <Landmark className="w-3 h-3" />
                        {account.institution || 'N/A'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="font-bold text-slate-900 text-lg">
                        ₹{account.current_balance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                      <Badge className={`mt-1 ${
                        account.category === 'asset' 
                          ? 'bg-green-100 text-green-700 border-green-200' 
                          : 'bg-red-100 text-red-700 border-red-200'
                      }`}>
                        {account.category}
                      </Badge>
                    </div>
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEditAccount(account)}
                        className="text-blue-500 hover:text-blue-700 hover:bg-blue-50"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setTransferModal({ isOpen: true, fromAccount: account, transferType: 'account' })}
                        className="text-green-500 hover:text-green-700 hover:bg-green-50"
                      >
                        <ArrowRightLeft className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDeleteAccount(account.id)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <Banknote className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 font-medium">No accounts added yet.</p>
                <p className="text-sm text-slate-400 mt-1">Add an account to see it here.</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Edit Account Modal */}
      <Dialog open={editingAccount !== null} onOpenChange={() => setEditingAccount(null)}>
        <DialogContent className="glass-card border-none max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Account</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-700">Account Name</label>
              <Input
                value={formData.name || ''}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Current Balance</label>
              <Input
                type="number"
                step="0.01"
                value={formData.current_balance || ''}
                onChange={(e) => setFormData({...formData, current_balance: e.target.value})}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Institution</label>
              <Input
                value={formData.institution || ''}
                onChange={(e) => setFormData({...formData, institution: e.target.value})}
                className="mt-1"
              />
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setEditingAccount(null)}>Cancel</Button>
              <Button onClick={handleSaveEdit} className="wealth-gradient text-white">Save Changes</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Enhanced Transfer Modal */}
      <Dialog open={transferModal.isOpen} onOpenChange={(open) => setTransferModal({ isOpen: open, fromAccount: null, transferType: 'account' })}>
        <DialogContent className="glass-card border-none max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Transfer & Allocate Funds</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {transferModal.fromAccount && (
              <div className="bg-blue-50 p-3 rounded-lg">
                <p className="text-sm text-blue-800">
                  From: <span className="font-semibold">{transferModal.fromAccount.name}</span>
                </p>
                <p className="text-sm text-blue-600">
                  Available: ₹{transferModal.fromAccount.current_balance.toLocaleString('en-IN')}
                </p>
              </div>
            )}

            <div>
              <label className="text-sm font-medium text-slate-700">Transfer Type</label>
              <Select 
                value={transferModal.transferType} 
                onValueChange={(value) => setTransferModal({...transferModal, transferType: value})}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="account">
                    <div className="flex items-center gap-2">
                      <ArrowRightLeft className="w-4 h-4" />
                      To Another Account
                    </div>
                  </SelectItem>
                  <SelectItem value="goal">
                    <div className="flex items-center gap-2">
                      <Target className="w-4 h-4" />
                      To Financial Goal
                    </div>
                  </SelectItem>
                  <SelectItem value="budget">
                    <div className="flex items-center gap-2">
                      <PieChart className="w-4 h-4" />
                      To Budget Category
                    </div>
                  </SelectItem>
                  <SelectItem value="investment">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4" />
                      To Investment
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Conditional destination selectors */}
            {transferModal.transferType === 'account' && (
              <div>
                <label className="text-sm font-medium text-slate-700">Transfer To Account</label>
                <Select value={transferData.toAccountId} onValueChange={(value) => setTransferData({...transferData, toAccountId: value})}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select destination account" />
                  </SelectTrigger>
                  <SelectContent>
                    {accounts
                      .filter(acc => acc.id !== transferModal.fromAccount?.id)
                      .map(account => (
                        <SelectItem key={account.id} value={account.id}>
                          {account.name} (₹{account.current_balance.toLocaleString('en-IN')})
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {transferModal.transferType === 'goal' && (
              <div>
                <label className="text-sm font-medium text-slate-700">Select Goal</label>
                <Select value={transferData.goalId} onValueChange={(value) => setTransferData({...transferData, goalId: value})}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select financial goal" />
                  </SelectTrigger>
                  <SelectContent>
                    {goals.map(goal => (
                      <SelectItem key={goal.id} value={goal.id}>
                        {goal.title} (₹{goal.current_amount.toLocaleString('en-IN')} / ₹{goal.target_amount.toLocaleString('en-IN')})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {transferModal.transferType === 'budget' && (
              <div>
                <label className="text-sm font-medium text-slate-700">Budget Category</label>
                <Select value={transferData.budgetCategory} onValueChange={(value) => setTransferData({...transferData, budgetCategory: value})}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select budget category" />
                  </SelectTrigger>
                  <SelectContent>
                    {budgetCategories.map(category => (
                      <SelectItem key={category} value={category}>
                        {category.replace('_', ' ').toUpperCase()}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {transferModal.transferType === 'investment' && (
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-slate-700">Investment Symbol</label>
                  <Input
                    value={transferData.investmentData.symbol}
                    onChange={(e) => setTransferData({
                      ...transferData, 
                      investmentData: {...transferData.investmentData, symbol: e.target.value.toUpperCase()}
                    })}
                    placeholder="e.g., RELIANCE, NIFTY50"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">Investment Name</label>
                  <Input
                    value={transferData.investmentData.name}
                    onChange={(e) => setTransferData({
                      ...transferData, 
                      investmentData: {...transferData.investmentData, name: e.target.value}
                    })}
                    placeholder="e.g., Reliance Industries"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">Investment Type</label>
                  <Select 
                    value={transferData.investmentData.investment_type} 
                    onValueChange={(value) => setTransferData({
                      ...transferData, 
                      investmentData: {...transferData.investmentData, investment_type: value}
                    })}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="stock">Stock</SelectItem>
                      <SelectItem value="etf">ETF</SelectItem>
                      <SelectItem value="mutual_fund">Mutual Fund</SelectItem>
                      <SelectItem value="bond">Bond</SelectItem>
                      <SelectItem value="crypto">Cryptocurrency</SelectItem>
                      <SelectItem value="reit">REIT</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
            
            <div>
              <label className="text-sm font-medium text-slate-700">Amount</label>
              <Input
                type="number"
                step="0.01"
                value={transferData.amount}
                onChange={(e) => setTransferData({...transferData, amount: e.target.value})}
                className="mt-1"
                max={transferModal.fromAccount?.current_balance}
              />
            </div>
            
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setTransferModal({ isOpen: false, fromAccount: null, transferType: 'account' })}>
                Cancel
              </Button>
              <Button 
                onClick={handleTransfer} 
                className="wealth-gradient text-white"
                disabled={!transferData.amount || 
                  (transferModal.transferType === 'account' && !transferData.toAccountId) ||
                  (transferModal.transferType === 'goal' && !transferData.goalId) ||
                  (transferModal.transferType === 'budget' && !transferData.budgetCategory) ||
                  (transferModal.transferType === 'investment' && (!transferData.investmentData.symbol || !transferData.investmentData.name))
                }
              >
                {transferModal.transferType === 'account' ? 'Transfer' : 
                 transferModal.transferType === 'goal' ? 'Add to Goal' :
                 transferModal.transferType === 'budget' ? 'Allocate to Budget' : 'Invest'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}