import { useState, useEffect } from 'react';

export function LiveClock() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const dayName = time.toLocaleDateString('en-US', { weekday: 'long' });
  const timeStr = time.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit', 
    second: '2-digit',
    hour12: true 
  });
  const dateStr = time.toLocaleDateString('en-US', { 
    month: 'numeric', 
    day: 'numeric', 
    year: 'numeric' 
  });

  return (
    <div className="text-center py-4 animate-fade-in">
      <span className="text-foreground font-medium">{dayName}</span>
      <span className="text-muted-foreground/50 mx-3">|</span>
      <span className="neon-text-primary font-semibold">{timeStr}</span>
      <span className="text-muted-foreground/50 mx-3">|</span>
      <span className="text-muted-foreground">{dateStr}</span>
    </div>
  );
}
