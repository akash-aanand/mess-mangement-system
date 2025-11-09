import { useState, useEffect, createContext, useContext } from 'react';
import '@/App.css';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';
import {
  Home, Calendar as CalendarIcon, MessageSquare, User, Settings, LogOut,
  Users, Menu as MenuIcon, MessageCircle, Bell, CreditCard, LayoutDashboard,
  Star, Search, Plus, Edit, Trash2, Utensils, Clock, CheckCircle, XCircle,
  ArrowUp, Wallet, Receipt, TrendingUp, QrCode
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// ============= CONTEXTS =============
const AppContext = createContext();

function App() {
  const [page, setPage] = useState('login');
  const [user, setUser] = useState(null);
  const [students, setStudents] = useState([]);
  const [menu, setMenu] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [notices, setNotices] = useState([]);
  const [dashboardStats, setDashboardStats] = useState(null);

  // Fetch initial data
  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    try {
      const [studentsRes, menuRes, feedbackRes, noticesRes, statsRes] = await Promise.all([
        axios.get(`${API}/students`),
        axios.get(`${API}/menu`),
        axios.get(`${API}/feedback`),
        axios.get(`${API}/notices`),
        axios.get(`${API}/stats/dashboard`)
      ]);
      setStudents(studentsRes.data);
      setMenu(menuRes.data);
      setFeedback(feedbackRes.data);
      setNotices(noticesRes.data);
      setDashboardStats(statsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const contextValue = {
    user,
    setUser,
    page,
    setPage,
    students,
    setStudents,
    menu,
    setMenu,
    feedback,
    setFeedback,
    notices,
    setNotices,
    dashboardStats,
    fetchData
  };

  return (
    <AppContext.Provider value={contextValue}>
      <div className="App min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-orange-50">
        {page === 'login' && <LoginScreen />}
        {user?.role === 'student' && <StudentPortal />}
        {user?.role === 'admin' && <AdminPortal />}
        {user?.role === 'staff' && <StaffPortal />}
      </div>
    </AppContext.Provider>
  );
}

export default App;

// ============= LOGIN SCREEN =============
function LoginScreen() {
  const { setUser, setPage } = useContext(AppContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post(`${API}/auth/login`, { email, password });
      if (response.data.success) {
        setUser(response.data.user);
        setPage(response.data.user.role === 'student' ? 'student-dashboard' : response.data.user.role === 'admin' ? 'admin-dashboard' : 'staff-checkin');
        toast.success(`Welcome, ${response.data.user.name}!`);
      } else {
        toast.error(response.data.message || 'Login failed');
      }
    } catch (error) {
      toast.error('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const demoCredentials = [
    { role: 'Admin', email: 'admin@mess.com', password: 'admin' },
    { role: 'Student', email: 'student@mess.com', password: 'student' },
    { role: 'Staff', email: 'staff@mess.com', password: 'staff' }
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-2xl border-0 bg-white/80 backdrop-blur-sm" data-testid="login-card">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-500 to-orange-500 rounded-2xl flex items-center justify-center mb-4">
            <Utensils className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-orange-600 bg-clip-text text-transparent">Mess Management</CardTitle>
          <CardDescription>Sign in to your account</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                data-testid="login-email-input"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                data-testid="login-password-input"
              />
            </div>
            <Button type="submit" className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800" disabled={loading} data-testid="login-submit-button">
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <div className="mt-6">
            <p className="text-sm text-gray-600 mb-3 font-medium">Demo Credentials:</p>
            <div className="space-y-2">
              {demoCredentials.map((cred, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-sm">{cred.role}</p>
                    <p className="text-xs text-gray-600">{cred.email}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEmail(cred.email);
                      setPassword(cred.password);
                    }}
                    data-testid={`demo-credential-${cred.role.toLowerCase()}`}
                  >
                    Use
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ============= STUDENT PORTAL =============
function StudentPortal() {
  const { page, setPage, user, setUser } = useContext(AppContext);
  const [currentStudent, setCurrentStudent] = useState(null);

  useEffect(() => {
    if (user?.studentId) {
      fetchStudentData();
    }
  }, [user]);

  const fetchStudentData = async () => {
    try {
      const response = await axios.get(`${API}/students/${user.studentId}`);
      setCurrentStudent(response.data);
    } catch (error) {
      console.error('Error fetching student data:', error);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setPage('login');
    toast.success('Logged out successfully');
  };

  const navItems = [
    { id: 'student-dashboard', label: 'Home', icon: Home },
    { id: 'student-menu', label: 'Menu', icon: CalendarIcon },
    { id: 'student-feedback', label: 'Feedback', icon: MessageSquare },
    { id: 'student-account', label: 'Account', icon: User }
  ];

  return (
    <div className="min-h-screen pb-20" data-testid="student-portal">
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
              <Utensils className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold">MessHub</h1>
          </div>
          <Button variant="ghost" size="icon" onClick={handleLogout} className="text-white hover:bg-white/20" data-testid="student-logout-button">
            <LogOut className="w-5 h-5" />
          </Button>
        </div>
      </div>

      <div className="container mx-auto p-4">
        {page === 'student-dashboard' && <StudentDashboard student={currentStudent} fetchStudentData={fetchStudentData} />}
        {page === 'student-menu' && <StudentWeeklyMenu />}
        {page === 'student-feedback' && <StudentFeedback student={currentStudent} />}
        {page === 'student-account' && <StudentAccount student={currentStudent} fetchStudentData={fetchStudentData} />}
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg">
        <div className="flex justify-around items-center py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = page === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setPage(item.id)}
                className={`flex flex-col items-center p-2 rounded-lg transition-colors ${
                  isActive ? 'text-blue-600' : 'text-gray-500 hover:text-blue-600'
                }`}
                data-testid={`student-nav-${item.label.toLowerCase()}`}
              >
                <Icon className="w-6 h-6" />
                <span className="text-xs mt-1">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function StudentDashboard({ student, fetchStudentData }) {
  const { menu, notices } = useContext(AppContext);
  const [selectedMeal, setSelectedMeal] = useState('breakfast');
  const [absenceToggles, setAbsenceToggles] = useState({
    breakfast: false,
    lunch: false,
    dinner: false
  });

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const todayMenu = menu.find(m => m.day === today) || {};

  const handleAbsenceToggle = async (meal) => {
    const newValue = !absenceToggles[meal];
    setAbsenceToggles(prev => ({ ...prev, [meal]: newValue }));

    if (newValue) {
      try {
        const today = new Date().toISOString().split('T')[0];
        await axios.post(`${API}/attendance/absence`, {
          studentId: student.id,
          date: today,
          meal: meal.charAt(0).toUpperCase() + meal.slice(1)
        });
        toast.success(`Marked absent for ${meal}`);
      } catch (error) {
        toast.error('Failed to mark absence');
        setAbsenceToggles(prev => ({ ...prev, [meal]: false }));
      }
    }
  };

  if (!student) return <div className="text-center py-8">Loading...</div>;

  return (
    <div className="space-y-6" data-testid="student-dashboard">
      <div>
        <h2 className="text-3xl font-bold text-gray-800">Good Morning, {student.name}!</h2>
        <p className="text-gray-600 mt-1">Here's your mess activity for today</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Wallet Balance</p>
                <p className="text-2xl font-bold mt-1">₹{student.walletBalance.toFixed(2)}</p>
              </div>
              <Wallet className="w-10 h-10 opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white border-0">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Plan Status</p>
                <p className="text-lg font-bold mt-1">{student.plan}</p>
              </div>
              <CheckCircle className="w-10 h-10 opacity-80" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Today's Menu */}
      <Card className="shadow-md" data-testid="todays-menu-card">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Utensils className="w-5 h-5 text-blue-600" />
            <span>Today's Menu</span>
          </CardTitle>
          <CardDescription>Here's what's cooking today</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={selectedMeal} onValueChange={setSelectedMeal}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="breakfast" data-testid="tab-breakfast">Breakfast</TabsTrigger>
              <TabsTrigger value="lunch" data-testid="tab-lunch">Lunch</TabsTrigger>
              <TabsTrigger value="dinner" data-testid="tab-dinner">Dinner</TabsTrigger>
            </TabsList>
            <TabsContent value="breakfast" className="mt-4">
              <p className="text-gray-700">{todayMenu.breakfast || 'Not available'}</p>
            </TabsContent>
            <TabsContent value="lunch" className="mt-4">
              <p className="text-gray-700">{todayMenu.lunch || 'Not available'}</p>
            </TabsContent>
            <TabsContent value="dinner" className="mt-4">
              <p className="text-gray-700">{todayMenu.dinner || 'Not available'}</p>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Mark Absence */}
      <Card className="shadow-md" data-testid="mark-absence-card">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <XCircle className="w-5 h-5 text-orange-600" />
            <span>Mark Absence</span>
          </CardTitle>
          <CardDescription>Toggle if you won't be attending a meal today</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {['breakfast', 'lunch', 'dinner'].map((meal) => (
            <div key={meal} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <Label htmlFor={`absence-${meal}`} className="capitalize font-medium">
                Today's {meal}
              </Label>
              <Switch
                id={`absence-${meal}`}
                checked={absenceToggles[meal]}
                onCheckedChange={() => handleAbsenceToggle(meal)}
                data-testid={`absence-toggle-${meal}`}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Announcements */}
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Bell className="w-5 h-5 text-blue-600" />
            <span>Announcements</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {notices.slice(0, 3).map((notice) => (
            <div key={notice.id} className="border-l-4 border-blue-500 pl-3 py-2">
              <div className="flex items-start justify-between">
                <h4 className="font-semibold text-gray-800">{notice.title}</h4>
                <Badge variant={notice.priority === 'Urgent' ? 'destructive' : 'default'}>
                  {notice.priority}
                </Badge>
              </div>
              <p className="text-sm text-gray-600 mt-1">{notice.content}</p>
              <p className="text-xs text-gray-500 mt-1">{notice.date}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function StudentWeeklyMenu() {
  const { menu } = useContext(AppContext);
  const [selectedDay, setSelectedDay] = useState('Monday');

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const selectedMenu = menu.find(m => m.day === selectedDay) || {};

  return (
    <div className="space-y-6" data-testid="student-weekly-menu">
      <div>
        <h2 className="text-3xl font-bold text-gray-800">Weekly Menu</h2>
        <p className="text-gray-600 mt-1">View the complete weekly meal schedule</p>
      </div>

      <Card className="shadow-md">
        <CardContent className="p-6">
          <Tabs value={selectedDay} onValueChange={setSelectedDay}>
            <TabsList className="grid w-full grid-cols-4 lg:grid-cols-7 gap-2">
              {days.map((day) => (
                <TabsTrigger key={day} value={day} className="text-xs" data-testid={`day-tab-${day.toLowerCase()}`}>
                  {day.substring(0, 3)}
                </TabsTrigger>
              ))}
            </TabsList>

            {days.map((day) => (
              <TabsContent key={day} value={day} className="mt-6 space-y-4">
                <div className="space-y-4">
                  <div className="p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg">
                    <h3 className="font-semibold text-orange-700 mb-2 flex items-center space-x-2">
                      <Clock className="w-4 h-4" />
                      <span>Breakfast</span>
                    </h3>
                    <p className="text-gray-700">{selectedMenu.breakfast}</p>
                  </div>

                  <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg">
                    <h3 className="font-semibold text-green-700 mb-2 flex items-center space-x-2">
                      <Clock className="w-4 h-4" />
                      <span>Lunch</span>
                    </h3>
                    <p className="text-gray-700">{selectedMenu.lunch}</p>
                  </div>

                  <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg">
                    <h3 className="font-semibold text-blue-700 mb-2 flex items-center space-x-2">
                      <Clock className="w-4 h-4" />
                      <span>Dinner</span>
                    </h3>
                    <p className="text-gray-700">{selectedMenu.dinner}</p>
                  </div>
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}

function StudentFeedback({ student }) {
  const { fetchData } = useContext(AppContext);
  const [selectedMeal, setSelectedMeal] = useState('Breakfast');
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      toast.error('Please select a rating');
      return;
    }

    setSubmitting(true);
    try {
      await axios.post(`${API}/feedback`, {
        studentId: student.id,
        studentName: student.name,
        meal: selectedMeal,
        rating,
        comment
      });
      toast.success('Feedback submitted successfully!');
      setRating(0);
      setComment('');
      fetchData();
    } catch (error) {
      toast.error('Failed to submit feedback');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6" data-testid="student-feedback">
      <div>
        <h2 className="text-3xl font-bold text-gray-800">Provide Feedback</h2>
        <p className="text-gray-600 mt-1">Help us improve our service</p>
      </div>

      <Card className="shadow-md">
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label>Select Meal</Label>
              <Select value={selectedMeal} onValueChange={setSelectedMeal}>
                <SelectTrigger data-testid="feedback-meal-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Breakfast">Breakfast</SelectItem>
                  <SelectItem value="Lunch">Lunch</SelectItem>
                  <SelectItem value="Dinner">Dinner</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Your Rating</Label>
              <div className="flex space-x-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="focus:outline-none transition-transform hover:scale-110"
                    data-testid={`rating-star-${star}`}
                  >
                    <Star
                      className={`w-8 h-8 ${
                        star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="comment">Your Comments</Label>
              <Textarea
                id="comment"
                placeholder="Tell us what you liked or how we can improve..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={5}
                data-testid="feedback-comment-textarea"
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700"
              disabled={submitting}
              data-testid="feedback-submit-button"
            >
              {submitting ? 'Submitting...' : 'Submit Feedback'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function StudentAccount({ student, fetchStudentData }) {
  const [topupAmount, setTopupAmount] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [processing, setProcessing] = useState(false);

  const handleTopup = async () => {
    const amount = parseFloat(topupAmount);
    if (!amount || amount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    setProcessing(true);
    try {
      await axios.post(`${API}/students/${student.id}/wallet`, {
        amount,
        description: 'Wallet Top-up'
      });
      toast.success('Payment Successful!');
      setTopupAmount('');
      fetchStudentData();
    } catch (error) {
      toast.error('Payment failed');
    } finally {
      setProcessing(false);
    }
  };

  if (!student) return <div className="text-center py-8">Loading...</div>;

  return (
    <div className="space-y-6" data-testid="student-account">
      <div>
        <h2 className="text-3xl font-bold text-gray-800">My Account</h2>
        <p className="text-gray-600 mt-1">Manage your profile and wallet</p>
      </div>

      {/* Profile Card */}
      <Card className="shadow-md">
        <CardContent className="p-6">
          <div className="flex items-center space-x-4">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-orange-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
              {student.name.charAt(0)}
            </div>
            <div>
              <h3 className="text-xl font-bold">{student.name}</h3>
              <p className="text-gray-600">Student ID: {student.rollNumber}</p>
              <p className="text-gray-600">Room No: {student.roomNo || 'N/A'}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Wallet Card */}
      <Card className="shadow-md bg-gradient-to-br from-blue-600 to-blue-700 text-white border-0">
        <CardHeader>
          <CardTitle>Wallet Balance</CardTitle>
          <CardDescription className="text-blue-100">Top-up your wallet to continue using mess services</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-4xl font-bold mb-4">₹{student.walletBalance.toFixed(2)}</p>
          <div className="flex space-x-2">
            <Input
              type="number"
              placeholder="₹ 500"
              value={topupAmount}
              onChange={(e) => setTopupAmount(e.target.value)}
              className="bg-white/20 border-white/30 text-white placeholder:text-white/70"
              data-testid="topup-amount-input"
            />
            <Button
              onClick={handleTopup}
              disabled={processing}
              className="bg-orange-500 hover:bg-orange-600"
              data-testid="topup-wallet-button"
            >
              {processing ? 'Processing...' : 'Top-up Wallet'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Subscription */}
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle>Subscription</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-600">Current Plan</span>
            <span className="font-semibold">{student.plan}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Expires On</span>
            <span className="font-semibold">July 31, 2024</span>
          </div>
        </CardContent>
      </Card>

      {/* Transaction History */}
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {student.transactions?.slice(0, 10).map((txn, idx) => (
              <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-800">{txn.description}</p>
                  <p className="text-xs text-gray-500">{txn.date}</p>
                </div>
                <p className={`font-bold ${
                  txn.amount > 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {txn.amount > 0 ? '+' : ''}₹{Math.abs(txn.amount).toFixed(2)}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* My Attendance Calendar */}
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle>My Attendance</CardTitle>
          <CardDescription>View your meal attendance history</CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center">
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={setSelectedDate}
            className="rounded-md border"
          />
        </CardContent>
      </Card>
    </div>
  );
}

// ============= ADMIN PORTAL =============
function AdminPortal() {
  const { page, setPage, user, setUser } = useContext(AppContext);

  const handleLogout = () => {
    setUser(null);
    setPage('login');
    toast.success('Logged out successfully');
  };

  const navItems = [
    { id: 'admin-dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'admin-members', label: 'Student Management', icon: Users },
    { id: 'admin-menu', label: 'Menu Management', icon: MenuIcon },
    { id: 'admin-feedback', label: 'Feedback', icon: MessageCircle },
    { id: 'admin-billing', label: 'Billing & Payments', icon: CreditCard },
    { id: 'admin-notices', label: 'Announcements', icon: Bell }
  ];

  return (
    <div className="flex min-h-screen" data-testid="admin-portal">
      {/* Sidebar */}
      <div className="w-64 bg-gradient-to-b from-blue-900 to-blue-800 text-white flex flex-col">
        <div className="p-6 border-b border-blue-700">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
              <Utensils className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold">MessAdmin</h1>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = page === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setPage(item.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive ? 'bg-white/20 text-white' : 'text-blue-200 hover:bg-white/10'
                }`}
                data-testid={`admin-nav-${item.label.toLowerCase().replace(/ /g, '-')}`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-sm">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-blue-700">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-sm font-bold">
              {user?.name.charAt(0)}
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">{user?.name}</p>
              <p className="text-xs text-blue-200">Administrator</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={handleLogout} className="w-full border-white/30 text-white hover:bg-white/10" data-testid="admin-logout-button">
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <div className="container mx-auto p-8">
          {page === 'admin-dashboard' && <AdminDashboard />}
          {page === 'admin-members' && <AdminMemberManagement />}
          {page === 'admin-menu' && <AdminMenuManagement />}
          {page === 'admin-feedback' && <AdminFeedbackReview />}
          {page === 'admin-billing' && <AdminBilling />}
          {page === 'admin-notices' && <AdminAnnouncements />}
        </div>
      </div>
    </div>
  );
}

function AdminDashboard() {
  const { dashboardStats, feedback } = useContext(AppContext);

  const attendanceTrend = [450, 520, 480, 489, 510, 465, 520];
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const maxAttendance = Math.max(...attendanceTrend);

  if (!dashboardStats) return <div>Loading...</div>;

  return (
    <div className="space-y-6" data-testid="admin-dashboard">
      <div>
        <h2 className="text-3xl font-bold text-gray-800">Admin Dashboard</h2>
        <p className="text-gray-600 mt-1">Welcome back! Here's an overview of the mess activity today.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="shadow-md border-l-4 border-blue-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Students</p>
                <p className="text-3xl font-bold mt-2">{dashboardStats.totalStudents}</p>
              </div>
              <Users className="w-12 h-12 text-blue-500 opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-md border-l-4 border-green-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Today's Attendance</p>
                <p className="text-3xl font-bold mt-2">{dashboardStats.todayAttendance}</p>
              </div>
              <CheckCircle className="w-12 h-12 text-green-500 opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-md border-l-4 border-orange-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending Payments</p>
                <p className="text-3xl font-bold mt-2">{dashboardStats.pendingDues}</p>
              </div>
              <CreditCard className="w-12 h-12 text-orange-500 opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-md border-l-4 border-yellow-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Avg Rating</p>
                <p className="text-3xl font-bold mt-2">{dashboardStats.averageRating}</p>
              </div>
              <Star className="w-12 h-12 text-yellow-500 opacity-80 fill-yellow-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts and Feedback */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Attendance Trend */}
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>Meal Attendance (Last 7 Days)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {days.map((day, idx) => (
                <div key={day} className="flex items-center space-x-3">
                  <span className="text-sm font-medium w-12">{day}</span>
                  <div className="flex-1 bg-gray-100 rounded-full h-8 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-blue-600 h-full flex items-center justify-end pr-3 text-white text-sm font-medium rounded-full transition-all"
                      style={{ width: `${(attendanceTrend[idx] / maxAttendance) * 100}%` }}
                    >
                      {attendanceTrend[idx]}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Feedback */}
        <Card className="shadow-md">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Feedback</CardTitle>
            <Button variant="link" className="text-blue-600">View All</Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {feedback.slice(0, 4).map((fb) => (
              <div key={fb.id} className="border-b pb-3 last:border-0">
                <div className="flex items-center justify-between mb-1">
                  <p className="font-semibold text-gray-800">{fb.studentName}</p>
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-4 h-4 ${
                        i < fb.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                      }`} />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-gray-600 truncate">{fb.comment}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function AdminMemberManagement() {
  const { students, setStudents, fetchData } = useContext(AppContext);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPlan, setFilterPlan] = useState('all');
  const [filterBatch, setFilterBatch] = useState('all');
  const [filterYear, setFilterYear] = useState('all');
  const [filterPayment, setFilterPayment] = useState('all');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    rollNumber: '',
    email: '',
    plan: 'Monthly',
    walletBalance: 0,
    roomNo: '',
    batch: '',
    year: '',
    paymentStatus: 'Paid'
  });

  const filteredStudents = students.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          s.rollNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPlan = filterPlan === 'all' || s.plan === filterPlan;
    const matchesBatch = filterBatch === 'all' || s.batch === filterBatch;
    const matchesYear = filterYear === 'all' || s.year === filterYear;
    const matchesPayment = filterPayment === 'all' || s.paymentStatus === filterPayment;
    return matchesSearch && matchesPlan && matchesBatch && matchesYear && matchesPayment;
  });

  const handleSaveStudent = async () => {
    try {
      if (editingStudent) {
        await axios.put(`${API}/students/${editingStudent.id}`, formData);
        toast.success('Student updated successfully');
      } else {
        await axios.post(`${API}/students`, formData);
        toast.success('Student added successfully');
      }
      setIsAddDialogOpen(false);
      setEditingStudent(null);
      setFormData({ name: '', rollNumber: '', email: '', plan: 'Monthly', walletBalance: 0, roomNo: '', batch: '', year: '', paymentStatus: 'Paid' });
      fetchData();
    } catch (error) {
      toast.error('Failed to save student');
    }
  };

  const handleEditStudent = (student) => {
    setEditingStudent(student);
    setFormData({
      name: student.name,
      rollNumber: student.rollNumber,
      email: student.email,
      plan: student.plan,
      walletBalance: student.walletBalance,
      roomNo: student.roomNo || '',
      batch: student.batch || '',
      year: student.year || '',
      paymentStatus: student.paymentStatus || 'Paid'
    });
    setIsAddDialogOpen(true);
  };

  const handleDownloadCSV = async () => {
    try {
      const response = await axios.get(`${API}/students/export/csv`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'students.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('CSV downloaded successfully');
    } catch (error) {
      toast.error('Failed to download CSV');
    }
  };

  const handleDeleteStudent = async (studentId) => {
    if (!window.confirm('Are you sure you want to delete this student?')) return;
    
    try {
      await axios.delete(`${API}/students/${studentId}`);
      toast.success('Student deleted successfully');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete student');
    }
  };

  return (
    <div className="space-y-6" data-testid="admin-member-management">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Student Management</h2>
          <p className="text-gray-600 mt-1">Manage student accounts and subscriptions</p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={handleDownloadCSV}
            variant="outline"
            className="border-green-600 text-green-600 hover:bg-green-50"
            data-testid="download-csv-button"
          >
            <Receipt className="w-4 h-4 mr-2" />
            Download CSV
          </Button>
          <Button
            onClick={() => {
              setEditingStudent(null);
              setFormData({ name: '', rollNumber: '', email: '', plan: 'Monthly', walletBalance: 0, roomNo: '', batch: '', year: '', paymentStatus: 'Paid' });
              setIsAddDialogOpen(true);
            }}
            className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
            data-testid="add-student-button"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add New Student
          </Button>
        </div>
      </div>

      <Card className="shadow-md">
        <CardHeader>
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Search by name or roll number..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                    data-testid="search-student-input"
                  />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Select value={filterPlan} onValueChange={setFilterPlan}>
                <SelectTrigger data-testid="filter-plan-select">
                  <SelectValue placeholder="All Plans" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Plans</SelectItem>
                  <SelectItem value="Monthly">Monthly</SelectItem>
                  <SelectItem value="Per-Meal">Per-Meal</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterBatch} onValueChange={setFilterBatch}>
                <SelectTrigger data-testid="filter-batch-select">
                  <SelectValue placeholder="All Batches" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Batches</SelectItem>
                  <SelectItem value="2024">2024</SelectItem>
                  <SelectItem value="2023">2023</SelectItem>
                  <SelectItem value="2022">2022</SelectItem>
                  <SelectItem value="2021">2021</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterYear} onValueChange={setFilterYear}>
                <SelectTrigger data-testid="filter-year-select">
                  <SelectValue placeholder="All Years" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Years</SelectItem>
                  <SelectItem value="1st Year">1st Year</SelectItem>
                  <SelectItem value="2nd Year">2nd Year</SelectItem>
                  <SelectItem value="3rd Year">3rd Year</SelectItem>
                  <SelectItem value="4th Year">4th Year</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterPayment} onValueChange={setFilterPayment}>
                <SelectTrigger data-testid="filter-payment-select">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="Paid">Paid</SelectItem>
                  <SelectItem value="Unpaid">Unpaid</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Roll No</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Batch</TableHead>
                  <TableHead>Year</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Wallet Balance</TableHead>
                  <TableHead>Payment Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStudents.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell className="font-medium">{student.name}</TableCell>
                    <TableCell>{student.rollNumber}</TableCell>
                    <TableCell className="text-sm text-gray-600">{student.email}</TableCell>
                    <TableCell>{student.batch || '-'}</TableCell>
                    <TableCell>{student.year || '-'}</TableCell>
                    <TableCell>
                      <Badge variant={student.plan === 'Monthly' ? 'default' : 'secondary'}>
                        {student.plan}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className={student.walletBalance < 0 ? 'text-red-600 font-semibold' : 'text-green-600 font-semibold'}>
                        ₹{student.walletBalance.toFixed(2)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={student.paymentStatus === 'Paid' ? 'default' : 'destructive'}>
                        {student.paymentStatus || 'Paid'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEditStudent(student)}
                          data-testid={`edit-student-${student.rollNumber}`}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDeleteStudent(student.id)}
                          className="text-red-600 hover:bg-red-50"
                          data-testid={`delete-student-${student.rollNumber}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Add/Edit Student Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent data-testid="student-dialog">
          <DialogHeader>
            <DialogTitle>{editingStudent ? 'Edit Student' : 'Add New Student'}</DialogTitle>
            <DialogDescription>
              {editingStudent ? 'Update student information' : 'Enter student details to create a new account'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  data-testid="student-name-input"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="rollNumber">Roll Number</Label>
                <Input
                  id="rollNumber"
                  value={formData.rollNumber}
                  onChange={(e) => setFormData({ ...formData, rollNumber: e.target.value })}
                  data-testid="student-roll-input"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                data-testid="student-email-input"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="batch">Batch</Label>
                <Select value={formData.batch} onValueChange={(val) => setFormData({ ...formData, batch: val })}>
                  <SelectTrigger data-testid="student-batch-select">
                    <SelectValue placeholder="Select Batch" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2024">2024</SelectItem>
                    <SelectItem value="2023">2023</SelectItem>
                    <SelectItem value="2022">2022</SelectItem>
                    <SelectItem value="2021">2021</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="year">Year</Label>
                <Select value={formData.year} onValueChange={(val) => setFormData({ ...formData, year: val })}>
                  <SelectTrigger data-testid="student-year-select">
                    <SelectValue placeholder="Select Year" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1st Year">1st Year</SelectItem>
                    <SelectItem value="2nd Year">2nd Year</SelectItem>
                    <SelectItem value="3rd Year">3rd Year</SelectItem>
                    <SelectItem value="4th Year">4th Year</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="roomNo">Room No</Label>
                <Input
                  id="roomNo"
                  value={formData.roomNo}
                  onChange={(e) => setFormData({ ...formData, roomNo: e.target.value })}
                  data-testid="student-room-input"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="plan">Plan</Label>
                <Select value={formData.plan} onValueChange={(val) => setFormData({ ...formData, plan: val })}>
                  <SelectTrigger data-testid="student-plan-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Monthly">Monthly</SelectItem>
                    <SelectItem value="Per-Meal">Per-Meal</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="walletBalance">Initial Wallet Balance</Label>
                <Input
                  id="walletBalance"
                  type="number"
                  value={formData.walletBalance}
                  onChange={(e) => setFormData({ ...formData, walletBalance: parseFloat(e.target.value) || 0 })}
                  data-testid="student-wallet-input"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="paymentStatus">Payment Status</Label>
                <Select value={formData.paymentStatus} onValueChange={(val) => setFormData({ ...formData, paymentStatus: val })}>
                  <SelectTrigger data-testid="student-payment-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Paid">Paid</SelectItem>
                    <SelectItem value="Unpaid">Unpaid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveStudent} data-testid="save-student-button">
              {editingStudent ? 'Update' : 'Add'} Student
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function AdminMenuManagement() {
  const { menu, fetchData } = useContext(AppContext);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingMenu, setEditingMenu] = useState({ day: '', meal: '', content: '' });

  const handleEditMenu = (day, meal, currentContent) => {
    setEditingMenu({ day, meal, content: currentContent });
    setIsEditDialogOpen(true);
  };

  const handleSaveMenu = async () => {
    try {
      await axios.put(`${API}/menu/${editingMenu.day}/${editingMenu.meal}`, {
        content: editingMenu.content
      });
      toast.success('Menu updated successfully');
      setIsEditDialogOpen(false);
      fetchData();
    } catch (error) {
      toast.error('Failed to update menu');
    }
  };

  return (
    <div className="space-y-6" data-testid="admin-menu-management">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Menu Management</h2>
          <p className="text-gray-600 mt-1">Update the weekly meal schedule</p>
        </div>
        <Button className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700">
          <ArrowUp className="w-4 h-4 mr-2" />
          Publish Weekly Menu
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {menu.map((dayMenu) => (
          <Card key={dayMenu.day} className="shadow-md">
            <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg">
              <CardTitle>{dayMenu.day}</CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="font-semibold text-orange-700">Breakfast</Label>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleEditMenu(dayMenu.day, 'breakfast', dayMenu.breakfast)}
                    data-testid={`edit-menu-${dayMenu.day.toLowerCase()}-breakfast`}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                </div>
                <p className="text-sm text-gray-700">{dayMenu.breakfast}</p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="font-semibold text-green-700">Lunch</Label>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleEditMenu(dayMenu.day, 'lunch', dayMenu.lunch)}
                    data-testid={`edit-menu-${dayMenu.day.toLowerCase()}-lunch`}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                </div>
                <p className="text-sm text-gray-700">{dayMenu.lunch}</p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="font-semibold text-blue-700">Dinner</Label>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleEditMenu(dayMenu.day, 'dinner', dayMenu.dinner)}
                    data-testid={`edit-menu-${dayMenu.day.toLowerCase()}-dinner`}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                </div>
                <p className="text-sm text-gray-700">{dayMenu.dinner}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Edit Menu Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent data-testid="edit-menu-dialog">
          <DialogHeader>
            <DialogTitle>Edit {editingMenu.meal}</DialogTitle>
            <DialogDescription>
              Update the menu for {editingMenu.day} {editingMenu.meal}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Textarea
              value={editingMenu.content}
              onChange={(e) => setEditingMenu({ ...editingMenu, content: e.target.value })}
              rows={5}
              data-testid="edit-menu-textarea"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveMenu} data-testid="save-menu-button">Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function AdminFeedbackReview() {
  const { feedback } = useContext(AppContext);
  const [filterRating, setFilterRating] = useState('all');
  const [filterMeal, setFilterMeal] = useState('all');

  const filteredFeedback = feedback.filter(fb => {
    const matchesRating = filterRating === 'all' || fb.rating === parseInt(filterRating);
    const matchesMeal = filterMeal === 'all' || fb.meal === filterMeal;
    return matchesRating && matchesMeal;
  });

  return (
    <div className="space-y-6" data-testid="admin-feedback-review">
      <div>
        <h2 className="text-3xl font-bold text-gray-800">Feedback Review</h2>
        <p className="text-gray-600 mt-1">Review and respond to student feedback</p>
      </div>

      <Card className="shadow-md">
        <CardHeader>
          <div className="flex flex-col sm:flex-row gap-4">
            <Select value={filterRating} onValueChange={setFilterRating}>
              <SelectTrigger className="w-full sm:w-48" data-testid="filter-rating-select">
                <SelectValue placeholder="Filter by Rating" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Ratings</SelectItem>
                <SelectItem value="5">5 Stars</SelectItem>
                <SelectItem value="4">4 Stars</SelectItem>
                <SelectItem value="3">3 Stars</SelectItem>
                <SelectItem value="2">2 Stars</SelectItem>
                <SelectItem value="1">1 Star</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterMeal} onValueChange={setFilterMeal}>
              <SelectTrigger className="w-full sm:w-48" data-testid="filter-meal-select">
                <SelectValue placeholder="Filter by Meal" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Meals</SelectItem>
                <SelectItem value="Breakfast">Breakfast</SelectItem>
                <SelectItem value="Lunch">Lunch</SelectItem>
                <SelectItem value="Dinner">Dinner</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {filteredFeedback.map((fb) => (
            <Card key={fb.id} className="border">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-semibold text-gray-800">{fb.studentName}</p>
                    <p className="text-sm text-gray-500">{fb.meal} - {fb.date}</p>
                  </div>
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-4 h-4 ${
                        i < fb.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                      }`} />
                    ))}
                  </div>
                </div>
                <p className="text-gray-700">{fb.comment}</p>
              </CardContent>
            </Card>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function AdminBilling() {
  const { students } = useContext(AppContext);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [paymentAmount, setPaymentAmount] = useState('');

  const studentsWithDues = students.filter(s => s.walletBalance < 0);

  const handleAddPayment = async () => {
    if (!selectedStudent || !paymentAmount) {
      toast.error('Please select student and enter amount');
      return;
    }

    try {
      await axios.post(`${API}/students/${selectedStudent}/wallet`, {
        amount: parseFloat(paymentAmount),
        description: 'Payment Added by Admin'
      });
      toast.success('Payment added successfully');
      setSelectedStudent('');
      setPaymentAmount('');
    } catch (error) {
      toast.error('Failed to add payment');
    }
  };

  return (
    <div className="space-y-6" data-testid="admin-billing">
      <div>
        <h2 className="text-3xl font-bold text-gray-800">Billing & Payments</h2>
        <p className="text-gray-600 mt-1">Manage student payments and dues</p>
      </div>

      {/* Add Transaction Form */}
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle>Add Transaction</CardTitle>
          <CardDescription>Manually add payment or deduction to a student's wallet</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Select value={selectedStudent} onValueChange={setSelectedStudent}>
              <SelectTrigger data-testid="billing-student-select">
                <SelectValue placeholder="Select Student" />
              </SelectTrigger>
              <SelectContent>
                {students.map(s => (
                  <SelectItem key={s.id} value={s.id}>{s.name} ({s.rollNumber})</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              type="number"
              placeholder="Amount (₹)"
              value={paymentAmount}
              onChange={(e) => setPaymentAmount(e.target.value)}
              data-testid="billing-amount-input"
            />
            <Button onClick={handleAddPayment} className="bg-gradient-to-r from-green-600 to-green-700" data-testid="add-payment-button">
              Add Payment
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Students with Pending Dues */}
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle className="text-red-600">Students with Pending Dues</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Roll No</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Outstanding Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {studentsWithDues.map((student) => (
                <TableRow key={student.id}>
                  <TableCell className="font-medium">{student.name}</TableCell>
                  <TableCell>{student.rollNumber}</TableCell>
                  <TableCell>
                    <Badge>{student.plan}</Badge>
                  </TableCell>
                  <TableCell>
                    <span className="text-red-600 font-bold">
                      ₹{Math.abs(student.walletBalance).toFixed(2)}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function AdminAnnouncements() {
  const { notices, fetchData } = useContext(AppContext);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingNotice, setEditingNotice] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    priority: 'Info'
  });

  const handleSaveNotice = async () => {
    try {
      if (editingNotice) {
        await axios.put(`${API}/notices/${editingNotice.id}`, formData);
        toast.success('Notice updated successfully');
      } else {
        await axios.post(`${API}/notices`, formData);
        toast.success('Notice created successfully');
      }
      setIsAddDialogOpen(false);
      setEditingNotice(null);
      setFormData({ title: '', content: '', priority: 'Info' });
      fetchData();
    } catch (error) {
      toast.error('Failed to save notice');
    }
  };

  const handleEditNotice = (notice) => {
    setEditingNotice(notice);
    setFormData({
      title: notice.title,
      content: notice.content,
      priority: notice.priority
    });
    setIsAddDialogOpen(true);
  };

  const handleDeleteNotice = async (noticeId) => {
    if (!window.confirm('Are you sure you want to delete this notice?')) return;
    
    try {
      await axios.delete(`${API}/notices/${noticeId}`);
      toast.success('Notice deleted successfully');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete notice');
    }
  };

  return (
    <div className="space-y-6" data-testid="admin-announcements">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Announcements</h2>
          <p className="text-gray-600 mt-1">Create and manage mess announcements</p>
        </div>
        <Button
          onClick={() => {
            setEditingNotice(null);
            setFormData({ title: '', content: '', priority: 'Info' });
            setIsAddDialogOpen(true);
          }}
          className="bg-gradient-to-r from-blue-600 to-blue-700"
          data-testid="create-notice-button"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create New Announcement
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {notices.map((notice) => (
          <Card key={notice.id} className="shadow-md">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-xl font-bold text-gray-800">{notice.title}</h3>
                    <Badge variant={notice.priority === 'Urgent' ? 'destructive' : 'default'}>
                      {notice.priority}
                    </Badge>
                  </div>
                  <p className="text-gray-700 mb-2">{notice.content}</p>
                  <p className="text-sm text-gray-500">{notice.date}</p>
                </div>
                <div className="flex space-x-2">
                  <Button size="sm" variant="outline" onClick={() => handleEditNotice(notice)} data-testid={`edit-notice-${notice.id}`}>
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDeleteNotice(notice.id)}
                    className="text-red-600 hover:bg-red-50"
                    data-testid={`delete-notice-${notice.id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Add/Edit Notice Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent data-testid="notice-dialog">
          <DialogHeader>
            <DialogTitle>{editingNotice ? 'Edit Announcement' : 'Create New Announcement'}</DialogTitle>
            <DialogDescription>
              {editingNotice ? 'Update announcement details' : 'Create a new announcement for students'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                data-testid="notice-title-input"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="content">Content</Label>
              <Textarea
                id="content"
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                rows={5}
                data-testid="notice-content-textarea"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="priority">Priority</Label>
              <Select value={formData.priority} onValueChange={(val) => setFormData({ ...formData, priority: val })}>
                <SelectTrigger data-testid="notice-priority-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Info">Info</SelectItem>
                  <SelectItem value="Urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveNotice} data-testid="save-notice-button">
              {editingNotice ? 'Update' : 'Create'} Announcement
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ============= STAFF PORTAL =============
function StaffPortal() {
  const { setUser, setPage, students } = useContext(AppContext);
  const [currentMeal, setCurrentMeal] = useState('Breakfast');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResult, setSearchResult] = useState(null);
  const [checkInStatus, setCheckInStatus] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleSearch = () => {
    if (!searchQuery.trim()) {
      toast.error('Please enter student ID or roll number');
      return;
    }

    const found = students.find(
      s => s.id === searchQuery || s.rollNumber.toLowerCase() === searchQuery.toLowerCase()
    );

    if (found) {
      setSearchResult(found);
    } else {
      setSearchResult('not-found');
      toast.error('Student not found');
    }
  };

  const handleCheckIn = async () => {
    if (!searchResult || searchResult === 'not-found') return;

    try {
      const response = await axios.post(`${API}/attendance/mark`, {
        studentId: searchResult.id,
        meal: currentMeal
      });

      if (response.data.success) {
        setCheckInStatus('success');
        toast.success('Check-in successful!');
      } else {
        setCheckInStatus('failed');
        toast.error(response.data.message || 'Check-in failed');
      }

      setTimeout(() => {
        setCheckInStatus(null);
        setSearchResult(null);
        setSearchQuery('');
      }, 2000);
    } catch (error) {
      setCheckInStatus('failed');
      toast.error('Check-in failed');
      setTimeout(() => {
        setCheckInStatus(null);
      }, 2000);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setPage('login');
    toast.success('Logged out successfully');
  };

  // Full-screen status messages
  if (checkInStatus) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${
        checkInStatus === 'success' ? 'bg-green-500' : 'bg-red-500'
      }`}>
        <div className="text-center">
          {checkInStatus === 'success' ? (
            <CheckCircle className="w-32 h-32 text-white mx-auto mb-6" />
          ) : (
            <XCircle className="w-32 h-32 text-white mx-auto mb-6" />
          )}
          <h1 className="text-6xl font-bold text-white">
            {checkInStatus === 'success' ? 'SUCCESS' : 'FAILED'}
          </h1>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100" data-testid="staff-portal">
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
              <Utensils className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-bold">Mess Portal - Staff Check-in</h1>
          </div>
          <Button variant="ghost" onClick={handleLogout} className="text-white hover:bg-white/20" data-testid="staff-logout-button">
            <LogOut className="w-5 h-5 mr-2" />
            Logout
          </Button>
        </div>
      </div>

      <div className="container mx-auto p-8 max-w-4xl">
        <Card className="shadow-2xl border-0">
          <CardContent className="p-8">
            {/* Date and Time */}
            <div className="text-center mb-8">
              <p className="text-3xl font-bold text-gray-800">
                {currentTime.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
              <p className="text-5xl font-bold text-blue-600 mt-2">
                {currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </p>
            </div>

            {/* Meal Selection */}
            <div className="mb-8">
              <Label className="text-xl font-semibold mb-3 block">Select Current Meal</Label>
              <Select value={currentMeal} onValueChange={setCurrentMeal}>
                <SelectTrigger className="w-full text-2xl py-8" data-testid="staff-meal-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Breakfast" className="text-xl py-4">Breakfast</SelectItem>
                  <SelectItem value="Lunch" className="text-xl py-4">Lunch</SelectItem>
                  <SelectItem value="Dinner" className="text-xl py-4">Dinner</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Search Input */}
            <div className="mb-8">
              <Label className="text-xl font-semibold mb-3 block">Enter Student ID / Roll No</Label>
              <div className="flex space-x-4">
                <Input
                  placeholder="Type student ID or roll number..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="text-2xl py-8 flex-1"
                  data-testid="staff-search-input"
                />
                <Button
                  variant="outline"
                  className="px-8 py-8 text-xl"
                  data-testid="staff-scan-qr-button"
                >
                  <QrCode className="w-6 h-6 mr-2" />
                  Scan QR
                </Button>
                <Button
                  onClick={handleSearch}
                  className="px-8 py-8 text-xl bg-blue-600 hover:bg-blue-700"
                  data-testid="staff-search-button"
                >
                  <Search className="w-6 h-6 mr-2" />
                  Search
                </Button>
              </div>
            </div>

            {/* Student Profile Area */}
            <div className="min-h-[300px] flex items-center justify-center">
              {!searchResult && (
                <div className="text-center text-gray-400">
                  <QrCode className="w-24 h-24 mx-auto mb-4" />
                  <p className="text-2xl">Scan or search to check-in student</p>
                </div>
              )}

              {searchResult === 'not-found' && (
                <div className="text-center">
                  <XCircle className="w-24 h-24 text-red-500 mx-auto mb-4" />
                  <p className="text-3xl font-bold text-red-600">Student Not Found</p>
                </div>
              )}

              {searchResult && searchResult !== 'not-found' && (
                <div className="w-full text-center">
                  {searchResult.walletBalance < 0 ? (
                    <div>
                      <XCircle className="w-24 h-24 text-red-500 mx-auto mb-4" />
                      <p className="text-4xl font-bold text-red-600 mb-2">DUES PENDING</p>
                      <p className="text-2xl text-gray-700">{searchResult.name}</p>
                      <p className="text-xl text-gray-600">{searchResult.rollNumber}</p>
                      <p className="text-xl text-red-600 font-bold mt-2">Outstanding: ₹{Math.abs(searchResult.walletBalance).toFixed(2)}</p>
                    </div>
                  ) : (
                    <div>
                      <div className="w-32 h-32 bg-gradient-to-br from-blue-500 to-orange-500 rounded-full mx-auto mb-4 flex items-center justify-center text-white text-5xl font-bold">
                        {searchResult.name.charAt(0)}
                      </div>
                      <p className="text-3xl font-bold text-gray-800">{searchResult.name}</p>
                      <p className="text-xl text-gray-600 mb-1">Roll No: {searchResult.rollNumber}</p>
                      <Badge className="text-lg px-4 py-1">{searchResult.plan}</Badge>
                      <p className="text-lg text-gray-600 mt-2">Wallet: ₹{searchResult.walletBalance.toFixed(2)}</p>
                      <Button
                        onClick={handleCheckIn}
                        className="mt-6 px-16 py-8 text-3xl font-bold bg-green-600 hover:bg-green-700"
                        data-testid="staff-checkin-button"
                      >
                        CHECK-IN
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
