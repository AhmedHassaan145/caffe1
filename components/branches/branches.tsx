'use client';

import { useState } from 'react';
import { MapPin, Phone, Clock } from 'lucide-react';

type Branch = {
  id: string;
  name: string;
  address: string;
  phone: string;
  hours: string;
  mapEmbedUrl: string;
};

const BRANCHES: Branch[] = [
  {
    id: 'nasr-city',
    name: 'Nasr City',
    address: '12 Abbas El Akkad St., Nasr City, Cairo, Egypt',
    phone: '+20 2 2401 1234',
    hours: 'Sun – Thu · 7:00am – 11:00pm · Fri – Sat · 8:00am – 12:00am',
    mapEmbedUrl:
      'https://www.google.com/maps?q=Nasr+City+Cairo&output=embed',
  },
  {
    id: '10th-of-ramadan',
    name: '10th of Ramadan',
    address: 'Suez Canal Rd., 10th of Ramadan City, Sharqia, Egypt',
    phone: '+20 15 5550 2345',
    hours: 'Sun – Thu · 7:00am – 10:00pm · Fri – Sat · 8:00am – 11:00pm',
    mapEmbedUrl:
      'https://www.google.com/maps?q=10th+of+Ramadan+City&output=embed',
  },
  {
    id: 'el-shorouk',
    name: 'El Shorouk',
    address: 'El Shorouk Club Rd., El Shorouk City, Cairo, Egypt',
    phone: '+20 2 2690 3456',
    hours: 'Sun – Thu · 7:30am – 10:30pm · Fri – Sat · 8:30am – 11:30pm',
    mapEmbedUrl:
      'https://www.google.com/maps?q=El+Shorouk+City+Cairo&output=embed',
  },
];

export function Branches() {
  const [activeId, setActiveId] = useState<string>(BRANCHES[0].id);
  const active = BRANCHES.find((b) => b.id === activeId) ?? BRANCHES[0];

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-10">
      <div className="mb-8 text-center">
        <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Our Branches
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-muted-foreground">
          Find us across the city. Visit any branch for freshly brewed coffee
          and a warm welcome.
        </p>
      </div>

      <div className="mb-6 flex flex-wrap justify-center gap-2">
        {BRANCHES.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => setActiveId(b.id)}
            className={
              'inline-flex h-11 items-center justify-center rounded-full px-6 text-sm font-medium transition-all ' +
              (activeId === b.id
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'border border-border bg-background text-foreground hover:bg-accent/10')
            }
            aria-pressed={activeId === b.id}
          >
            {b.name}
          </button>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-5">
        <div className="md:col-span-3">
          <div
            key={active.id}
            className="aspect-[4/3] w-full overflow-hidden rounded-xl border border-border bg-muted shadow-sm transition-all duration-500 animate-in fade-in slide-in-from-bottom-2 sm:aspect-[16/10]"
          >
            <iframe
              title={`${active.name} map`}
              src={active.mapEmbedUrl}
              className="h-full w-full"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>

        <div
          key={`${active.id}-info`}
          className="flex flex-col justify-center gap-5 md:col-span-2"
        >
          <div>
            <h3 className="font-display text-2xl font-semibold tracking-tight">
              {active.name}
            </h3>
          </div>
          <div className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <MapPin className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Address
                </p>
                <p className="mt-1 text-foreground">{active.address}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Phone className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Phone
                </p>
                <p className="mt-1 text-foreground">{active.phone}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Clock className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Working Hours
                </p>
                <p className="mt-1 text-foreground">{active.hours}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
