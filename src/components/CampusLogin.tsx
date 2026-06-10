import React, { useState, useEffect } from 'react';
import { studentsData, getDepartmentFromRoll } from '@/data/students';
import { User } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { hashPassword, loadAccounts, saveAccounts, StoredAccount } from '@/utils/auth';

// Bubble OS presentation components (new UI only - no logic change)
import { BubbleBackground } from '@/components/ui/BubbleBackground';
import { GlassButton } from '@/components/ui/GlassButton';
import { GlassInput } from '@/components/ui/GlassInput';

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
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [step, setStep] = useState<'details' | 'otp' | 'password'>('details');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  // Auto-fill demo data for first approved student (for testing the strict flow)
  const handleAutoFill = () => {
    const student = studentsData[0];
    setRollNumber(student.roll_no);
    setStudentName(student.student_name);
    setEmail(student.email);
    setMobile(student.mobile);
    setPassword('Student@123'); // meets basic rules
  };

  // Strict match against approved student database: Name + Reg No + Mobile (email optional but preferred)
  const findApprovedStudent = (roll: string, name: string, emailVal?: string, mobileVal?: string) => {
    const r = roll.trim().toUpperCase();
    const n = name.trim().toLowerCase();
    const e = (emailVal || '').trim().toLowerCase();
    const m = (mobileVal || '').replace(/\s+/g, '').trim();

    return studentsData.find(s => {
      const rollMatch = s.roll_no.trim().toUpperCase() === r;
      const nameMatch = s.student_name.trim().toLowerCase() === n;
      const mobileMatch = m ? s.mobile.replace(/\s+/g, '') === m : false;
      const emailMatch = e ? s.email.toLowerCase() === e : false;
      // Must match name + reg + (mobile or email)
      return rollMatch && nameMatch && (mobileMatch || emailMatch);
    }) || null;
  };

  // Handle registration - FULL FLOW: Verify -> OTP -> Password
  const handleVerifyStudent = () => {
    if (!rollNumber || !studentName || (!email && !mobile)) {
      toast({
        title: "Missing Information",
        description: "Enter Name, Reg No, and Email or Mobile to verify",
        variant: "destructive"
      });
      return;
    }

    const student = findApprovedStudent(rollNumber, studentName, email, mobile);
    if (!student) {
      toast({
        title: "Not authorized",
        description: "Name + Reg No + Email/Mobile must match the approved student list exactly.",
        variant: "destructive"
      });
      return;
    }

    // Verified - move to OTP step
    setStep('otp');
    // Simulate sending OTP (in real: use Supabase phone auth or Twilio/SMS provider)
    const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(newOtp);
    toast({
      title: "OTP Sent (Demo)",
      description: `For this demo, your OTP is: ${newOtp}. In production, it would be sent to ${mobile || email}`,
    });
  };

  const handleVerifyOtp = () => {
    if (otp !== generatedOtp) {
      toast({
        title: "Invalid OTP",
        description: "Please check the code and try again.",
        variant: "destructive"
      });
      return;
    }
    setStep('password');
    toast({ title: "Identity Verified", description: "Now create your password." });
  };

  const handleRegister = async () => {
    if (password.length < 6) {
      toast({
        title: "Weak Password",
        description: "Password must be at least 6 characters",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);

    const student = findApprovedStudent(rollNumber, studentName, email, mobile);
    if (!student) {
      // Should not happen if flow followed
      toast({ title: "Error", description: "Verification failed.", variant: "destructive" });
      setIsLoading(false);
      return;
    }

    // In real production: Use Supabase signUp with email from list + password
    // For now, use the existing local secure account creation (enforces the list)
    const accounts = loadAccounts();
    const rollKey = rollNumber.trim().toUpperCase();

    if (accounts[rollKey]) {
      toast({ title: "Account exists", description: "Please login instead.", variant: "destructive" });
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
        title: "Account Created Successfully! 🎉",
        description: "You can now log in with your Register Number and Password.",
      });

      // Auto switch to login tab
      setActiveTab('login');
      setRollNumber(rollKey);
      setPassword('');
      setStep('details');
      setOtp('');
      setGeneratedOtp('');
      setEmail('');
      setMobile('');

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
    <div className="bubble-os min-h-screen flex items-center justify-center relative overflow-hidden bg-[#0e0d16] p-6">
      <BubbleBackground variant="default" intensity={7} />

      <div className="relative z-10 w-full max-w-[420px]">
        {/* Brand - Bubble OS style from Project B */}
        <div className="flex flex-col items-center mb-9 text-center">
          <div className="mb-3 inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-gradient-to-br from-primary-container to-[#5441e3]">
            <span className="text-white text-3xl font-extrabold tracking-[-2px]">CB</span>
          </div>
          <h1 className="text-[42px] leading-none font-extrabold tracking-[-0.04em] bg-gradient-to-br from-white via-primary to-secondary bg-clip-text text-transparent">
            College Buzz
          </h1>
          <p className="text-on-surface-variant/70 mt-2 tracking-[0.18em] text-xs font-semibold">ELEVATING CAMPUS LIFE</p>
        </div>

        <div className="glass-card p-8 md:p-10">
          {/* Tabs - exact state control */}
          <div className="flex gap-2 mb-8 p-1 bg-white/5 rounded-2xl">
            <button
              onClick={() => setActiveTab('login')}
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeTab === 'login' ? 'bg-white/10 text-white' : 'text-on-surface-variant'}`}
            >
              Sign In
            </button>
            <button
              onClick={() => setActiveTab('register')}
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeTab === 'register' ? 'bg-white/10 text-white' : 'text-on-surface-variant'}`}
            >
              Register
            </button>
          </div>

          {/* LOGIN FORM - 100% original logic & handlers preserved */}
          {activeTab === 'login' && (
            <form onSubmit={(e) => { e.preventDefault(); handleLogin(); }} className="space-y-5">
              <div>
                <label className="block text-xs tracking-widest font-semibold text-on-surface-variant/70 mb-2 ml-1">ROLL NUMBER</label>
                <GlassInput
                  placeholder="e.g. 25SVCM001"
                  value={rollNumber}
                  onChange={(e) => setRollNumber(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-xs tracking-widest font-semibold text-on-surface-variant/70 mb-2 ml-1">PASSWORD</label>
                <GlassInput
                  type="password"
                  placeholder="Your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <GlassButton type="submit" disabled={isLoading} className="w-full py-4 text-base mt-2">
                {isLoading ? 'Signing in...' : 'Enter Campus'}
              </GlassButton>

              <div className="flex items-center justify-between text-xs pt-1">
                <div className="text-on-surface-variant/50">Local • Hashed • Offline</div>
                <button type="button" onClick={handleAutoFill} className="text-primary hover:underline">Use demo</button>
              </div>
            </form>
          )}

          {/* REGISTER FORM - Step-by-step flow matching the spec: Verify Identity -> OTP -> Create Password */}
          {activeTab === 'register' && (
            <div className="space-y-5">
              {step === 'details' && (
                <form onSubmit={(e) => { e.preventDefault(); handleVerifyStudent(); }} className="space-y-4">
                  <div>
                    <label className="block text-xs tracking-widest font-semibold text-on-surface-variant/70 mb-2 ml-1">ROLL NUMBER</label>
                    <GlassInput placeholder="e.g. 25VCM05" value={rollNumber} onChange={(e) => setRollNumber(e.target.value)} required />
                  </div>
                  <div>
                    <label className="block text-xs tracking-widest font-semibold text-on-surface-variant/70 mb-2 ml-1">FULL NAME (EXACT from list)</label>
                    <GlassInput placeholder="JATHURSHAN J" value={studentName} onChange={(e) => setStudentName(e.target.value)} required />
                  </div>
                  <div>
                    <label className="block text-xs tracking-widest font-semibold text-on-surface-variant/70 mb-2 ml-1">EMAIL (from approved list)</label>
                    <GlassInput placeholder="jathurshanj@avichi.edu" value={email} onChange={(e) => setEmail(e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-xs tracking-widest font-semibold text-on-surface-variant/70 mb-2 ml-1">MOBILE (from approved list)</label>
                    <GlassInput placeholder="9629771369" value={mobile} onChange={(e) => setMobile(e.target.value)} />
                  </div>
                  <GlassButton type="submit" className="w-full py-4 text-base">Verify Student</GlassButton>
                  <p className="text-[11px] text-center text-on-surface-variant/50">Must exactly match the approved student registry (Name + Reg No + Email/Mobile).</p>
                </form>
              )}

              {step === 'otp' && (
                <div className="space-y-4">
                  <p className="text-sm text-center text-on-surface-variant">OTP has been "sent" to your registered mobile/email.<br />For this demo, check the toast or console for the code.</p>
                  <div>
                    <label className="block text-xs tracking-widest font-semibold text-on-surface-variant/70 mb-2 ml-1">6-DIGIT OTP</label>
                    <GlassInput placeholder="123456" value={otp} onChange={(e) => setOtp(e.target.value)} maxLength={6} required />
                  </div>
                  <GlassButton onClick={handleVerifyOtp} className="w-full py-4 text-base">Verify OTP</GlassButton>
                  <button type="button" onClick={() => { setStep('details'); setOtp(''); }} className="w-full text-xs text-primary">Back to details</button>
                </div>
              )}

              {step === 'password' && (
                <form onSubmit={(e) => { e.preventDefault(); handleRegister(); }} className="space-y-4">
                  <div>
                    <label className="block text-xs tracking-widest font-semibold text-on-surface-variant/70 mb-2 ml-1">CREATE PASSWORD</label>
                    <GlassInput type="password" placeholder="Min 6 characters" value={password} onChange={(e) => setPassword(e.target.value)} required />
                  </div>
                  <GlassButton type="submit" disabled={isLoading} className="w-full py-4 text-base">
                    {isLoading ? 'Creating Account...' : 'Create Account & Enter'}
                  </GlassButton>
                  <p className="text-[11px] text-center text-on-surface-variant/50">Your account will be created only if you matched the approved list.</p>
                </form>
              )}

              <div className="flex justify-end">
                <button type="button" onClick={handleAutoFill} className="text-xs text-primary hover:underline">Auto-fill first approved student</button>
              </div>
            </div>
          )}
        </div>

        <p className="text-center mt-8 text-[11px] text-on-surface-variant/40 max-w-[280px] mx-auto">
          By continuing you agree to the Community Guidelines and Privacy Policy.
        </p>
      </div>
    </div>
  );
};

export default CampusLogin;