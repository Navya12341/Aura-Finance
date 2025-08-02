import React, { useState, useEffect } from 'react';
import { Account } from '@/entities/Account';
import { Investment } from '@/entities/Investment';
import { Budget } from '@/entities/Budget';
import { Goal } from '@/entities/Goal';
import NetWorthCard from '../components/dashboard/NetWorthCard';
import InvestmentOverview from '../components/dashboard/InvestmentOverview';
import BudgetProgress from '../components/dashboard/BudgetProgress';
import GoalTracker from '../components/dashboard/GoalTracker';
import AccountList from '../components/dashboard/AccountList';
import AddAccountModal from '../components/dashboard/AddAccountModal';

export default function Dashboard() {
  const [accounts, setAccounts] = useState([]);
  const [investments, setInvestments] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [goals, setGoals] = useState([]);
  const [isAddAccountOpen, setIsAddAccountOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [accountsData, investmentsData, budgetsData, goalsData] = await Promise.all([
        Account.list('-updated_date'),
        Investment.list('-updated_date'),
        Budget.list('-updated_date'),
        Goal.list('-updated_date')
      ]);
      
      setAccounts(accountsData);
      setInvestments(investmentsData);
      setBudgets(budgetsData);
      setGoals(goalsData);
    } catch (error) {
      console.error('Error loading data:', error);
    }
    setIsLoading(false);
  };

  const handleAddAccount = async (accountData) => {
    try {
      await Account.create(accountData);
      setIsAddAccountOpen(false);
      loadData();
    } catch (error) {
      console.error('Error adding account:', error);
    }
  };

  const totalAssets = accounts
    .filter(account => account.category === 'asset' && account.is_active)
    .reduce((sum, account) => sum + account.current_balance, 0);

  const totalLiabilities = accounts
    .filter(account => account.category === 'liability' && account.is_active)
    .reduce((sum, account) => sum + account.current_balance, 0);

  const currentMonth = new Date().toISOString().slice(0, 7) + '-01';
  const currentMonthBudgets = budgets.filter(budget => budget.month === currentMonth);

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-slate-200 rounded-lg w-64"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array(4).fill(0).map((_, i) => (
                <div key={i} className="h-40 bg-slate-200 rounded-xl"></div>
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
              Welcome to Your Financial Dashboard
            </h1>
            <p className="text-slate-600 text-lg">
              Track your wealth, monitor investments, and achieve your financial goals
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <NetWorthCard
            totalAssets={totalAssets}
            totalLiabilities={totalLiabilities}
            previousNetWorth={0}
          />
          
          <InvestmentOverview investments={investments} />
          
          <BudgetProgress budgetItems={currentMonthBudgets} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <AccountList accounts={accounts} onRefresh={loadData} />
          </div>
          <div>
            <GoalTracker goals={goals} accounts={accounts} />
          </div>
        </div>

        <AddAccountModal
          isOpen={isAddAccountOpen}
          onClose={() => setIsAddAccountOpen(false)}
          onSave={handleAddAccount}
        />
      </div>
    </div>
  );
}