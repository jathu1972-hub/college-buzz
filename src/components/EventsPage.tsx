import React, { useState, useEffect } from 'react';
import { GlassCard } from '@/components/ui/GlassCard';
import { GlassButton } from '@/components/ui/GlassButton';
import { GlassInput } from '@/components/ui/GlassInput';
import { useToast } from '@/hooks/use-toast';
import { BubbleBackground } from '@/components/ui/BubbleBackground';
import { Calendar } from 'lucide-react';

interface EventItem {
  id: string;
  title: string;
  when: string;
  where: string;
  desc?: string;
}

const EventsPage: React.FC<{ user: any }> = ({ user }) => {
  const { toast } = useToast();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [when, setWhen] = useState('');
  const [where, setWhere] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('collegebuzz_events');
    if (saved) setEvents(JSON.parse(saved));
    else {
      // Seed using same pattern as original posts (no external mocks)
      const seed: EventItem[] = [
        { id: 'e1', title: 'Department Showcase', when: 'Tomorrow 3pm', where: 'Design Lab', desc: 'Present final year work' },
      ];
      setEvents(seed);
      localStorage.setItem('collegebuzz_events', JSON.stringify(seed));
    }
  }, []);

  const saveEvents = (evs: EventItem[]) => {
    localStorage.setItem('collegebuzz_events', JSON.stringify(evs));
    setEvents(evs);
  };

  const addEvent = () => {
    if (!title || !when) {
      toast({ title: 'Missing fields', variant: 'destructive' });
      return;
    }
    const ev: EventItem = { id: Date.now().toString(), title, when, where: where || 'Campus', desc: '' };
    const next = [ev, ...events];
    saveEvents(next);
    setTitle(''); setWhen(''); setWhere(''); setShowForm(false);
    toast({ title: 'Event added', description: 'Visible to your bubble' });
  };

  return (
    <div className="max-w-3xl mx-auto pb-16">
      <BubbleBackground intensity={5} />

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-4xl font-extrabold tracking-[-1.6px] flex items-center gap-3"><Calendar className="w-8 h-8" /> Events</h1>
          <p className="text-on-surface-variant">Campus calendar</p>
        </div>
        <GlassButton onClick={() => setShowForm(!showForm)}>{showForm ? 'Close' : 'New Event'}</GlassButton>
      </div>

      {showForm && (
        <GlassCard className="mb-6 space-y-3 p-6">
          <GlassInput placeholder="Event title" value={title} onChange={e => setTitle(e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            <GlassInput placeholder="When (e.g. Fri 4pm)" value={when} onChange={e => setWhen(e.target.value)} />
            <GlassInput placeholder="Location" value={where} onChange={e => setWhere(e.target.value)} />
          </div>
          <GlassButton onClick={addEvent} className="w-full">Create Event</GlassButton>
        </GlassCard>
      )}

      <div className="space-y-4">
        {events.map((ev, idx) => (
          <GlassCard key={ev.id} className="p-5 flex gap-4">
            <div className="w-12 h-12 rounded-2xl bg-primary-container/70 flex items-center justify-center flex-shrink-0"><Calendar className="text-white" /></div>
            <div className="flex-1">
              <div className="font-semibold text-xl tracking-tight">{ev.title}</div>
              <div className="text-primary text-sm font-medium mt-0.5">{ev.when} • {ev.where}</div>
              {ev.desc && <div className="text-sm mt-2 text-on-surface-variant/80">{ev.desc}</div>}
            </div>
          </GlassCard>
        ))}
      </div>
      {events.length === 0 && <div className="text-center text-on-surface-variant py-8">No events yet. Create one above.</div>}
    </div>
  );
};

export default EventsPage;
