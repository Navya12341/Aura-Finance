import React, { useState, useEffect } from 'react';
import { Budget as BudgetEntity } from '@/entities/Budget';
import { Account } from '@/entities/Account';
import { User } from '@/entities/User';
import { Transaction } from '@/entities/Transaction';
import { InvokeLLM } from '@/integrations/Core';
import { Button } from "@/components/ui/button";
import { Plus, PieChart, RefreshCw, Lightbulb } from "lucide-react";
import BudgetGrid from '../components/budget/BudgetGrid';
import AddBudgetModal from '../components/budget/AddBudgetModal';
import BudgetSuggestions from '../components/budget/BudgetSuggestions';
import BudgetOverview from '../components/budget/BudgetOverview';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Budget() {
  const [budgets, setBudgets] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [user, setUser] = useState(null);
  const [suggestions, setSuggestions] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSuggestionsLoading, setIsSuggestionsLoading] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7) + '-01');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [budgetsData, accountsData, transactionsData, userData] = await Promise.all([
        BudgetEntity.list('-updated_date'),
        Account.list(),
        Transaction.list('-date', 100),
        User.me().catch(() => null)
      ]);
      
      setBudgets(budgetsData);
      setAccounts(accountsData);
      setTransactions(transactionsData);
      setUser(userData);
    } catch (error) {
      console.error('Error loading data:', error);
    }
    setIsLoading(false);
  };

  const generateSuggestions = async () => {
    setIsSuggestionsLoading(true);
    try {
      const recentExpenses = transactions
        .filter(t => t.type === 'expense' && new Date(t.date) > new Date(Date.now() - 90 * 24 * 60 * 60 * 1000))
        .reduce((acc, t) => {
          acc[t.category] = (acc[t.category] || 0) + t.amount;
          return acc;
        }, {});

      const prompt = `Generate a comprehensive monthly budget plan for an Indian individual with:
      - Annual income: ₹${user?.annual_income?.toLocaleString('en-IN') || 'not specified'}
      - Recent 3-month expenses by category: ${JSON.stringify(recentExpenses)}
      - Risk tolerance: ${user?.risk_tolerance || 'moderate'}
      - Current budget items: ${budgets.length}

      Provide:
      1. Recommended budget allocation percentages for each category
      2. Specific budget amounts for each category based on income
      3. Money-saving tips for each category
      4. Investment and savings recommendations
      5. Emergency fund allocation

      Categories to include: housing, transportation, food, utilities, entertainment, healthcare, shopping, investments, savings, debt_payment

      Focus on practical Indian financial planning with specific rupee amounts.`;

      const response = await InvokeLLM({
        prompt,
        add_context_from_internet: true,
        response_json_schema: {
          type: "object",
          properties: {
            budget_plan: {
              type: "object",
              properties: {
                total_monthly_income: { type: "number" },
                categories: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      category: { type: "string" },
                      recommended_amount: { type: "number" },
                      percentage: { type: "number" },
                      tips: { type: "array", items: { type: "string" } }
                    }
                  }
                },
                financial_advice: {
                  type: "array",
                  items: { type: "string" }
                }
              }
            }
          }
        }
      });

      setSuggestions(response.budget_plan || null);
    } catch (error) {
      console.error('Error generating suggestions:', error);
    }
    setIsSuggestionsLoading(false);
  };

  const handleAddBudget = async (budgetData) => {
    try {
      await BudgetEntity.create(budgetData);
      setIsAddModalOpen(false);
      loadData();
    } catch (error) {
      console.error('Error adding budget:', error);
    }
  };

  const handleDeleteBudget = async (budgetId) => {
    try {
      await BudgetEntity.delete(budgetId);
      loadData();
    } catch (error) {
      console.error('Error deleting budget:', error);
    }
  };

  const currentMonthBudgets = budgets.filter(budget => budget.month === selectedMonth);

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-slate-200 rounded-lg w-64"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
              Budget Planning
            </h1>
            <p className="text-slate-600 text-lg">
              Plan, track, and optimize your monthly spending
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              onClick={generateSuggestions}
              variant="outline"
              className="border-blue-200 text-blue-700 hover:bg-blue-50"
              disabled={isSuggestionsLoading}
            >
              {isSuggestionsLoading ? (
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Lightbulb className="w-4 h-4 mr-2" />
              )}
              Get AI Plan
            </Button>
            <Button
              onClick={() => setIsAddModalOpen(true)}
              className="wealth-gradient text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Budget Item
            </Button>
          </div>
        </div>

        <BudgetOverview 
          budgets={currentMonthBudgets}
          selectedMonth={selectedMonth}
          onMonthChange={setSelectedMonth}
        />

        <Tabs defaultValue="current" className="w-full">
          <TabsList className="grid w-full grid-cols-3 glass-card border-none">
            <TabsTrigger value="current">Current Month</TabsTrigger>
            <TabsTrigger value="suggestions">AI Budget Plan</TabsTrigger>
            <TabsTrigger value="history">Budget History</TabsTrigger>
          </TabsList>
          
          <TabsContent value="current" className="space-y-6">
            <BudgetGrid 
              budgets={currentMonthBudgets} 
              onDelete={handleDeleteBudget}
              selectedMonth={selectedMonth}
            />
          </TabsContent>
          
          <TabsContent value="suggestions" className="space-y-6">
            <BudgetSuggestions 
              suggestions={suggestions}
              isLoading={isSuggestionsLoading}
              onRefresh={generateSuggestions}
              onAddBudget={handleAddBudget}
              selectedMonth={selectedMonth}
            />
          </TabsContent>
          
          <TabsContent value="history" className="space-y-6">
            <BudgetGrid 
              budgets={budgets} 
              onDelete={handleDeleteBudget}
              showHistory
            />
          </TabsContent>
        </Tabs>

        <AddBudgetModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onSave={handleAddBudget}
          accounts={accounts}
          selectedMonth={selectedMonth}
        />
      </div>
    </div>
  );
}