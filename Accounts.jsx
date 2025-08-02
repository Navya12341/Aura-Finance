import React, { useState, useEffect } from 'react';
import { Account } from '@/entities/Account';
import { Transaction } from '@/entities/Transaction';
import { Button } from "@/components/ui/button";
import { Plus, Wallet } from "lucide-react";
import AccountGrid from '../components/accounts/AccountGrid';
import AddAccountModal from '../components/accounts/AddAccountModal';
import TransactionHistory from '../components/accounts/TransactionHistory';
import AccountSummary from '../components/accounts/AccountSummary';

export default function Accounts() {
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [accountsData, transactionsData] = await Promise.all([
        Account.list('-updated_date'),
        Transaction.list('-date', 200)
      ]);
      
      setAccounts(accountsData);
      setTransactions(transactionsData);
    } catch (error) {
      console.error('Error loading data:', error);
    }
    setIsLoading(false);
  };

  const handleAddAccount = async (accountData) => {
    try {
      await Account.create(accountData);
      setIsAddModalOpen(false);
      loadData();
    } catch (error) {
      console.error('Error adding account:', error);
    }
  };

  const handleDeleteAccount = async (accountId) => {
    try {
      await Account.delete(accountId);
      if (selectedAccount?.id === accountId) {
        setSelectedAccount(null);
      }
      loadData();
    } catch (error) {
      console.error('Error deleting account:', error);
    }
  };

  const handleUpdateAccount = async (accountId, updates) => {
    try {
      await Account.update(accountId, updates);
      loadData();
    } catch (error) {
      console.error('Error updating account:', error);
    }
  };

  const handleAddTransaction = async (transactionData) => {
    try {
      await Transaction.create(transactionData);
      
      // Update account balance
      const account = accounts.find(acc => acc.id === transactionData.account_id);
      if (account) {
        const newBalance = transactionData.type === 'income' 
          ? account.current_balance + transactionData.amount
          : account.current_balance - transactionData.amount;
        
        await Account.update(account.id, { current_balance: newBalance });
      }
      
      loadData();
    } catch (error) {
      console.error('Error adding transaction:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-slate-200 rounded-lg w-64"></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {Array(6).fill(0).map((_, i) => (
                <div key={i} className="h-48 bg-slate-200 rounded-xl"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <h1 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-2">
              Accounts
            </h1>
            <p className="text-slate-600 text-lg">
              Manage your bank accounts and track transactions
            </p>
          </div>
          <Button
            onClick={() => setIsAddModalOpen(true)}
            className="wealth-gradient text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Account
          </Button>
        </div>

        <AccountSummary accounts={accounts} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <AccountGrid 
              accounts={accounts} 
              onSelectAccount={setSelectedAccount}
              onDeleteAccount={handleDeleteAccount}
              onUpdateAccount={handleUpdateAccount}
              selectedAccount={selectedAccount}
            />
          </div>
          
          <div>
            <TransactionHistory 
              account={selectedAccount}
              transactions={transactions.filter(t => !selectedAccount || t.account_id === selectedAccount.id)}
              onAddTransaction={handleAddTransaction}
            />
          </div>
        </div>

        <AddAccountModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onSave={handleAddAccount}
        />
      </div>
    </div>
  );
}