import React, { useState } from 'react';
import { studentsData, getDepartmentFromRoll } from '@/data/students';
import { useToast } from '@/hooks/use-toast';
import { GlassCard } from '@/components/ui/GlassCard';
import { GlassInput } from '@/components/ui/GlassInput';
import { BubbleBackground } from '@/components/ui/BubbleBackground';
import { Search } from 'lucide-react';
import { loadAccounts } from '@/utils/auth';

const DirectoryPage: React.FC<{ user: any }> = ({ user }) => {
  const [query, setQuery] = useState('');
  const { toast } = useToast();

  // Only show REAL registered users (those who have created accounts)
  const registeredRolls = Object.keys(loadAccounts());
  const registeredStudents = studentsData.filter(s => registeredRolls.includes(s.roll_no.trim().toUpperCase()));

  const filtered = registeredStudents.filter(s =>
    s.student_name.toLowerCase().includes(query.toLowerCase()) ||
    s.roll_no.toLowerCase().includes(query.toLowerCase()) ||
    getDepartmentFromRoll(s.roll_no).toLowerCase().includes(query.toLowerCase())
  );

  const startChat = (roll: string) => {
    window.location.href = '/messages'; // User will select in Messages; friend request flow will gate chat
    toast({ title: 'Go to Messages', description: 'Select the user to start or request friendship first' });
  };

  const sendFriendRequest = (roll: string, name: string) => {
    const requests = JSON.parse(localStorage.getItem('collegebuzz_friend_requests') || '{}');
    const currentUserRoll = user.roll;
    if (!requests[currentUserRoll]) requests[currentUserRoll] = [];
    if (!requests[currentUserRoll].includes(roll)) {
      requests[currentUserRoll].push(roll);
      localStorage.setItem('collegebuzz_friend_requests', JSON.stringify(requests));
      toast({ title: 'Friend request sent', description: `Request sent to ${name}` });
    } else {
      toast({ title: 'Already sent' });
    }
  };

  return (
    <div className="pb-16">
      <BubbleBackground variant="default" intensity={4} />

      <div className="sticky top-[68px] z-40 mb-6">
        <div className="glass-pill flex items-center px-5 h-14 gap-3 max-w-xl mx-auto">
          <Search className="text-primary w-5 h-5" />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="flex-1 bg-transparent text-lg placeholder:text-on-surface-variant/50 outline-none"
            placeholder="Search registered classmates..."
          />
        </div>
      </div>

      <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.length === 0 && (
          <div className="col-span-full text-center py-10 text-on-surface-variant">
            No registered users match. Only students who have created accounts appear here.
          </div>
        )}
        {filtered.map((student, i) => (
          <GlassCard key={i} className="p-5 flex gap-4 cursor-pointer active:scale-[0.985]" onClick={() => startChat(student.roll_no)}>
            <div className="w-12 h-12 rounded-full bg-primary-container flex-shrink-0 flex items-center justify-center text-white font-bold">
              {student.student_name.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-lg tracking-tight">{student.student_name}</div>
              <div className="text-sm text-on-surface-variant">{student.roll_no} • {getDepartmentFromRoll(student.roll_no)}</div>
              <div className="text-xs mt-1.5 text-on-surface-variant/70 line-clamp-1">{student.address.split(',')[0]}</div>
              <button 
                onClick={(e) => { e.stopPropagation(); sendFriendRequest(student.roll_no, student.student_name); }}
                className="mt-2 text-xs px-3 py-1 bg-primary/20 rounded-full hover:bg-primary/30"
              >
                Send Friend Request
              </button>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
};

export default DirectoryPage;
