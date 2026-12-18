import React, { useState } from "react";
import { Link } from "react-router-dom";

const PREVIEW_SLOTS = ["10:00 AM", "11:30 AM", "2:00 PM"];

const STEPS = [
  {
    number: "1",
    title: "Find a faculty member",
    description:
      "Search by name or department to see office hours and areas of expertise.",
  },
  {
    number: "2",
    title: "Pick a slot",
    description:
      "Choose an open time that fits your schedule and add a short agenda.",
  },
  {
    number: "3",
    title: "Get confirmation",
    description:
      "Receive a notification as soon as your faculty member approves the meeting.",
  },
];

const Home = () => {
  const [selectedSlot, setSelectedSlot] = useState(PREVIEW_SLOTS[0]);

  return (
    <main className="pt-16 bg-background text-on-background">
      {/* Hero */}
      <section className="border-b border-outline-variant bg-surface-container-low">
        <div className="max-w-6xl mx-auto px-6 py-16 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <h1 className="text-4xl md:text-5xl font-bold text-on-surface tracking-tight">
              Book time with your faculty, without the back-and-forth.
            </h1>
            <p className="text-base md:text-lg text-on-surface-variant max-w-xl">
              Browse open office hours, request a meeting in seconds, and track
              every approval in one place.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/register"
                className="inline-flex items-center justify-center bg-primary text-on-primary rounded-md px-5 h-11 font-medium hover:opacity-90 active:opacity-80 transition-opacity"
              >
                Get started
              </Link>
              <Link
                to="/protocols"
                className="inline-flex items-center justify-center border border-outline-variant text-on-surface hover:bg-surface-container-high rounded-md px-5 h-11 font-medium transition-colors"
              >
                How it works
              </Link>
            </div>
          </div>

          {/* Interactive UI preview */}
          <div className="lg:col-span-5">
            <div className="bg-surface-container-low border border-outline-variant rounded-lg shadow-card p-6 space-y-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-container text-on-primary-container font-semibold">
                  AR
                </div>
                <div className="min-w-0">
                  <p className="text-base font-semibold text-on-surface">
                    Dr. Ananya Rao
                  </p>
                  <p className="text-sm text-on-surface-variant">
                    Computer Science · Office Hours
                  </p>
                </div>
              </div>

              <div className="border-t border-outline-variant pt-4 space-y-3">
                <p className="text-sm font-medium text-on-surface">
                  Available today
                </p>
                <div className="flex flex-wrap gap-2">
                  {PREVIEW_SLOTS.map((slot) => {
                    const active = selectedSlot === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setSelectedSlot(slot)}
                        className={`h-10 px-4 rounded-full text-sm font-medium border transition-colors ${
                          active
                            ? "bg-primary text-on-primary border-primary"
                            : "bg-surface-container text-on-surface border-outline-variant hover:bg-surface-container-high"
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 text-sm text-on-surface-variant">
                <span>Selected: {selectedSlot}</span>
                <span className="text-primary font-medium">
                  Instant request
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-6xl mx-auto px-6 py-16 md:py-20">
        <div className="max-w-xl mb-10">
          <h2 className="text-2xl md:text-3xl font-semibold text-on-surface">
            How it works
          </h2>
          <p className="text-base text-on-surface-variant mt-2">
            Three steps from finding a professor to walking into your meeting.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STEPS.map((step) => (
            <div
              key={step.number}
              className="bg-surface-container-low border border-outline-variant rounded-lg shadow-card p-6 space-y-3"
            >
              <div className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary-container text-on-primary-container text-sm font-semibold">
                {step.number}
              </div>
              <h3 className="text-xl font-semibold text-on-surface">
                {step.title}
              </h3>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA band */}
      <section className="border-t border-outline-variant bg-surface-container">
        <div className="max-w-6xl mx-auto px-6 py-14 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div>
            <h2 className="text-2xl font-semibold text-on-surface">
              Ready to book your next meeting?
            </h2>
            <p className="text-sm text-on-surface-variant mt-1">
              Create your student or faculty account in under a minute.
            </p>
          </div>
          <Link
            to="/register"
            className="inline-flex items-center justify-center bg-primary text-on-primary rounded-md px-5 h-11 font-medium hover:opacity-90 active:opacity-80 transition-opacity shrink-0"
          >
            Get started
          </Link>
        </div>
      </section>
    </main>
  );
};

export default Home;
