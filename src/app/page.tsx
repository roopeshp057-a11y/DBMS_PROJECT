'use client';

import React, { useState, useEffect } from 'react';
import {
  Utensils,
  TrendingDown,
  AlertTriangle,
  Leaf,
  DollarSign,
  Calendar,
  CheckCircle2,
  ChefHat,
  Layers,
  RefreshCw,
  Sliders,
  Tag,
  Send,
  Plus,
  Minus,
  BarChart3,
  MessageSquare,
  Star,
  LogOut,
  User,
  Lock,
  ArrowRight,
  Shield,
  BookOpen,
  X,
} from 'lucide-react';

interface CurrentUser {
  id: number;
  name: string;
  email: string;
  role: 'ADMIN' | 'STAFF' | 'STUDENT';
}

export default function Home() {
  // Authentication State
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [selectedRole, setSelectedRole] = useState<'ADMIN' | 'STAFF' | 'STUDENT'>('ADMIN');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // App Data State
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<any>(null);
  const [batches, setBatches] = useState<any[]>([]);
  const [deals, setDeals] = useState<any[]>([]);
  const [feedbackList, setFeedbackList] = useState<any[]>([]);
  const [feedbackAgg, setFeedbackAgg] = useState<any[]>([]);
  const [feedbackFilterFood, setFeedbackFilterFood] = useState('ALL');

  // Staff Form State
  const [staffFoodId, setStaffFoodId] = useState('1');
  const [staffMealType, setStaffMealType] = useState('LUNCH');
  const [staffPrepared, setStaffPrepared] = useState(100);
  const [staffSold, setStaffSold] = useState(75);
  const [staffSubmitting, setStaffSubmitting] = useState(false);
  const [staffNotice, setStaffNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Smart Prep Simulator State
  const [simFoodId, setSimFoodId] = useState(1);
  const [simDay, setSimDay] = useState('Friday');
  const [simData, setSimData] = useState<any>(null);

  // Staff Day Wastage Viewer State
  const [selectedWastageDay, setSelectedWastageDay] = useState('Friday');
  const [staffRecData, setStaffRecData] = useState<any>(null);

  // Add New Dish Form State
  const [newDishName, setNewDishName] = useState('');
  const [newDishCategory, setNewDishCategory] = useState('Lunch');
  const [newDishCost, setNewDishCost] = useState('');
  const [newDishPrice, setNewDishPrice] = useState('');
  const [newDishSubmitting, setNewDishSubmitting] = useState(false);
  const [newDishNotice, setNewDishNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [showAddDishForm, setShowAddDishForm] = useState(false);

  // Add Surplus Deal form state
  const [showAddDealForm, setShowAddDealForm] = useState(false);
  const [newDealFoodId, setNewDealFoodId] = useState('1');
  const [newDealQty, setNewDealQty] = useState('10');
  const [newDealDiscount, setNewDealDiscount] = useState('30');
  const [newDealExpiresAt, setNewDealExpiresAt] = useState('04:00 PM');
  const [newDealNotice, setNewDealNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [newDealSubmitting, setNewDealSubmitting] = useState(false);

  // Student Feedback State
  const [studentFoodId, setStudentFoodId] = useState('1');
  const [studentRating, setStudentRating] = useState(3);
  const [selectedTags, setSelectedTags] = useState<string[]>(['too_spicy']);
  const [studentComment, setStudentComment] = useState('');
  const [studentSuccess, setStudentSuccess] = useState(false);
  const [claimSuccess, setClaimSuccess] = useState<string | null>(null);

  // Fetch Core Data
  const fetchData = async () => {
    setLoading(true);
    try {
      const [resAnalytics, resBatches, resDeals, resFeedback] = await Promise.all([
        fetch('/api/analytics').then(r => r.json()),
        fetch('/api/batches').then(r => r.json()),
        fetch('/api/deals').then(r => r.json()),
        fetch('/api/feedback').then(r => r.json()),
      ]);
      setAnalytics(resAnalytics);
      setBatches(resBatches.batches || []);
      setDeals(resDeals.deals || []);
      setFeedbackAgg(resFeedback.rootCauses || []);
      setFeedbackList(resFeedback.feedbacks || []);
    } catch (err) {
      console.error('Error loading canteen data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Fetch Recommendation when parameters change (Admin simulator)
  useEffect(() => {
    const fetchRec = async () => {
      try {
        const res = await fetch(`/api/recommendation?food_id=${simFoodId}&day_of_week=${simDay}`);
        const data = await res.json();
        setSimData(data);
      } catch (e) {
        console.error(e);
      }
    };
    fetchRec();
  }, [simFoodId, simDay]);

  // Fetch Recommendation for Staff Portal (by selected food + day)
  useEffect(() => {
    const fetchStaffRec = async () => {
      try {
        const res = await fetch(`/api/recommendation?food_id=${staffFoodId}&day_of_week=${selectedWastageDay}`);
        const data = await res.json();
        setStaffRecData(data);
      } catch (e) {
        console.error(e);
      }
    };
    fetchStaffRec();
  }, [staffFoodId, selectedWastageDay]);

  // Handle Login Submission
  const handleLogin = async (role: 'ADMIN' | 'STAFF' | 'STUDENT', password?: string) => {
    setLoginLoading(true);
    setLoginError('');
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || 'Login failed. Please check your credentials.');
      } else {
        setCurrentUser(data.user);
        setPasswordInput('');
      }
    } catch (err: any) {
      setLoginError(err.message || 'Login error');
    } finally {
      setLoginLoading(false);
    }
  };

  // Handle Staff Batch Submission
  const handleBatchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStaffSubmitting(true);
    setStaffNotice(null);

    try {
      const res = await fetch('/api/batches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          food_id: staffFoodId,
          meal_type: staffMealType,
          quantity_prepared: staffPrepared,
          quantity_sold: staffSold,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setStaffNotice({
          type: 'error',
          message: data.error || 'Invalid entry: Quantity sold cannot exceed quantity prepared.',
        });
      } else {
        setStaffNotice({
          type: 'success',
          message: data.triggeredAlert
            ? `⚠️ Record saved! ${data.triggeredAlert.message}`
            : '✅ Daily food record saved successfully with automated waste calculation.',
        });
        fetchData();
      }
    } catch (err: any) {
      setStaffNotice({ type: 'error', message: err.message });
    } finally {
      setStaffSubmitting(false);
    }
  };

  // Handle New Dish Submission
  const handleAddDish = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewDishSubmitting(true);
    setNewDishNotice(null);
    try {
      const res = await fetch('/api/foods', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          food_name: newDishName,
          category: newDishCategory,
          unit_cost: newDishCost,
          selling_price: newDishPrice,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNewDishNotice({ type: 'error', message: data.error });
      } else {
        setNewDishNotice({ type: 'success', message: data.message });
        setNewDishName('');
        setNewDishCost('');
        setNewDishPrice('');
        fetchData(); // refresh food list
        setTimeout(() => setShowAddDishForm(false), 2000);
      }
    } catch (err: any) {
      setNewDishNotice({ type: 'error', message: err.message });
    } finally {
      setNewDishSubmitting(false);
    }
  };

  // Handle Student Feedback Submission
  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const selectedDishName = analytics?.highWasteItems?.find((f: any) => f.food_id === parseInt(studentFoodId))?.food_name || 'Canteen Dish';
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          food_id: studentFoodId,
          food_name: selectedDishName,
          student_id: currentUser?.email?.split('@')[0] || 'PES1UG24CS001',
          rating: studentRating,
          sensory_tags: selectedTags,
          comment: studentComment,
        }),
      });
      if (res.ok) {
        setStudentSuccess(true);
        setStudentComment('');
        fetchData();
        setTimeout(() => setStudentSuccess(false), 4000);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => (prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]));
  };

  // Staff Waste calculations on-the-fly
  const staffWasted = Math.max(0, staffPrepared - staffSold);
  const staffWastePct = staffPrepared > 0 ? ((staffWasted / staffPrepared) * 100).toFixed(1) : '0.0';

  // Filter feedback for admin view
  const filteredFeedbacks = feedbackFilterFood === 'ALL'
    ? feedbackList
    : feedbackList.filter(fb => String(fb.food_id) === feedbackFilterFood);

  return (
    <div className="min-h-screen text-slate-100 pb-16">
      {/* Main Navigation Header */}
      <header className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 glass-panel p-4 rounded-2xl shadow-xl">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Utensils className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">EcoBite</h1>
              <p className="text-sm text-slate-400">College Canteen Food Waste Tracker</p>
            </div>
          </div>

          {/* User Profile (Role switcher removed - requires logout) */}
          {currentUser ? (
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center space-x-2 bg-slate-900/90 px-3 py-1.5 rounded-xl border border-slate-800">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-bold border border-emerald-500/30">
                  {currentUser.role === 'ADMIN' ? 'ADM' : currentUser.role === 'STAFF' ? 'STF' : 'STU'}
                </div>
                <div className="text-left">
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    {currentUser.name}
                    <span className="text-[10px] bg-emerald-950 text-emerald-300 px-1.5 py-0.2 rounded border border-emerald-800">
                      {currentUser.role}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400">{currentUser.email}</div>
                </div>
              </div>

              {/* Logout Button */}
              <button
                onClick={() => {
                  setCurrentUser(null);
                  setPasswordInput('');
                  setLoginError('');
                }}
                title="Logout"
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-400 hover:text-red-400 rounded-xl bg-slate-950/80 border border-slate-800 hover:bg-slate-900 hover:border-red-900/40 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3 py-1.5 text-xs text-slate-400 rounded-xl bg-slate-900/80 border border-slate-800">
              <Shield className="w-3.5 h-3.5 text-emerald-400" />
              <span>Authentication Required</span>
            </div>
          )}
        </div>
      </header>

      {/* Main Tab Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-4">
        {/* ============================================================== */}
        {/* IF NOT LOGGED IN: LOGIN SCREEN */}
        {/* ============================================================== */}
        {!currentUser && (
          <div className="max-w-md mx-auto my-12 glass-panel p-8 rounded-3xl border border-slate-800 shadow-2xl">
            <div className="text-center mb-6">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center mx-auto mb-3 shadow-lg shadow-emerald-500/20">
                <Utensils className="w-7 h-7 text-white" />
              </div>
              <h2 className="text-xl font-bold text-white">Sign In to EcoBite</h2>
              <p className="text-xs text-slate-400 mt-1">Select your canteen role to continue</p>
            </div>

            {loginError && (
              <div className="p-3 bg-red-950/60 border border-red-800 text-red-200 rounded-xl text-xs mb-4 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            {/* Role Selectors */}
            <div className="grid grid-cols-3 gap-2 mb-6">
              <button
                type="button"
                onClick={() => {
                  setSelectedRole('ADMIN');
                  setLoginError('');
                }}
                className={`p-3 rounded-2xl border text-center transition-all ${
                  selectedRole === 'ADMIN'
                    ? 'bg-blue-500/20 border-blue-500 text-white font-bold shadow-lg shadow-blue-500/10'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                }`}
              >
                <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center mx-auto mb-1.5">
                  <BarChart3 className="w-4 h-4" />
                </div>
                <div className="text-xs font-semibold">Admin</div>
                <div className="text-[10px] text-amber-400 flex items-center justify-center gap-0.5 mt-0.5 font-medium">
                  <Lock className="w-2.5 h-2.5" /> Pass Req
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedRole('STAFF');
                  setLoginError('');
                }}
                className={`p-3 rounded-2xl border text-center transition-all ${
                  selectedRole === 'STAFF'
                    ? 'bg-emerald-500/20 border-emerald-500 text-white font-bold shadow-lg shadow-emerald-500/10'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                }`}
              >
                <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-1.5">
                  <ChefHat className="w-4 h-4" />
                </div>
                <div className="text-xs font-semibold">Staff</div>
                <div className="text-[10px] text-amber-400 flex items-center justify-center gap-0.5 mt-0.5 font-medium">
                  <Lock className="w-2.5 h-2.5" /> Pass Req
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedRole('STUDENT');
                  setLoginError('');
                }}
                className={`p-3 rounded-2xl border text-center transition-all ${
                  selectedRole === 'STUDENT'
                    ? 'bg-amber-500/20 border-amber-500 text-white font-bold shadow-lg shadow-amber-500/10'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                }`}
              >
                <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto mb-1.5">
                  <Tag className="w-4 h-4" />
                </div>
                <div className="text-xs font-semibold">Student</div>
                <div className="text-[10px] text-emerald-400 flex items-center justify-center gap-0.5 mt-0.5 font-medium">
                  <CheckCircle2 className="w-2.5 h-2.5" /> Open
                </div>
              </button>
            </div>

            {/* Role Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleLogin(selectedRole, selectedRole === 'STUDENT' ? undefined : passwordInput);
              }}
              className="space-y-4"
            >
              {selectedRole !== 'STUDENT' ? (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-amber-400" />
                      <span>{selectedRole === 'ADMIN' ? 'Admin' : 'Staff'} Password</span>
                    </label>
                    <span className="text-[10px] text-slate-500 font-mono">Pass: pesu@123</span>
                  </div>
                  <div className="relative">
                    <input
                      type="password"
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="Enter password (pesu@123)"
                      className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                      autoFocus
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 mt-2 flex items-center gap-1">
                    <Shield className="w-3 h-3 text-emerald-400" />
                    <span>Admin and Staff logins are password-protected with </span>
                    <code className="text-emerald-400 bg-emerald-950/60 px-1 py-0.5 rounded border border-emerald-800 text-[10px]">pesu@123</code>
                  </p>
                </div>
              ) : (
                <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-xs text-emerald-300 flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div>
                    <div className="font-semibold text-emerald-200">Open Student Dining Access</div>
                    <div className="text-[11px] text-emerald-400/80 mt-0.5">Browse today's menu, claim 50% flash deals & submit feedback without a password.</div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loginLoading}
                className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white text-xs font-bold py-3 rounded-xl transition-all shadow-md shadow-emerald-500/20 flex items-center justify-center gap-2"
              >
                {loginLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Authenticating...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In as {selectedRole === 'ADMIN' ? 'Admin' : selectedRole === 'STAFF' ? 'Staff' : 'Student'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {/* ============================================================== */}
        {/* LOGGED IN USER CONTENT */}
        {/* ============================================================== */}
        {currentUser && (
          <>
            {loading ? (
              <div className="flex flex-col items-center justify-center min-h-[400px] space-y-3">
                <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin" />
                <p className="text-sm text-slate-400">Loading canteen statistics...</p>
              </div>
            ) : (
              <>
                {/* ============================================================== */}
                {/* ROLE 1: ADMIN DASHBOARD */}
                {/* ============================================================== */}
                {currentUser.role === 'ADMIN' && (
                  <div className="space-y-6">
                    {/* 6 Key Performance Metric Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
                      <div className="glass-card p-4 rounded-xl border border-slate-800">
                        <div className="flex items-center justify-between text-slate-400 mb-1">
                          <span className="text-xs font-medium">Meals Prepared</span>
                          <Utensils className="w-4 h-4 text-blue-400" />
                        </div>
                        <div className="text-2xl font-bold text-white">{analytics?.kpis?.totalPrepared?.toLocaleString() || '1,850'}</div>
                        <span className="text-[11px] text-blue-400">Total plates prepared</span>
                      </div>

                      <div className="glass-card p-4 rounded-xl border border-slate-800">
                        <div className="flex items-center justify-between text-slate-400 mb-1">
                          <span className="text-xs font-medium">Meals Sold</span>
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        </div>
                        <div className="text-2xl font-bold text-white">{analytics?.kpis?.totalSold?.toLocaleString() || '1,505'}</div>
                        <span className="text-[11px] text-emerald-400">Sold to diners</span>
                      </div>

                      <div className="glass-card p-4 rounded-xl border border-slate-800">
                        <div className="flex items-center justify-between text-slate-400 mb-1">
                          <span className="text-xs font-medium">Meals Wasted</span>
                          <TrendingDown className="w-4 h-4 text-red-400" />
                        </div>
                        <div className="text-2xl font-bold text-red-400">{analytics?.kpis?.totalWasted?.toLocaleString() || '345'}</div>
                        <span className="text-[11px] text-red-400 font-mono">Unconsumed meals</span>
                      </div>

                      <div className="glass-card p-4 rounded-xl border border-slate-800">
                        <div className="flex items-center justify-between text-slate-400 mb-1">
                          <span className="text-xs font-medium">Waste Rate</span>
                          <AlertTriangle className="w-4 h-4 text-amber-400" />
                        </div>
                        <div className="text-2xl font-bold text-amber-400">{analytics?.kpis?.wasteRate || '18.6'}%</div>
                        <span className="text-[11px] text-slate-400">Target: &lt; 10%</span>
                      </div>

                      <div className="glass-card p-4 rounded-xl border border-slate-800">
                        <div className="flex items-center justify-between text-slate-400 mb-1">
                          <span className="text-xs font-medium">Money Lost</span>
                          <DollarSign className="w-4 h-4 text-yellow-400" />
                        </div>
                        <div className="text-2xl font-bold text-yellow-400">₹{analytics?.kpis?.financialLossINR?.toLocaleString() || '12,075'}</div>
                        <span className="text-[11px] text-slate-400">Cost of discarded food</span>
                      </div>

                      <div className="glass-card p-4 rounded-xl border border-slate-800">
                        <div className="flex items-center justify-between text-slate-400 mb-1">
                          <span className="text-xs font-medium">Canteen Eco Score</span>
                          <Leaf className="w-4 h-4 text-teal-400" />
                        </div>
                        <div className="text-lg font-bold text-teal-300 truncate">{analytics?.kpis?.ecoRating || 'A'}</div>
                        <span className="text-[11px] text-teal-400">{analytics?.kpis?.carbonFootprintKg || '724'} kg CO₂ saved</span>
                      </div>
                    </div>

                    {/* Main Visual Intelligence: Charts */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      {/* Chart 1: Day of Week Pattern (The Friday Discovery) */}
                      <div className="lg:col-span-2 glass-panel p-5 rounded-2xl">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h2 className="text-base font-semibold text-white flex items-center gap-2">
                              <Calendar className="w-4 h-4 text-emerald-400" />
                              Food Wastage by Day of the Week
                            </h2>
                            <p className="text-xs text-slate-400">
                              Tracks demand patterns across weekdays to optimize preparation
                            </p>
                          </div>
                          <span className="text-xs bg-red-950 text-red-300 border border-red-800 px-2 py-0.5 rounded font-medium">
                            Peak Wastage: Friday (33.2%)
                          </span>
                        </div>

                        {/* Interactive CSS Bar Chart */}
                        <div className="grid grid-cols-5 gap-3 pt-4 pb-2 items-end min-h-[220px]">
                          {analytics?.dayOfWeekTrends?.map((d: any) => {
                            const isFriday = d.day === 'Friday';
                            const heightPct = Math.min(100, Math.max(15, d.waste_rate * 2.5));
                            return (
                              <div key={d.day} className="flex flex-col items-center gap-2 group">
                                <span className="text-xs font-mono font-semibold text-slate-300">
                                  {d.waste_rate}%
                                </span>
                                <div className="w-full bg-slate-800/80 rounded-t-lg h-40 flex items-end p-1 relative overflow-hidden">
                                  <div
                                    style={{ height: `${heightPct}%` }}
                                    className={`w-full rounded transition-all duration-500 ${
                                      isFriday
                                        ? 'bg-gradient-to-t from-red-600 to-rose-400 shadow-lg shadow-red-500/30'
                                        : 'bg-gradient-to-t from-emerald-600 to-teal-400 group-hover:from-emerald-500 group-hover:to-teal-300'
                                    }`}
                                  ></div>
                                </div>
                                <span className={`text-xs font-medium ${isFriday ? 'text-red-400 font-bold' : 'text-slate-400'}`}>
                                  {d.day}
                                </span>
                                <span className="text-[10px] text-slate-500 font-mono">₹{d.loss_inr || d.financial_loss_inr}</span>
                              </div>
                            );
                          })}
                        </div>
                        <div className="mt-3 p-3 bg-red-950/30 border border-red-900/50 rounded-xl text-xs text-red-300 flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>
                            <strong>Pattern Identified:</strong> Friday wastage reaches <strong>33.2%</strong> (vs <strong>~10%</strong> Mon–Thu).
                            Students leaving campus early for the weekend causes excess food to be wasted unless preparation is scaled down.
                          </span>
                        </div>
                      </div>

                      {/* Chart 2: Category Breakdown */}
                      <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between">
                        <div>
                          <h2 className="text-base font-semibold text-white mb-1 flex items-center gap-2">
                            <Layers className="w-4 h-4 text-teal-400" />
                            Food Waste by Category
                          </h2>
                          <p className="text-xs text-slate-400 mb-4">Comparison across meal types</p>

                          <div className="space-y-3">
                            {analytics?.categorySummary?.map((cat: any) => (
                              <div key={cat.category} className="space-y-1">
                                <div className="flex justify-between text-xs">
                                  <span className="text-slate-300 font-medium">{cat.category}</span>
                                  <span className="font-mono text-slate-400">
                                    {cat.waste_rate}% ({cat.total_wasted} plates)
                                  </span>
                                </div>
                                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                                  <div
                                    style={{ width: `${Math.min(100, cat.waste_rate * 2.8)}%` }}
                                    className={`h-full rounded-full ${
                                      cat.waste_rate > 20
                                        ? 'bg-red-500'
                                        : cat.waste_rate > 10
                                        ? 'bg-amber-500'
                                        : 'bg-emerald-500'
                                    }`}
                                  ></div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="mt-4 p-3 bg-slate-900/80 border border-slate-800 rounded-xl text-xs text-slate-400">
                          💡 <strong>Notice:</strong> Lunch drives 71% of total canteen economic loss. Breakfast items have the lowest waste (2.9%).
                        </div>
                      </div>
                    </div>

                    {/* Smart Preparation Recommendation */}
                    <div className="glass-panel p-6 rounded-2xl border border-emerald-500/20 shadow-2xl relative overflow-hidden">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                              <Sliders className="w-5 h-5" />
                            </span>
                            <h2 className="text-lg font-bold text-white">
                              Food Preparation Recommendation
                            </h2>
                          </div>
                          <p className="text-xs text-slate-400 mt-1">
                            Uses historical day-of-week sales averages to predict how much food to prepare
                          </p>
                        </div>

                        {/* Inputs */}
                        <div className="flex flex-wrap items-center gap-3">
                          <select
                            value={simFoodId}
                            onChange={e => setSimFoodId(parseInt(e.target.value))}
                            className="bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-lg px-3 py-2 outline-none focus:border-emerald-500"
                          >
                            {analytics?.highWasteItems?.map((f: any) => (
                              <option key={f.food_id} value={f.food_id}>
                                {f.food_name}
                              </option>
                            ))}
                          </select>

                          <select
                            value={simDay}
                            onChange={e => setSimDay(e.target.value)}
                            className="bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-lg px-3 py-2 outline-none focus:border-emerald-500"
                          >
                            <option value="Monday">Monday</option>
                            <option value="Tuesday">Tuesday</option>
                            <option value="Wednesday">Wednesday</option>
                            <option value="Thursday">Thursday</option>
                            <option value="Friday">Friday (High Waste Day)</option>
                          </select>
                        </div>
                      </div>

                      {/* Recommendation Results */}
                      {simData && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-slate-950/60 p-5 rounded-xl border border-slate-800/80">
                          <div className="space-y-1">
                            <span className="text-xs text-slate-400">Past Average Demand on {simDay}s</span>
                            <div className="text-2xl font-bold text-white">{simData.historical_avg_sold} plates</div>
                            <span className="text-[11px] text-slate-500">Average plates sold</span>
                          </div>

                          <div className="space-y-1">
                            <span className="text-xs text-emerald-400 font-semibold">Recommended Preparation Target</span>
                            <div className="text-2xl font-bold text-emerald-400">
                              {simData.recommended_qty} plates
                            </div>
                            <span className="text-[11px] text-emerald-300/80">Includes 5% buffer for demand spikes</span>
                          </div>

                          <div className="space-y-1">
                            <span className="text-xs text-amber-400 font-semibold">Estimated Money Saved</span>
                            <div className="text-2xl font-bold text-amber-400">
                              ₹{simData.potential_savings_inr?.toLocaleString() || '1,672'}
                            </div>
                            <span className="text-[11px] text-slate-400">
                              By cooking {simData.recommended_qty} instead of standard {simData.typical_canteen_prep} plates
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* ========================================================== */}
                    {/* NEW: ADMIN STUDENT FEEDBACK & REASON FOR WASTE (MONGODB) */}
                    {/* ========================================================== */}
                    <div className="glass-panel p-6 rounded-2xl border border-blue-500/20">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 border-b border-slate-800 pb-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="p-1.5 rounded-lg bg-blue-500/20 text-blue-400 border border-blue-500/30">
                              <MessageSquare className="w-5 h-5" />
                            </span>
                            <h2 className="text-lg font-bold text-white">
                              Student Feedback & Why Food Was Left on Plates
                            </h2>
                          </div>
                          <p className="text-xs text-slate-400 mt-1">
                            Direct student ratings and reasons stored in MongoDB (helps chefs fix recipes)
                          </p>
                        </div>

                        <div className="flex items-center gap-2 text-xs">
                          <span className="text-slate-400">Filter by Dish:</span>
                          <select
                            value={feedbackFilterFood}
                            onChange={e => setFeedbackFilterFood(e.target.value)}
                            className="bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-lg px-2.5 py-1.5 outline-none focus:border-blue-500"
                          >
                            <option value="ALL">All Dishes ({feedbackList.length})</option>
                            {analytics?.highWasteItems?.map((f: any) => (
                              <option key={f.food_id} value={String(f.food_id)}>
                                {f.food_name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Root Cause Cards from MongoDB Aggregation */}
                      <div className="mb-6">
                        <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-2">
                          Top Reasons Students Discarded Food:
                        </span>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          {feedbackAgg?.slice(0, 4).map((agg: any) => (
                            <div key={agg.reason} className="p-3 bg-slate-950/70 border border-slate-800 rounded-xl">
                              <div className="flex justify-between items-center mb-1">
                                <span className="text-xs font-bold text-slate-200">{agg.reason}</span>
                                <span className="text-xs bg-red-950 text-red-300 font-mono px-1.5 py-0.5 rounded">
                                  {agg.count} reports
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-400 truncate">
                                Dishes: {agg.dishes?.slice(0, 2).join(', ')}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Chef's Action Recommendations - Based on Student Feedback */}
                      {feedbackAgg && feedbackAgg.length > 0 && (
                        <div className="mb-6 p-4 bg-amber-950/20 border border-amber-500/20 rounded-xl">
                          <div className="flex items-center gap-2 mb-3">
                            <ChefHat className="w-4 h-4 text-amber-400" />
                            <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                              Chef&apos;s Action Recommendations (Based on Student Feedback)
                            </span>
                          </div>
                          <div className="space-y-2">
                            {feedbackAgg.map((agg: any) => {
                              const recipeMap: Record<string, string> = {
                                'TOO SPICY': '🌶️ Reduce chili/spice by 20–30%. Use milder green chillies.',
                                'OILY': '🛢️ Reduce oil usage by 15–20%. Switch to light cooking spray.',
                                'COLD': '❄️ Serve within 15 mins of prep. Use insulated containers.',
                                'PORTION TOO LARGE': '📏 Offer half-portion option at 60% price.',
                                'SALTY': '🧂 Reduce salt by 25%. Use low-sodium alternatives.',
                                'BLAND': '🥣 Add more seasoning/masala. Increase spice base.',
                                'SAMBAR WATERY': '🍲 Reduce water ratio in sambar. Cook longer for thickness.',
                                'TOO SWEET': '🍬 Reduce sugar in gravy. Balance with more savory base.',
                                'STALE': '🗓️ Prep smaller fresh batches every 2 hours.',
                                'UNDERCOOKED': '🔥 Increase cooking time by 5–8 mins. Check oil temperature.',
                              };
                              const action = recipeMap[agg.reason] || `🔧 Review recipe for "${agg.reason.toLowerCase()}" complaints`;
                              const priority = agg.count >= 3 ? 'HIGH' : agg.count >= 2 ? 'MEDIUM' : 'LOW';
                              const priorityColor =
                                priority === 'HIGH'
                                  ? 'text-red-400 bg-red-950/40 border-red-800'
                                  : priority === 'MEDIUM'
                                  ? 'text-amber-400 bg-amber-950/40 border-amber-800'
                                  : 'text-slate-400 bg-slate-900 border-slate-700';
                              return (
                                <div key={agg.reason} className="flex items-start gap-3 p-3 bg-slate-900/80 border border-slate-800 rounded-xl">
                                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${priorityColor} shrink-0 mt-0.5`}>
                                    {priority}
                                  </span>
                                  <div className="flex-1 min-w-0">
                                    <div className="text-xs font-semibold text-white">{action}</div>
                                    <div className="text-[11px] text-slate-400 mt-0.5">
                                      {agg.count} student{agg.count > 1 ? 's' : ''} complained • Affects: {agg.dishes?.slice(0, 2).join(', ')}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Live Feed of Reviews */}
                      <div className="space-y-3">
                        <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                          Student Comments & Ratings ({filteredFeedbacks.length} reviews):
                        </span>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-1">
                          {filteredFeedbacks.map((fb: any) => (
                            <div key={fb.id} className="p-3.5 bg-slate-900/90 border border-slate-800 rounded-xl space-y-2">
                              <div className="flex justify-between items-start">
                                <div>
                                  <div className="text-xs font-bold text-white">{fb.food_name}</div>
                                  <div className="text-[10px] text-slate-400">By {fb.student_id} • {fb.date}</div>
                                </div>
                                <div className="flex items-center text-amber-400 text-xs font-bold">
                                  <Star className="w-3.5 h-3.5 fill-amber-400 mr-1" />
                                  {fb.rating} / 5
                                </div>
                              </div>

                              {/* Tags */}
                              <div className="flex flex-wrap gap-1">
                                {fb.sensory_tags?.map((t: string) => (
                                  <span key={t} className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full border border-slate-700">
                                    {t.replace(/_/g, ' ')}
                                  </span>
                                ))}
                              </div>

                              {/* Written Comment */}
                              {fb.comment && (
                                <p className="text-xs text-slate-300 bg-slate-950/60 p-2 rounded-lg border border-slate-800/80 italic">
                                  "{fb.comment}"
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Table: Most Wasted Foods Ranking */}
                    <div className="glass-panel p-5 rounded-2xl">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                        <div>
                          <h2 className="text-base font-semibold text-white flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4 text-amber-400" />
                            Most Wasted Food Items
                          </h2>
                          <p className="text-xs text-slate-400">Dishes ranked by food wasted</p>
                        </div>
                        <span className="text-xs text-slate-400 font-mono">Ranked by Waste %</span>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider font-mono">
                              <th className="py-3 px-3">Food Item</th>
                              <th className="py-3 px-3">Category</th>
                              <th className="py-3 px-3 text-right">Prepared</th>
                              <th className="py-3 px-3 text-right">Sold</th>
                              <th className="py-3 px-3 text-right">Wasted</th>
                              <th className="py-3 px-3 text-right">Waste Rate</th>
                              <th className="py-3 px-3 text-right">Money Lost</th>
                              <th className="py-3 px-3 text-center">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/60 font-sans">
                            {analytics?.highWasteItems?.map((item: any) => (
                              <tr key={item.food_id} className="hover:bg-slate-800/30 transition-colors">
                                <td className="py-3 px-3 font-semibold text-white">
                                  {item.food_name}
                                </td>
                                <td className="py-3 px-3 text-slate-300">{item.category}</td>
                                <td className="py-3 px-3 text-right text-slate-300 font-mono">{item.prepared}</td>
                                <td className="py-3 px-3 text-right text-slate-300 font-mono">{item.sold}</td>
                                <td className="py-3 px-3 text-right font-bold text-red-400 font-mono">{item.wasted}</td>
                                <td className="py-3 px-3 text-right font-bold font-mono">
                                  <span
                                    className={`px-2 py-0.5 rounded text-[11px] ${
                                      item.waste_rate_pct > 25
                                        ? 'bg-red-950 text-red-300 border border-red-800'
                                        : item.waste_rate_pct > 15
                                        ? 'bg-amber-950 text-amber-300 border border-amber-800'
                                        : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                                    }`}
                                  >
                                    {item.waste_rate_pct}%
                                  </span>
                                </td>
                                <td className="py-3 px-3 text-right text-yellow-400 font-mono">₹{item.loss_inr}</td>
                                <td className="py-3 px-3 text-center">
                                  {item.waste_rate_pct > 20 ? (
                                    <span className="inline-flex items-center text-[10px] bg-red-900/40 text-red-300 px-2 py-0.5 rounded-full border border-red-700/50">
                                      High Waste
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center text-[10px] bg-emerald-900/40 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-700/50">
                                      Acceptable
                                    </span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* ============================================================== */}
                {/* ROLE 2: STAFF PORTAL */}
                {/* ============================================================== */}
                {currentUser.role === 'STAFF' && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Daily Food Entry Form */}
                    <div className="lg:col-span-2 glass-panel p-6 rounded-2xl">
                      <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
                        <div>
                          <h2 className="text-lg font-bold text-white flex items-center gap-2">
                            <ChefHat className="w-5 h-5 text-emerald-400" />
                            Daily Food Entry (Canteen Staff)
                          </h2>
                          <p className="text-xs text-slate-400">
                            Enter quantities prepared and sold. The system calculates food waste automatically.
                          </p>
                        </div>
                        <span className="text-xs bg-slate-800 text-slate-300 px-2.5 py-1 rounded-full font-mono">
                          Logged In: {currentUser.name}
                        </span>
                      </div>

                      {staffNotice && (
                        <div
                          className={`p-4 rounded-xl text-xs mb-4 flex items-center gap-2 ${
                            staffNotice.type === 'error'
                              ? 'bg-red-950/60 border border-red-800 text-red-200'
                              : 'bg-emerald-950/60 border border-emerald-800 text-emerald-200'
                          }`}
                        >
                          {staffNotice.type === 'error' ? (
                            <AlertTriangle className="w-4 h-4 shrink-0" />
                          ) : (
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                          )}
                          <span>{staffNotice.message}</span>
                        </div>
                      )}

                      <form onSubmit={handleBatchSubmit} className="space-y-5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                              Food Item
                            </label>
                            <select
                              value={staffFoodId}
                              onChange={e => setStaffFoodId(e.target.value)}
                              className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-xl px-3.5 py-2.5 outline-none focus:border-emerald-500"
                            >
                              {analytics?.highWasteItems?.map((f: any) => (
                                <option key={f.food_id} value={f.food_id}>
                                  {f.food_name} ({f.category})
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                              Meal Period
                            </label>
                            <select
                              value={staffMealType}
                              onChange={e => setStaffMealType(e.target.value)}
                              className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-xl px-3.5 py-2.5 outline-none focus:border-emerald-500"
                            >
                              <option value="BREAKFAST">BREAKFAST (Morning)</option>
                              <option value="LUNCH">LUNCH (Afternoon)</option>
                              <option value="SNACKS">SNACKS (Evening)</option>
                              <option value="DINNER">DINNER (Night)</option>
                            </select>
                          </div>
                        </div>

                        {/* Numeric Stepper Inputs */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-950/50 p-4 rounded-xl border border-slate-800">
                          <div>
                            <span className="block text-xs font-semibold text-slate-400 mb-2">Quantity Prepared (Plates)</span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setStaffPrepared(p => Math.max(0, p - 5))}
                                className="w-10 h-10 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center font-bold"
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <input
                                type="number"
                                value={staffPrepared}
                                onChange={e => setStaffPrepared(parseInt(e.target.value) || 0)}
                                className="w-full text-center bg-slate-900 border border-slate-700 text-white font-bold text-lg rounded-lg py-1.5"
                              />
                              <button
                                type="button"
                                onClick={() => setStaffPrepared(p => p + 5)}
                                className="w-10 h-10 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center font-bold"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          <div>
                            <span className="block text-xs font-semibold text-slate-400 mb-2">Quantity Sold (Plates)</span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setStaffSold(s => Math.max(0, s - 5))}
                                className="w-10 h-10 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center font-bold"
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <input
                                type="number"
                                value={staffSold}
                                onChange={e => setStaffSold(parseInt(e.target.value) || 0)}
                                className="w-full text-center bg-slate-900 border border-slate-700 text-white font-bold text-lg rounded-lg py-1.5"
                              />
                              <button
                                type="button"
                                onClick={() => setStaffSold(s => s + 5)}
                                className="w-10 h-10 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center font-bold"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Auto-Calculated Waste Feedback Display */}
                        <div className="flex flex-wrap items-center justify-between p-3.5 bg-slate-900/90 rounded-xl border border-slate-800 text-xs">
                          <div>
                            <span className="text-slate-400">Calculated Wastage:</span>
                            <div className="text-slate-200 font-medium">
                              Wasted: <span className="text-red-400 font-bold">{staffWasted} plates</span> (
                              <span className="text-amber-400 font-bold">{staffWastePct}%</span>)
                            </div>
                          </div>

                          {parseFloat(staffWastePct) >= 20.0 && (
                            <span className="text-[11px] bg-red-950 text-red-300 border border-red-800 px-2.5 py-1 rounded-full animate-pulse">
                              High wastage warning (&gt; 20%)
                            </span>
                          )}
                        </div>

                        <button
                          type="submit"
                          disabled={staffSubmitting}
                          className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-all shadow-lg shadow-emerald-500/20 text-xs flex items-center justify-center gap-2"
                        >
                          {staffSubmitting ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              Saving Daily Record...
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-4 h-4" />
                              Submit Daily Food Record
                            </>
                          )}
                        </button>
                      </form>

                      {/* ── Add New Dish Section ── */}
                      <div className="mt-5 pt-4 border-t border-slate-800">
                        <button
                          type="button"
                          onClick={() => { setShowAddDishForm(f => !f); setNewDishNotice(null); }}
                          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-dashed border-slate-600 hover:border-emerald-500 text-slate-400 hover:text-emerald-400 text-xs font-semibold transition-all"
                        >
                          <Plus className="w-4 h-4" />
                          {showAddDishForm ? 'Cancel — Close Form' : 'Add New Dish to Menu'}
                        </button>

                        {showAddDishForm && (
                          <form onSubmit={handleAddDish} className="mt-4 space-y-3 p-4 bg-slate-950/60 rounded-xl border border-slate-800">
                            <h3 className="text-xs font-bold text-white flex items-center gap-2">
                              <Utensils className="w-3.5 h-3.5 text-emerald-400" />
                              New Menu Item
                            </h3>

                            {newDishNotice && (
                              <div className={`p-2.5 rounded-lg text-xs flex items-center gap-2 ${
                                newDishNotice.type === 'error'
                                  ? 'bg-red-950/60 border border-red-800 text-red-200'
                                  : 'bg-emerald-950/60 border border-emerald-800 text-emerald-200'
                              }`}>
                                {newDishNotice.type === 'error'
                                  ? <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                                  : <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                                {newDishNotice.message}
                              </div>
                            )}

                            <div>
                              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Dish Name</label>
                              <input
                                type="text"
                                required
                                value={newDishName}
                                onChange={e => setNewDishName(e.target.value)}
                                placeholder="e.g. Paneer Pulao"
                                className="w-full bg-slate-900 border border-slate-700 text-white text-xs rounded-lg px-3 py-2 outline-none focus:border-emerald-500"
                              />
                            </div>

                            <div>
                              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Category</label>
                              <select
                                value={newDishCategory}
                                onChange={e => setNewDishCategory(e.target.value)}
                                className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-lg px-3 py-2 outline-none focus:border-emerald-500"
                              >
                                <option value="Breakfast">Breakfast</option>
                                <option value="Lunch">Lunch</option>
                                <option value="Snacks">Snacks</option>
                                <option value="Dinner">Dinner</option>
                                <option value="Beverages">Beverages</option>
                              </select>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Cost to Make (₹)</label>
                                <input
                                  type="number"
                                  required
                                  min="1"
                                  step="0.5"
                                  value={newDishCost}
                                  onChange={e => setNewDishCost(e.target.value)}
                                  placeholder="e.g. 40"
                                  className="w-full bg-slate-900 border border-slate-700 text-white text-xs rounded-lg px-3 py-2 outline-none focus:border-emerald-500"
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Selling Price (₹)</label>
                                <input
                                  type="number"
                                  required
                                  min="1"
                                  step="0.5"
                                  value={newDishPrice}
                                  onChange={e => setNewDishPrice(e.target.value)}
                                  placeholder="e.g. 80"
                                  className="w-full bg-slate-900 border border-slate-700 text-white text-xs rounded-lg px-3 py-2 outline-none focus:border-emerald-500"
                                />
                              </div>
                            </div>

                            {newDishCost && newDishPrice && parseFloat(newDishPrice) >= parseFloat(newDishCost) && (
                              <div className="text-[11px] text-emerald-400 bg-emerald-950/40 px-3 py-1.5 rounded-lg border border-emerald-900">
                                Profit margin: ₹{(parseFloat(newDishPrice) - parseFloat(newDishCost)).toFixed(2)} per plate
                                ({(((parseFloat(newDishPrice) - parseFloat(newDishCost)) / parseFloat(newDishPrice)) * 100).toFixed(0)}%)
                              </div>
                            )}

                            <button
                              type="submit"
                              disabled={newDishSubmitting}
                              className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white text-xs font-bold py-2.5 rounded-lg flex items-center justify-center gap-2 transition-all"
                            >
                              {newDishSubmitting ? (
                                <><RefreshCw className="w-3.5 h-3.5 animate-spin" /> Adding...</>
                              ) : (
                                <><Plus className="w-3.5 h-3.5" /> Add to Menu</>
                              )}
                            </button>
                          </form>
                        )}
                      </div>
                    </div>

                    {/* Flash Surplus Deals Panel */}
                    <div className="glass-panel p-6 rounded-2xl flex flex-col gap-5">

                      {/* ── Section A: Day Wastage Viewer ── */}
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Calendar className="w-5 h-5 text-blue-400" />
                          <h2 className="text-base font-bold text-white">Wastage by Day</h2>
                        </div>
                        <p className="text-xs text-slate-400 mb-3">Select a day to see its waste stats</p>

                        {/* Day + Food Selector row */}
                        <div className="flex gap-2 mb-3">
                          <select
                            value={selectedWastageDay}
                            onChange={e => setSelectedWastageDay(e.target.value)}
                            className="flex-1 bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-xl px-3 py-2 outline-none focus:border-blue-500"
                          >
                            {['Monday','Tuesday','Wednesday','Thursday','Friday'].map(d => (
                              <option key={d} value={d}>{d}</option>
                            ))}
                          </select>
                          <select
                            value={staffFoodId}
                            onChange={e => setStaffFoodId(e.target.value)}
                            className="flex-1 bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-xl px-3 py-2 outline-none focus:border-blue-500"
                          >
                            {analytics?.highWasteItems?.map((f: any) => (
                              <option key={f.food_id} value={f.food_id}>{f.food_name}</option>
                            ))}
                          </select>
                        </div>

                        {/* Wastage stats for selected day */}
                        {(() => {
                          const dayData = analytics?.dayOfWeekTrends?.find((d: any) => d.day === selectedWastageDay);
                          if (!dayData) return <p className="text-xs text-slate-500">No data for this day.</p>;
                          const isHigh = dayData.waste_rate >= 25;
                          const isMed  = dayData.waste_rate >= 15;
                          return (
                            <div className="grid grid-cols-2 gap-2 mb-3">
                              <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800">
                                <div className="text-[10px] text-slate-400">Prepared</div>
                                <div className="text-sm font-bold text-white">{dayData.prepared} plates</div>
                              </div>
                              <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800">
                                <div className="text-[10px] text-slate-400">Sold</div>
                                <div className="text-sm font-bold text-emerald-400">{dayData.sold} plates</div>
                              </div>
                              <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800">
                                <div className="text-[10px] text-slate-400">Wasted</div>
                                <div className="text-sm font-bold text-red-400">{dayData.wasted} plates</div>
                              </div>
                              <div className={`p-2.5 rounded-xl border ${isHigh ? 'bg-red-950/40 border-red-800' : isMed ? 'bg-amber-950/40 border-amber-800' : 'bg-emerald-950/40 border-emerald-800'}`}>
                                <div className="text-[10px] text-slate-400">Waste Rate</div>
                                <div className={`text-sm font-bold ${isHigh ? 'text-red-400' : isMed ? 'text-amber-400' : 'text-emerald-400'}`}>
                                  {dayData.waste_rate}%
                                </div>
                              </div>
                              <div className="col-span-2 p-2.5 bg-slate-900 rounded-xl border border-slate-800">
                                <div className="text-[10px] text-slate-400">Financial Loss</div>
                                <div className="text-sm font-bold text-yellow-400">₹{dayData.loss_inr?.toLocaleString()}</div>
                              </div>
                            </div>
                          );
                        })()}

                        {/* ── Prep Recommendation for selected food + day ── */}
                        {staffRecData && (
                          <div className="p-3 bg-emerald-950/30 border border-emerald-500/30 rounded-xl">
                            <div className="flex items-center gap-1.5 mb-2">
                              <ChefHat className="w-3.5 h-3.5 text-emerald-400" />
                              <span className="text-[11px] font-bold text-emerald-300 uppercase tracking-wide">
                                Prep Recommendation — {selectedWastageDay}
                              </span>
                            </div>
                            <div className="grid grid-cols-3 gap-2 text-center">
                              <div className="p-2 bg-slate-900/60 rounded-lg">
                                <div className="text-[10px] text-slate-400">Avg Sold</div>
                                <div className="text-sm font-bold text-white">{staffRecData.historical_avg_sold}</div>
                                <div className="text-[9px] text-slate-500">plates/day</div>
                              </div>
                              <div className="p-2 bg-emerald-500/20 rounded-lg border border-emerald-500/30">
                                <div className="text-[10px] text-emerald-400 font-semibold">Prepare</div>
                                <div className="text-sm font-bold text-emerald-300">{staffRecData.recommended_qty}</div>
                                <div className="text-[9px] text-slate-500">plates</div>
                              </div>
                              <div className="p-2 bg-slate-900/60 rounded-lg">
                                <div className="text-[10px] text-slate-400">Save</div>
                                <div className="text-sm font-bold text-amber-400">₹{staffRecData.potential_savings_inr}</div>
                                <div className="text-[9px] text-slate-500">if followed</div>
                              </div>
                            </div>
                            <div className="text-[10px] text-slate-500 text-center mt-2">
                              = Avg {selectedWastageDay} sales × 1.05 safety buffer
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="border-t border-slate-800" />

                      {/* ── Section B: Surplus Deals + Manual % Off ── */}
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Tag className="w-5 h-5 text-amber-400" />
                          <h2 className="text-base font-bold text-white">Remaining Surplus Meals</h2>
                        </div>
                        <p className="text-xs text-slate-400 mb-3">
                          Adjust plate count &amp; discount — students see this live
                        </p>

                        <div className="space-y-3">
                          {deals.map(deal => (
                            <div key={deal.deal_id} className="p-3 bg-slate-900 border border-amber-500/30 rounded-xl space-y-2">
                              <div className="flex justify-between items-start">
                                <span className="text-xs font-bold text-white">{deal.food_name}</span>
                                <div className="flex items-center gap-1.5">
                                  <span className="bg-amber-500 text-slate-950 font-bold text-[10px] px-2 py-0.5 rounded">
                                    {deal.discount_percent}% OFF
                                  </span>
                                  {/* Remove Deal Button */}
                                  <button
                                    type="button"
                                    title="Remove this deal"
                                    onClick={async () => {
                                      if (!confirm(`Remove "${deal.food_name}" from the kiosk?`)) return;
                                      const res = await fetch('/api/deals', {
                                        method: 'DELETE',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({ deal_id: deal.deal_id }),
                                      });
                                      if (res.ok) {
                                        setDeals(prev => prev.filter(d => d.deal_id !== deal.deal_id));
                                      }
                                    }}
                                    className="w-6 h-6 rounded bg-red-950/60 hover:bg-red-700/70 text-red-400 flex items-center justify-center transition-colors border border-red-800/40"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>

                              {/* Quantity adjuster */}
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] text-slate-400 w-16">Qty:</span>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    if (deal.surplus_qty <= 0) return;
                                    const res = await fetch('/api/deals', {
                                      method: 'PATCH',
                                      headers: { 'Content-Type': 'application/json' },
                                      body: JSON.stringify({ deal_id: deal.deal_id, delta: -1 }),
                                    });
                                    if (res.ok) {
                                      const data = await res.json();
                                      setDeals(prev => prev.map(d =>
                                        d.deal_id === deal.deal_id
                                          ? { ...d, surplus_qty: data.deal.surplus_qty }
                                          : d
                                      ));
                                    }
                                  }}
                                  disabled={deal.surplus_qty <= 0}
                                  className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-red-900/60 disabled:opacity-30 text-slate-200 flex items-center justify-center transition-colors"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="w-8 text-center font-bold text-white text-sm font-mono">{deal.surplus_qty}</span>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    const res = await fetch('/api/deals', {
                                      method: 'PATCH',
                                      headers: { 'Content-Type': 'application/json' },
                                      body: JSON.stringify({ deal_id: deal.deal_id, delta: +1 }),
                                    });
                                    if (res.ok) {
                                      const data = await res.json();
                                      setDeals(prev => prev.map(d =>
                                        d.deal_id === deal.deal_id
                                          ? { ...d, surplus_qty: data.deal.surplus_qty }
                                          : d
                                      ));
                                    }
                                  }}
                                  className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-emerald-900/60 text-slate-200 flex items-center justify-center transition-colors"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>

                              {/* Discount % adjuster */}
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] text-slate-400 w-16">% Off:</span>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    const newPct = Math.max(0, deal.discount_percent - 5);
                                    const res = await fetch('/api/deals', {
                                      method: 'PATCH',
                                      headers: { 'Content-Type': 'application/json' },
                                      body: JSON.stringify({ deal_id: deal.deal_id, discount_percent: newPct }),
                                    });
                                    if (res.ok) {
                                      const data = await res.json();
                                      setDeals(prev => prev.map(d =>
                                        d.deal_id === deal.deal_id
                                          ? { ...d, discount_percent: data.deal.discount_percent, flash_price: data.deal.flash_price }
                                          : d
                                      ));
                                    }
                                  }}
                                  className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-red-900/60 text-slate-200 flex items-center justify-center transition-colors"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="w-8 text-center font-bold text-amber-400 text-sm font-mono">{deal.discount_percent}%</span>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    const newPct = Math.min(90, deal.discount_percent + 5);
                                    const res = await fetch('/api/deals', {
                                      method: 'PATCH',
                                      headers: { 'Content-Type': 'application/json' },
                                      body: JSON.stringify({ deal_id: deal.deal_id, discount_percent: newPct }),
                                    });
                                    if (res.ok) {
                                      const data = await res.json();
                                      setDeals(prev => prev.map(d =>
                                        d.deal_id === deal.deal_id
                                          ? { ...d, discount_percent: data.deal.discount_percent, flash_price: data.deal.flash_price }
                                          : d
                                      ));
                                    }
                                  }}
                                  className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-emerald-900/60 text-slate-200 flex items-center justify-center transition-colors"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>

                              <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
                                <span className="text-slate-400 line-through">₹{deal.original_price}</span>
                                <span className="text-emerald-400 font-bold font-mono text-sm">₹{deal.flash_price}</span>
                                <span className="text-[10px] text-slate-500">Until: {deal.expires_at}</span>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* ── Add New Surplus Deal Form ── */}
                        <div className="mt-3">
                          <button
                            type="button"
                            onClick={() => { setShowAddDealForm(f => !f); setNewDealNotice(null); }}
                            className="w-full py-2 border border-dashed border-emerald-700/50 rounded-xl text-xs text-emerald-400 hover:bg-emerald-950/30 transition-colors flex items-center justify-center gap-1.5"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            {showAddDealForm ? 'Cancel' : '+ Add Surplus Item to Kiosk'}
                          </button>

                          {showAddDealForm && (
                            <div className="mt-3 p-4 bg-slate-900/80 border border-emerald-700/30 rounded-xl space-y-3">
                              <div className="text-xs font-bold text-emerald-300 mb-1">New Surplus Flash Deal</div>

                              {newDealNotice && (
                                <div className={`text-[11px] px-3 py-2 rounded-lg border ${newDealNotice.type === 'error' ? 'bg-red-950/40 border-red-800 text-red-300' : 'bg-emerald-950/40 border-emerald-800 text-emerald-300'}`}>
                                  {newDealNotice.message}
                                </div>
                              )}

                              {/* Food Item picker */}
                              <div>
                                <label className="text-[10px] text-slate-400 block mb-1">Food Item</label>
                                <select
                                  value={newDealFoodId}
                                  onChange={e => setNewDealFoodId(e.target.value)}
                                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white"
                                >
                                  <option value="1">Vegetable Dum Biryani</option>
                                  <option value="2">South Indian Full Meals</option>
                                  <option value="3">Paneer Butter Masala Combo</option>
                                  <option value="4">Masala Dosa with Sambar</option>
                                  <option value="5">Curd Rice with Pickle</option>
                                  <option value="6">Veg Fried Rice &amp; Manchurian</option>
                                </select>
                              </div>

                              {/* Qty + Discount + Expiry */}
                              <div className="grid grid-cols-3 gap-2">
                                <div>
                                  <label className="text-[10px] text-slate-400 block mb-1">Qty (plates)</label>
                                  <input
                                    type="number" min="1" max="200"
                                    value={newDealQty}
                                    onChange={e => setNewDealQty(e.target.value)}
                                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white"
                                  />
                                </div>
                                <div>
                                  <label className="text-[10px] text-slate-400 block mb-1">Discount %</label>
                                  <input
                                    type="number" min="5" max="90" step="5"
                                    value={newDealDiscount}
                                    onChange={e => setNewDealDiscount(e.target.value)}
                                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-amber-300"
                                  />
                                </div>
                                <div>
                                  <label className="text-[10px] text-slate-400 block mb-1">Expires At</label>
                                  <input
                                    type="text" placeholder="04:00 PM"
                                    value={newDealExpiresAt}
                                    onChange={e => setNewDealExpiresAt(e.target.value)}
                                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white"
                                  />
                                </div>
                              </div>

                              <button
                                type="button"
                                disabled={newDealSubmitting}
                                onClick={async () => {
                                  setNewDealSubmitting(true);
                                  setNewDealNotice(null);
                                  try {
                                    const res = await fetch('/api/deals', {
                                      method: 'POST',
                                      headers: { 'Content-Type': 'application/json' },
                                      body: JSON.stringify({
                                        food_id: newDealFoodId,
                                        surplus_qty: newDealQty,
                                        discount_percent: newDealDiscount,
                                      }),
                                    });
                                    const data = await res.json();
                                    if (!res.ok) {
                                      setNewDealNotice({ type: 'error', message: data.error });
                                    } else {
                                      setDeals(prev => [...prev, data.deal]);
                                      setNewDealNotice({ type: 'success', message: '✅ Deal published to student kiosk!' });
                                      setNewDealQty('10');
                                      setNewDealDiscount('30');
                                      setTimeout(() => setShowAddDealForm(false), 1500);
                                    }
                                  } catch (err: any) {
                                    setNewDealNotice({ type: 'error', message: err.message });
                                  } finally {
                                    setNewDealSubmitting(false);
                                  }
                                }}
                                className="w-full py-2 bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 text-white text-xs font-bold rounded-lg transition-colors"
                              >
                                {newDealSubmitting ? 'Publishing...' : 'Publish to Kiosk'}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400">
                        Remaining food after 3:45 PM is forwarded to hostel mess.
                      </div>
                    </div>
                  </div>
                )}

                {/* ============================================================== */}
                {/* ROLE 3: STUDENT PORTAL */}
                {/* ============================================================== */}
                {currentUser.role === 'STUDENT' && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Student Feedback Form */}
                    <div className="glass-panel p-6 rounded-2xl">
                      <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
                        <div>
                          <h2 className="text-base font-bold text-white flex items-center gap-2">
                            <Utensils className="w-5 h-5 text-emerald-400" />
                            Submit Food Feedback
                          </h2>
                          <p className="text-xs text-slate-400">
                            Tell canteen management why food was left on your plate so chefs can adjust preparation
                          </p>
                        </div>
                        <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono">
                          {currentUser.name}
                        </span>
                      </div>

                      {studentSuccess && (
                        <div className="p-3 bg-emerald-950/80 border border-emerald-800 rounded-xl text-xs text-emerald-200 mb-4 flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          <span>Thank you! Your feedback has been sent directly to the Admin Dashboard.</span>
                        </div>
                      )}

                      <form onSubmit={handleFeedbackSubmit} className="space-y-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-300 mb-1">Select Food Item</label>
                          <select
                            value={studentFoodId}
                            onChange={e => setStudentFoodId(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-xl px-3 py-2.5 outline-none focus:border-emerald-500"
                          >
                            {analytics?.highWasteItems?.map((f: any) => (
                              <option key={f.food_id} value={f.food_id}>
                                {f.food_name} ({f.category})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-300 mb-1">
                            Rating ({studentRating} / 5 Stars)
                          </label>
                          <div className="flex gap-2">
                            {[1, 2, 3, 4, 5].map(star => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setStudentRating(star)}
                                className={`flex-1 py-2 rounded-lg font-bold text-xs transition-all ${
                                  studentRating >= star
                                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                                    : 'bg-slate-900 text-slate-500 border border-slate-800'
                                }`}
                              >
                                ★ {star}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Sensory Tag Selector */}
                        <div>
                          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                            Why was food left unfinished?
                          </label>
                          <div className="flex flex-wrap gap-2">
                            {[
                              { id: 'too_spicy', label: '🌶️ Too Spicy' },
                              { id: 'portion_too_large', label: '📏 Portion Too Large' },
                              { id: 'cold', label: '❄️ Served Cold' },
                              { id: 'oily', label: '🛢️ Too Oily' },
                              { id: 'salty', label: '🧂 Oversalted' },
                              { id: 'bland', label: '🥣 Bland Taste' },
                            ].map(tag => (
                              <button
                                key={tag.id}
                                type="button"
                                onClick={() => toggleTag(tag.id)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                                  selectedTags.includes(tag.id)
                                    ? 'bg-emerald-500 text-white'
                                    : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
                                }`}
                              >
                                {tag.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-300 mb-1">Additional Comments</label>
                          <textarea
                            rows={3}
                            value={studentComment}
                            onChange={e => setStudentComment(e.target.value)}
                            placeholder="e.g. Could not finish the biryani because of excessive spice..."
                            className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-xl p-3 outline-none focus:border-emerald-500"
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-500/20"
                        >
                          <Send className="w-4 h-4" />
                          Send Feedback to Canteen Management
                        </button>
                      </form>
                    </div>

                    {/* Active Campus Flash Surplus Deals */}
                    <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Tag className="w-5 h-5 text-amber-400" />
                          <h2 className="text-base font-bold text-white">Discounted Surplus Meals</h2>
                        </div>
                        <p className="text-xs text-slate-400 mb-4">
                          Subsidized meals available before lunch service closes
                        </p>

                        {claimSuccess && (
                          <div className="p-3 bg-emerald-950/80 border border-emerald-800 rounded-xl text-xs text-emerald-200 mb-4 flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                            <span>{claimSuccess}</span>
                          </div>
                        )}

                        <div className="space-y-4">
                          {deals.map(deal => (
                            <div
                              key={deal.deal_id}
                              className="p-4 bg-gradient-to-r from-slate-900 to-slate-950 border border-emerald-500/30 rounded-2xl relative overflow-hidden"
                            >
                              <div className="flex justify-between items-start">
                                <div>
                                  <span className="text-sm font-bold text-white">{deal.food_name}</span>
                                  <p className="text-xs text-emerald-400 font-medium mt-0.5">
                                    {deal.surplus_qty} plates remaining
                                  </p>
                                </div>
                                <span className="bg-emerald-500 text-slate-950 font-extrabold text-xs px-2.5 py-1 rounded-lg">
                                  {deal.discount_percent}% OFF
                                </span>
                              </div>

                              <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-800">
                                <div>
                                  <span className="text-xs text-slate-500 line-through mr-2">₹{deal.original_price}</span>
                                  <span className="text-xl font-bold font-mono text-emerald-300">₹{deal.flash_price}</span>
                                </div>
                                <button
                                  disabled={deal.surplus_qty <= 0}
                                  onClick={async () => {
                                    if (deal.surplus_qty <= 0) return;
                                    const res = await fetch('/api/deals', {
                                      method: 'PATCH',
                                      headers: { 'Content-Type': 'application/json' },
                                      body: JSON.stringify({ deal_id: deal.deal_id, delta: -1 }),
                                    });
                                    if (res.ok) {
                                      setClaimSuccess(`Meal claimed! Show token #${deal.deal_id}87 at Canteen Counter 2.`);
                                      setTimeout(() => setClaimSuccess(null), 5000);
                                      fetchData();
                                    }
                                  }}
                                  className="bg-slate-800 hover:bg-emerald-500 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed text-slate-200 text-xs font-semibold px-4 py-2 rounded-xl transition-all"
                                >
                                  {deal.surplus_qty <= 0 ? 'Sold Out' : 'Claim Meal Token'}
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="mt-4 p-3 bg-slate-900/60 rounded-xl border border-slate-800 text-[11px] text-slate-400">
                        🌱 Claiming surplus food reduces landfill waste and recovers meal costs.
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}
