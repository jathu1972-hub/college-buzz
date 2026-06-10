import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { studentsData, getDepartmentFromRoll } from '@/data/students';
import { User } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { hashPassword, loadAccounts, saveAccounts, StoredAccount } from '@/utils/auth';

interface CampusLoginProps {
  onLogin: (user: User) => void;
}

interface CampusSession {
  roll: string;
  student_name: string;
  loginAt?: string;
}

const CampusLogin: React.FC<CampusLoginProps> = ({ onLogin }) => {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [rollNumber, setRollNumber] = useState('');
  const [studentName, setStudentName] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  // Auto-fill demo data
  const handleAutoFill = () => {
    const student = studentsData[0];
    setRollNumber(student.roll_no);
    setStudentName(student.student_name);
    setPassword('student123');
  };

  // Find student by roll and name (case insensitive)
  const findStudentByRollAndName = (roll: string, name: string) => {
    const r = roll.trim().toUpperCase();
    const n = name.trim().toLowerCase();
    return studentsData.find(s => 
      s.roll_no.trim().toUpperCase() === r && 
      s.student_name.trim().toLowerCase() === n
    ) || null;
  };

  // Handle registration
  const handleRegister = async () => {
    if (!rollNumber || !studentName || password.length < 6) {
      toast({
        title: "Missing Information",
        description: "Please fill all fields and ensure password is at least 6 characters",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);

    const student = findStudentByRollAndName(rollNumber, studentName);
    if (!student) {
      toast({
        title: "Student not found",
        description: "No matching student found for that roll & name. Check spelling exactly.",
        variant: "destructive"
      });
      setIsLoading(false);
      return;
    }

    const accounts = loadAccounts();
    const rollKey = rollNumber.trim().toUpperCase();
    
    if (accounts[rollKey]) {
      toast({
        title: "Account exists",
        description: "Account already created for this roll. Please login.",
        variant: "destructive"
      });
      setIsLoading(false);
      return;
    }

    try {
      const passwordHash = await hashPassword(password);
      const newAccount: StoredAccount = {
        roll: rollKey,
        student_name: student.student_name,
        createdAt: new Date().toISOString(),
        passwordHash
      };

      accounts[rollKey] = newAccount;
      saveAccounts(accounts);

      toast({
        title: "Account created! 🎉",
        description: "Redirecting to main page...",
      });

      // Auto-login after registration
      setTimeout(() => {
        const user: User = {
          roll: rollKey,
          name: student.student_name,
          pass: password,
          batch: student.batch,
          department: getDepartmentFromRoll(rollKey)
        };
        onLogin(user);
      }, 700);

    } catch (error) {
      toast({
        title: "Registration failed",
        description: "Could not create account. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Handle login
  const handleLogin = async () => {
    if (!rollNumber || !password) {
      toast({
        title: "Missing Information",
        description: "Please enter roll and password",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);

    const accounts = loadAccounts();
    const rollKey = rollNumber.trim().toUpperCase();
    const account = accounts[rollKey];

    if (!account) {
      toast({
        title: "No account found",
        description: "Please register first using your roll & name",
        variant: "destructive"
      });
      setIsLoading(false);
      return;
    }

    try {
      const passwordHash = await hashPassword(password);
      
      if (passwordHash !== account.passwordHash) {
        toast({
          title: "Incorrect password",
          description: "Please check your password",
          variant: "destructive"
        });
        setIsLoading(false);
        return;
      }

      // Find student data for additional info
      const student = studentsData.find(s => s.roll_no.trim().toUpperCase() === rollKey);
      
      const user: User = {
        roll: rollKey,
        name: account.student_name,
        pass: password,
        batch: student?.batch || '2025',
        department: getDepartmentFromRoll(rollKey)
      };

      toast({
        title: `Welcome back, ${account.student_name.split(' ')[0]}! 👋`,
        description: "Successfully logged in",
      });

      onLogin(user);

    } catch (error) {
      toast({
        title: "Login failed",
        description: "Could not verify credentials. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen campus-bg flex items-center justify-center p-6">
      <div className="w-full max-w-6xl grid lg:grid-cols-[420px_1fr] gap-7">
        {/* Login Card */}
        <Card className="glass-card">
          <CardContent className="p-6">
            {/* Brand Header */}
            <div className="flex gap-3 items-center mb-4">
              <div className="w-14 h-14 campus-logo rounded-xl flex items-center justify-content-center font-bold text-white text-xl">
                CL
              </div>
              <div>
                <h1 className="text-xl font-semibold text-foreground mb-1">
                  CampusLoop — Local Auth (Prototype)
                </h1>
                <p className="text-sm text-muted-foreground">
                  Register only if your roll & name match the college list. Works offline — for demo only.
                </p>
              </div>
            </div>

            {/* Tab Switch */}
            <div className="flex gap-1.5 mb-2">
              <button
                className={`tab-button px-2.5 py-2 rounded-lg text-sm font-medium ${
                  activeTab === 'login' ? 'active' : ''
                }`}
                onClick={() => setActiveTab('login')}
              >
                Login
              </button>
              <button
                className={`tab-button px-2.5 py-2 rounded-lg text-sm font-medium ${
                  activeTab === 'register' ? 'active' : ''
                }`}
                onClick={() => setActiveTab('register')}
              >
                Register
              </button>
            </div>

            {/* Login Form */}
            {activeTab === 'login' && (
              <form onSubmit={(e) => { e.preventDefault(); handleLogin(); }} className="space-y-3">
                <div>
                  <Label htmlFor="login-roll" className="text-xs text-muted-foreground mb-1.5 block">
                    Roll number
                  </Label>
                  <Input
                    id="login-roll"
                    type="text"
                    placeholder="e.g. 25SVCM001"
                    value={rollNumber}
                    onChange={(e) => setRollNumber(e.target.value)}
                    className="glass-input"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="login-password" className="text-xs text-muted-foreground mb-1.5 block">
                    Password
                  </Label>
                  <Input
                    id="login-password"
                    type="password"
                    placeholder="Your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="glass-input"
                    required
                  />
                </div>
                <div className="flex gap-2.5 items-center pt-2">
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="campus-gradient font-semibold"
                  >
                    {isLoading ? 'Signing in...' : 'Sign in'}
                  </Button>
                  <div className="text-xs text-muted-foreground ml-auto">
                    Demo only · local storage
                  </div>
                </div>
              </form>
            )}

            {/* Register Form */}
            {activeTab === 'register' && (
              <form onSubmit={(e) => { e.preventDefault(); handleRegister(); }} className="space-y-3">
                <div>
                  <Label htmlFor="reg-roll" className="text-xs text-muted-foreground mb-1.5 block">
                    Roll number
                  </Label>
                  <Input
                    id="reg-roll"
                    type="text"
                    placeholder="e.g. 25SVCM001"
                    value={rollNumber}
                    onChange={(e) => setRollNumber(e.target.value)}
                    className="glass-input"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="reg-name" className="text-xs text-muted-foreground mb-1.5 block">
                    Student name (exact)
                  </Label>
                  <Input
                    id="reg-name"
                    type="text"
                    placeholder="Your name exactly from list"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    className="glass-input"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="reg-password" className="text-xs text-muted-foreground mb-1.5 block">
                    Create password
                  </Label>
                  <Input
                    id="reg-password"
                    type="password"
                    placeholder="Min 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="glass-input"
                    required
                  />
                </div>
                <div className="flex gap-2 items-center pt-2">
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="campus-gradient font-semibold"
                  >
                    {isLoading ? 'Creating...' : 'Create account'}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={handleAutoFill}
                    className="tab-button ml-auto text-xs"
                  >
                    Auto-fill demo
                  </Button>
                </div>
                <div className="text-xs text-muted-foreground pt-2">
                  Passwords are hashed locally. For production use a proper backend.
                </div>
              </form>
            )}
          </CardContent>
        </Card>

        {/* Welcome Panel */}
        <Card className="glass-card">
          <CardContent className="p-5">
            <h2 className="text-xl font-semibold mb-2">Sign in or Register</h2>
            <p className="text-muted-foreground text-sm mb-4">
              Use your roll number and the student name exactly as on the list. Then choose a secure password.
            </p>
            
            <div className="mt-4">
              <h3 className="font-medium mb-2">Campus Feed (sample)</h3>
              <div className="glass-card p-3 min-h-[120px]">
                <div className="text-xs text-muted-foreground">
                  Welcome to the campus feed. This demo shows basic auth only.
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CampusLogin;