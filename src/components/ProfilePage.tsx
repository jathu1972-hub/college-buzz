import React, { useState } from 'react';
import { GlassCard } from '@/components/ui/GlassCard';
import { GlassButton } from '@/components/ui/GlassButton';
import { User as UserType } from '@/types';
import { studentsData } from '@/data/students';
import { useToast } from '@/hooks/use-toast';
import { BubbleBackground } from '@/components/ui/BubbleBackground';

interface ProfilePageProps {
  user: UserType;
  onLogout: () => void;
}

const ProfilePage: React.FC<ProfilePageProps> = ({ user, onLogout }) => {
  const { toast } = useToast();
  const student = studentsData.find(s => s.roll_no.trim().toUpperCase() === user.roll) || null;

  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState(user.name);

  const saveProfile = () => {
    const updated = { ...user, name: displayName };
    localStorage.setItem('collegebuzz_user', JSON.stringify(updated));
    toast({ title: "Profile updated" });
    setEditing(false);
    window.location.reload();
  };

  const postCount = (() => {
    try { return JSON.parse(localStorage.getItem('collegebuzz_posts') || '[]').length; } catch { return 0; }
  })();

  return (
    <div className="max-w-3xl mx-auto pb-16">
      <BubbleBackground intensity={3} />

      <div className="relative h-[220px] -mx-4 md:mx-0 rounded-b-3xl overflow-hidden mb-[-48px]">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#13121b_15%,transparent)] z-10" />
        <div className="absolute inset-0 bg-gradient-to-br from-primary-container/40 via-[#13121b] to-transparent" />
        <img src="https://picsum.photos/id/1015/1200/600" alt="Campus" className="absolute inset-0 w-full h-full object-cover opacity-60 scale-[1.15]" />
      </div>

      <GlassCard className="relative pt-12 pb-8">
        <div className="flex flex-col items-center text-center -mt-4">
          <div className="w-28 h-28 rounded-full overflow-hidden ring-4 ring-white/10 mb-4 bg-primary-container flex items-center justify-center text-4xl font-extrabold text-white">
            {user.name.split(' ').map(n=>n[0]).join('').slice(0,2)}
          </div>

          {editing ? (
            <input value={displayName} onChange={e=>setDisplayName(e.target.value)} className="glass-input text-center text-3xl font-extrabold tracking-tight bg-transparent w-72" />
          ) : (
            <h1 className="text-3xl font-extrabold tracking-[-1.5px]">{user.name}</h1>
          )}
          <div className="text-primary font-medium mt-0.5">{user.department} • Batch {user.batch}</div>

          <div className="flex gap-3 mt-6 w-full max-w-xs">
            {editing ? (
              <>
                <GlassButton onClick={saveProfile} className="flex-1">Save</GlassButton>
                <GlassButton variant="secondary" onClick={() => { setEditing(false); setDisplayName(user.name); }} className="flex-1">Cancel</GlassButton>
              </>
            ) : (
              <>
                <GlassButton onClick={() => setEditing(true)} className="flex-1">Edit Profile</GlassButton>
                <GlassButton variant="secondary" onClick={() => { /* could navigate to messages */ }} className="flex-1">Message</GlassButton>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mt-9">
          <div className="glass-card py-4 text-center"><div className="text-2xl font-bold">{postCount}</div><div className="text-xs text-on-surface-variant">Posts</div></div>
          <div className="glass-card py-4 text-center"><div className="text-2xl font-bold">42</div><div className="text-xs text-on-surface-variant">Connections</div></div>
          <div className="glass-card py-4 text-center"><div className="text-2xl font-bold">{user.roll}</div><div className="text-xs text-on-surface-variant">Roll No</div></div>
        </div>

        {student && (
          <div className="mt-6 text-sm text-on-surface-variant/90 px-1 space-y-1">
            <div><span className="text-on-surface-variant/70">Register:</span> {student.register_no}</div>
            <div><span className="text-on-surface-variant/70">Parent:</span> {student.parent_name}</div>
            <div><span className="text-on-surface-variant/70">Contact:</span> {student.contact_no}</div>
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-white/10 flex justify-center">
          <GlassButton variant="secondary" onClick={onLogout}>Sign Out</GlassButton>
        </div>
      </GlassCard>
    </div>
  );
};

export default ProfilePage;
