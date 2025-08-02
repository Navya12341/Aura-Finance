import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogOverlay } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Wallet, Edit, Trash2, ArrowRightLeft, Eye, Plus, Minus } from "lucide-react";

export default function AccountGrid({ accounts, onSelectAccount, onDeleteAccount, onUpdateAccount, selectedAccount }) {
  const [editingAccount, setEditingAccount] = useState(null);
  const [transferModal, setTransferModal] = useState({ isOpen: false, fromAccount: null });
  const [adjustModal, setAdjustModal] = useState({ isOpen: false, account: null, type: 'add' });
  const [formData, setFormData] = useState({});
  const [transferData, setTransferData] = useState({
    toAccountId: '',
    amount: '',
    description: 'Account Transfer'
  });
  const [adjustAmount, setAdjustAmount] = useState('');

  const handleEditAccount = (account) => {
    setEditingAccount(account);
    setFormData({
      name: account.name,
      current_balance: account.current_balance,
      institution: account.institution
    });
  };

  const handleSaveEdit = async () => {
    try {
      await onUpdateAccount(editingAccount.id, {
        ...formData,
        current_balance: parseFloat(formData.current_balance) || 0
      });
      setEditingAccount(null);
      setFormData({});
    } catch (error) {
      console.error('Error updating account:', error);
    }
  };

  const handleTransfer = async () => {
    try {
      const fromAccount = transferModal.fromAccount;
      const amount = parseFloat(transferData.amount);
      
      // Update source account
      await onUpdateAccount(fromAccount.id, {
        current_balance: fromAccount.current_balance - amount
      });
      
      // Update destination account
      const toAccount = accounts.find(acc => acc.id === transferData.toAccountId);
      await onUpdateAccount(transferData.toAccountId, {
        current_balance: toAccount.current_balance + amount
      });
      
      setTransferModal({ isOpen: false, fromAccount: null });
      setTransferData({ toAccountId: '', amount: '', description: 'Account Transfer' });
    } catch (error) {
      console.error('Error transferring funds:', error);
    }
  };

  const handleAdjustBalance = async () => {
    try {
      const account = adjustModal.account;
      const amount = parseFloat(adjustAmount);
      const newBalance = adjustModal.type === 'add' 
        ? account.current_balance + amount
        : account.current_balance - amount;
      
      await onUpdateAccount(account.id, {
        current_balance: Math.max(0, newBalance)
      });
      
      setAdjustModal({ isOpen: false, account: null, type: 'add' });
      setAdjustAmount('');
    } catch (error) {
      console.error('Error adjusting balance:', error);
    }
  };

  if (accounts.length === 0) {
    return (
      <div className="text-center py-12">
        <Wallet className="w-16 h-16 text-slate-300 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-slate-700 mb-2">No accounts yet</h3>
        <p className="text-slate-500">Add your first account to start tracking your finances</p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-slate-900">All Accounts</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {accounts.map((account) => (
            <Card 
              key={account.id} 
              className={`glass-card metric-card border-none cursor-pointer transition-all group ${
                selectedAccount?.id === account.id ? 'ring-2 ring-blue-400' : ''
              }`}
              onClick={() => onSelectAccount(account)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <span 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: account.color }}
                    ></span>
                    <div>
                      <CardTitle className="text-lg font-bold text-slate-900">
                        {account.name}
                      </CardTitle>
                      <p className="text-sm text-slate-600">{account.institution}</p>
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        setAdjustModal({ isOpen: true, account, type: 'add' });
                      }}
                      className="text-green-500 hover:text-green-700 hover:bg-green-50"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        setAdjustModal({ isOpen: true, account, type: 'subtract' });
                      }}
                      className="text-orange-500 hover:text-orange-700 hover:bg-orange-50"
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        setTransferModal({ isOpen: true, fromAccount: account });
                      }}
                      className="text-blue-500 hover:text-blue-700 hover:bg-blue-50"
                    >
                      <ArrowRightLeft className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditAccount(account);
                      }}
                      className="text-purple-500 hover:text-purple-700 hover:bg-purple-50"
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteAccount(account.id);
                      }}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Balance</span>
                  <span className="text-2xl font-bold text-slate-900">
                    ₹{account.current_balance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <Badge className={`${
                    account.category === 'asset' 
                      ? 'bg-green-100 text-green-700 border-green-200' 
                      : 'bg-red-100 text-red-700 border-red-200'
                  }`}>
                    {account.category}
                  </Badge>
                  <span className="text-xs text-slate-500 capitalize">
                    {account.type.replace('_', ' ')}
                  </span>
                </div>

                {selectedAccount?.id === account.id && (
                  <div className="flex items-center gap-2 text-blue-600 text-sm">
                    <Eye className="w-4 h-4" />
                    <span>Viewing transactions</span>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Edit Account Modal */}
      <Dialog open={editingAccount !== null} onOpenChange={() => setEditingAccount(null)}>
        <DialogOverlay className="dialog-overlay" />
        <DialogContent className="glass-card border-none max-w-md dialog-content">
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

      {/* Transfer Modal */}
      <Dialog open={transferModal.isOpen} onOpenChange={(open) => setTransferModal({ ...transferModal, isOpen: open })}>
        <DialogOverlay className="dialog-overlay" />
        <DialogContent className="glass-card border-none max-w-md dialog-content">
          <DialogHeader>
            <DialogTitle>Transfer from {transferModal.fromAccount?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {transferModal.fromAccount && (
              <div className="bg-blue-50 p-3 rounded-lg">
                <p className="text-sm text-blue-800">
                  Available: ₹{transferModal.fromAccount.current_balance.toLocaleString('en-IN')}
                </p>
              </div>
            )}
            
            <div>
              <label className="text-sm font-medium text-slate-700">Transfer To</label>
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
              <Button variant="outline" onClick={() => setTransferModal({ isOpen: false, fromAccount: null })}>
                Cancel
              </Button>
              <Button 
                onClick={handleTransfer} 
                className="wealth-gradient text-white"
                disabled={!transferData.amount || !transferData.toAccountId}
              >
                Transfer
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Adjust Balance Modal */}
      <Dialog open={adjustModal.isOpen} onOpenChange={(open) => setAdjustModal({ ...adjustModal, isOpen: open })}>
        <DialogOverlay className="dialog-overlay" />
        <DialogContent className="glass-card border-none max-w-md dialog-content">
          <DialogHeader>
            <DialogTitle>
              {adjustModal.type === 'add' ? 'Add Money to' : 'Subtract Money from'} {adjustModal.account?.name}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="bg-slate-50 p-3 rounded-lg">
              <p className="text-sm text-slate-600">
                Current Balance: ₹{adjustModal.account?.current_balance.toLocaleString('en-IN')}
              </p>
            </div>
            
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
            
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setAdjustModal({ isOpen: false, account: null, type: 'add' })}>
                Cancel
              </Button>
              <Button 
                onClick={handleAdjustBalance}
                className={adjustModal.type === 'add' ? 'bg-green-500 hover:bg-green-600 text-white' : 'bg-red-500 hover:bg-red-600 text-white'}
                disabled={!adjustAmount || parseFloat(adjustAmount) <= 0}
              >
                {adjustModal.type === 'add' ? 'Add Money' : 'Subtract Money'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}