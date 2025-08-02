import React, { useState, useEffect } from 'react';
import { User } from '@/entities/User';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { User as UserIcon, Phone, Calendar, Briefcase, DollarSign, TrendingUp, Target } from "lucide-react";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      const userData = await User.me();
      setUser(userData);
      setFormData(userData);
    } catch (error) {
      console.error('Error loading user profile:', error);
    }
    setIsLoading(false);
  };

  const handleSave = async () => {
    try {
      await User.updateMyUserData(formData);
      setUser(formData);
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-slate-200 rounded-lg w-48"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="h-80 bg-slate-200 rounded-xl"></div>
              <div className="h-80 bg-slate-200 rounded-xl"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <h1 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-2">
              Profile Settings
            </h1>
            <p className="text-slate-600 text-lg">
              Manage your personal information and investment preferences
            </p>
          </div>
          <Button
            onClick={() => isEditing ? handleSave() : setIsEditing(true)}
            className="wealth-gradient text-white"
          >
            {isEditing ? 'Save Changes' : 'Edit Profile'}
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="glass-card border-none">
            <CardHeader>
              <CardTitle className="text-slate-600 font-semibold text-lg flex items-center gap-2">
                <UserIcon className="w-5 h-5 text-blue-500" />
                Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-semibold text-slate-700">Full Name</Label>
                  <Input
                    value={isEditing ? formData.full_name || '' : user?.full_name || ''}
                    onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                    disabled={!isEditing}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-sm font-semibold text-slate-700">Email</Label>
                  <Input
                    value={user?.email || ''}
                    disabled
                    className="mt-1 bg-slate-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-semibold text-slate-700">Phone</Label>
                  <Input
                    value={isEditing ? formData.phone || '' : user?.phone || ''}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    disabled={!isEditing}
                    className="mt-1"
                    placeholder="+91 98765 43210"
                  />
                </div>
                <div>
                  <Label className="text-sm font-semibold text-slate-700">Date of Birth</Label>
                  <Input
                    type="date"
                    value={isEditing ? formData.date_of_birth || '' : user?.date_of_birth || ''}
                    onChange={(e) => setFormData({...formData, date_of_birth: e.target.value})}
                    disabled={!isEditing}
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-semibold text-slate-700">Occupation</Label>
                  <Input
                    value={isEditing ? formData.occupation || '' : user?.occupation || ''}
                    onChange={(e) => setFormData({...formData, occupation: e.target.value})}
                    disabled={!isEditing}
                    className="mt-1"
                    placeholder="Software Engineer"
                  />
                </div>
                <div>
                  <Label className="text-sm font-semibold text-slate-700">Annual Income</Label>
                  <Input
                    type="number"
                    value={isEditing ? formData.annual_income || '' : user?.annual_income || ''}
                    onChange={(e) => setFormData({...formData, annual_income: parseFloat(e.target.value)})}
                    disabled={!isEditing}
                    className="mt-1"
                    placeholder="1200000"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-none">
            <CardHeader>
              <CardTitle className="text-slate-600 font-semibold text-lg flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-500" />
                Investment Profile
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-sm font-semibold text-slate-700">Risk Tolerance</Label>
                <Select
                  value={isEditing ? formData.risk_tolerance || 'moderate' : user?.risk_tolerance || 'moderate'}
                  onValueChange={(value) => setFormData({...formData, risk_tolerance: value})}
                  disabled={!isEditing}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="conservative">Conservative</SelectItem>
                    <SelectItem value="moderate">Moderate</SelectItem>
                    <SelectItem value="aggressive">Aggressive</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-sm font-semibold text-slate-700">Investment Experience</Label>
                <Select
                  value={isEditing ? formData.investment_experience || 'beginner' : user?.investment_experience || 'beginner'}
                  onValueChange={(value) => setFormData({...formData, investment_experience: value})}
                  disabled={!isEditing}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="beginner">Beginner</SelectItem>
                    <SelectItem value="intermediate">Intermediate</SelectItem>
                    <SelectItem value="advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="pt-4 border-t border-slate-200">
                <Label className="text-sm font-semibold text-slate-700 mb-3 block">Profile Summary</Label>
                <div className="space-y-2">
                  <Badge className="bg-blue-100 text-blue-700 border-blue-200">
                    {user?.risk_tolerance || 'moderate'} risk
                  </Badge>
                  <Badge className="bg-green-100 text-green-700 border-green-200">
                    {user?.investment_experience || 'beginner'} investor
                  </Badge>
                  {user?.annual_income && (
                    <Badge className="bg-purple-100 text-purple-700 border-purple-200">
                      ₹{user.annual_income.toLocaleString('en-IN')} income
                    </Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}