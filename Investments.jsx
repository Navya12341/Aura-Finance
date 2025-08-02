
import React, { useState, useEffect } from 'react';
import { Investment } from '@/entities/Investment';
import { Account } from '@/entities/Account';
import { User } from '@/entities/User';
import { InvokeLLM } from '@/integrations/Core';
import { Button } from "@/components/ui/button";
import { Plus, TrendingUp, TrendingDown, RefreshCw, Lightbulb, BookOpen } from "lucide-react";
import InvestmentGrid from '../components/investments/InvestmentGrid';
import AddInvestmentModal from '../components/investments/AddInvestmentModal';
import InvestmentSuggestions from '../components/investments/InvestmentSuggestions';
import InvestmentGuide from '../components/investments/InvestmentGuide';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Investments() {
  const [investments, setInvestments] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [user, setUser] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSuggestionsLoading, setIsSuggestionsLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [investmentsData, accountsData, userData] = await Promise.all([
        Investment.list('-updated_date'),
        Account.filter({ type: 'investment' }),
        User.me().catch(() => null)
      ]);
      
      setInvestments(investmentsData);
      setAccounts(accountsData);
      setUser(userData);
    } catch (error) {
      console.error('Error loading data:', error);
    }
    setIsLoading(false);
  };

  const generateSuggestions = async () => {
    setIsSuggestionsLoading(true);
    try {
      const prompt = `Generate 8 comprehensive investment suggestions for an Indian investor in 2024 with the following profile:
      - Risk tolerance: ${user?.risk_tolerance || 'moderate'}
      - Experience: ${user?.investment_experience || 'beginner'}
      - Annual income: ₹${user?.annual_income?.toLocaleString('en-IN') || 'not specified'}
      - Current investments: ${investments.length} holdings
      
      Include a diverse mix:
      1. Large-cap Indian stocks (3 suggestions) - Use real NSE symbols like RELIANCE, TCS, HDFCBANK
      2. ETFs/Index Funds (2 suggestions) - NIFTY50, NIFTYNXT50 ETFs
      3. Gold investment options (1 suggestion) - Gold ETFs, Digital Gold, Gold bonds
      4. Fixed Deposits/Bonds (1 suggestion) - Government bonds, Corporate FDs
      5. International funds (1 suggestion) - US market exposure
      
      For each suggestion provide:
      - Real investment symbol (for stocks use NSE format)
      - Full investment name
      - Current price range based on 2024 market levels
      - Expected 12-month return percentage (realistic)
      - Risk level (Low/Medium/High)
      - Detailed reason for recommendation based on current market conditions
      - Investment type

      Use current Indian market data and realistic valuations.`;

      const response = await InvokeLLM({
        prompt,
        add_context_from_internet: true,
        response_json_schema: {
          type: "object",
          properties: {
            suggestions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  symbol: { type: "string" },
                  price_range: { type: "string" },
                  expected_return: { type: "string" },
                  risk_level: { type: "string" },
                  reason: { type: "string" },
                  investment_type: { type: "string" }
                }
              }
            }
          }
        }
      });

      setSuggestions(response.suggestions || []);
    } catch (error) {
      console.error('Error generating suggestions:', error);
    }
    setIsSuggestionsLoading(false);
  };

  const handleAddInvestment = async (investmentData) => {
    try {
      await Investment.create(investmentData);
      setIsAddModalOpen(false);
      loadData();
    } catch (error) {
      console.error('Error adding investment:', error);
    }
  };

  const handleDeleteInvestment = async (investmentId) => {
    try {
      await Investment.delete(investmentId);
      loadData();
    } catch (error) {
      console.error('Error deleting investment:', error);
    }
  };

  const totalValue = investments.reduce((sum, inv) => sum + (inv.shares * inv.current_price), 0);
  const totalCost = investments.reduce((sum, inv) => sum + (inv.shares * inv.purchase_price), 0);
  const totalGainLoss = totalValue - totalCost;
  const gainLossPercentage = totalCost > 0 ? ((totalGainLoss / totalCost) * 100) : 0;

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-slate-200 rounded-lg w-64"></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {Array(6).fill(0).map((_, i) => (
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
              Investment Portfolio
            </h1>
            <p className="text-slate-600 text-lg">
              Track your investments and discover new opportunities
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              onClick={generateSuggestions}
              variant="outline"
              className="border-green-200 text-green-700 hover:bg-green-50"
              disabled={isSuggestionsLoading}
            >
              {isSuggestionsLoading ? (
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Lightbulb className="w-4 h-4 mr-2" />
              )}
              Get Suggestions
            </Button>
            <Button
              onClick={() => setIsAddModalOpen(true)}
              className="wealth-gradient text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Investment
            </Button>
          </div>
        </div>

        {/* Portfolio Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-card metric-card border-none p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-slate-600 font-semibold">Total Value</h3>
              <TrendingUp className="w-5 h-5 text-blue-500" />
            </div>
            <p className="text-3xl font-bold text-slate-900">
              ₹{totalValue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>

          <div className="glass-card metric-card border-none p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-slate-600 font-semibold">Total Gain/Loss</h3>
              {totalGainLoss >= 0 ? (
                <TrendingUp className="w-5 h-5 text-green-500" />
              ) : (
                <TrendingDown className="w-5 h-5 text-red-500" />
              )}
            </div>
            <p className={`text-3xl font-bold ${totalGainLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {totalGainLoss >= 0 ? '+' : ''}₹{totalGainLoss.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className={`text-sm ${totalGainLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {totalGainLoss >= 0 ? '+' : ''}{gainLossPercentage.toFixed(2)}%
            </p>
          </div>

          <div className="glass-card metric-card border-none p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-slate-600 font-semibold">Holdings</h3>
              <BookOpen className="w-5 h-5 text-purple-500" />
            </div>
            <p className="text-3xl font-bold text-slate-900">{investments.length}</p>
            <p className="text-sm text-slate-500">Active investments</p>
          </div>
        </div>

        <Tabs defaultValue="portfolio" className="w-full">
          <TabsList className="grid w-full grid-cols-3 glass-card border-none">
            <TabsTrigger value="portfolio">My Portfolio</TabsTrigger>
            <TabsTrigger value="suggestions">AI Suggestions</TabsTrigger>
            <TabsTrigger value="guide">Investment Guide</TabsTrigger>
          </TabsList>
          
          <TabsContent value="portfolio" className="space-y-6">
            <InvestmentGrid 
              investments={investments} 
              onDelete={handleDeleteInvestment}
            />
          </TabsContent>
          
          <TabsContent value="suggestions" className="space-y-6">
            <InvestmentSuggestions 
              suggestions={suggestions}
              isLoading={isSuggestionsLoading}
              onRefresh={generateSuggestions}
              userProfile={user}
            />
          </TabsContent>
          
          <TabsContent value="guide" className="space-y-6">
            <InvestmentGuide userProfile={user} />
          </TabsContent>
        </Tabs>

        <AddInvestmentModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onSave={handleAddInvestment}
          accounts={accounts}
        />
      </div>
    </div>
  );
}
