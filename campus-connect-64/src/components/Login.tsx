import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { studentsData, getDepartmentFromRoll } from '@/data/students';
import { User } from '@/types';
import { useToast } from '@/hooks/use-toast';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [rollNumber, setRollNumber] = useState('');
  const [studentName, setStudentName] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const { toast } = useToast();

  const handleSignUp = () => {
    if (!rollNumber || !studentName || !password) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields",
        variant: "destructive"
      });
      return;
    }

    const student = studentsData.find(
      s => s.roll_no === rollNumber && s.student_name === studentName
    );

    if (student) {
      const user: User = {
        roll: rollNumber,
        name: studentName,
        pass: password,
        batch: student.batch,
        department: getDepartmentFromRoll(rollNumber)
      };
      
      localStorage.setItem('collegebuzz_user', JSON.stringify(user));
      
      toast({
        title: "Welcome to College Buzz! 🎉",
        description: "Account created successfully",
      });
      
      onLogin(user);
    } else {
      toast({
        title: "Student not found",
        description: "Please check your roll number and name",
        variant: "destructive"
      });
    }
  };

  const handleLogin = () => {
    if (!rollNumber || !password) {
      toast({
        title: "Missing Information",
        description: "Please enter roll number and password",
        variant: "destructive"
      });
      return;
    }

    const savedUser = localStorage.getItem('collegebuzz_user');
    
    if (savedUser) {
      const user = JSON.parse(savedUser) as User;
      
      if (user.roll === rollNumber && user.pass === password) {
        toast({
          title: `Welcome back, ${user.name}! 👋`,
          description: "Successfully logged in",
        });
        onLogin(user);
      } else {
        toast({
          title: "Invalid credentials",
          description: "Please check your roll number and password",
          variant: "destructive"
        });
      }
    } else {
      toast({
        title: "No account found",
        description: "Please sign up first",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted/20 p-4">
      <Card className="w-full max-w-md buzz-card">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 buzz-gradient rounded-full flex items-center justify-center">
            <span className="text-2xl font-bold text-primary-foreground">CB</span>
          </div>
          <CardTitle className="text-2xl font-bold bg-gradient-to-r from-primary to-buzz-blue bg-clip-text text-transparent">
            College Buzz
          </CardTitle>
          <CardDescription>
            Connect with your college community
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="rollNumber">Roll Number</Label>
            <Input
              id="rollNumber"
              placeholder="Enter your roll number"
              value={rollNumber}
              onChange={(e) => setRollNumber(e.target.value)}
            />
          </div>
          
          {isSignUp && (
            <div className="space-y-2">
              <Label htmlFor="studentName">Student Name</Label>
              <Input
                id="studentName"
                placeholder="Enter your full name"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
              />
            </div>
          )}
          
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          
          <div className="space-y-2">
            <Button 
              className="w-full buzz-gradient hover:opacity-90 transition-opacity"
              onClick={isSignUp ? handleSignUp : handleLogin}
            >
              {isSignUp ? 'Sign Up' : 'Login'}
            </Button>
            
            <Button
              variant="ghost"
              className="w-full"
              onClick={() => setIsSignUp(!isSignUp)}
            >
              {isSignUp ? 'Already have an account? Login' : 'New here? Sign Up'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;