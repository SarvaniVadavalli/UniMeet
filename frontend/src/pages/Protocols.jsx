import React from "react";
import { Link } from "react-router-dom";

const STEPS = [
  {
    number: "1",
    title: "Browse faculty",
    description:
      "Search by name or department to find the right faculty member for your course, project, or advising question.",
    icon: "person_search",
  },
  {
    number: "2",
    title: "Pick an open slot",
    description:
      "Choose an available time from their schedule and add a short agenda so they know what you'd like to cover.",
    icon: "calendar_add_on",
  },
  {
    number: "3",
    title: "Faculty review",
    description:
      "Your faculty member reviews the request and either approves it or leaves a note if you need to pick another time.",
    icon: "fact_check",
  },
  {
    number: "4",
    title: "Get notified",
    description:
      "Receive instant updates in your notifications panel whenever your appointment status changes.",
    icon: "notifications_active",
  },
];

const Protocols = () => {
  return (
    <main className="pt-24 pb-16 px-6 bg-background text-on-background">
      <div className="max-w-4xl mx-auto space-y-10">
        <header className="space-y-3">
          <h1 className="text-3xl md:text-4xl font-bold text-on-surface">
            How it works
          </h1>
          <p className="text-base text-on-surface-variant max-w-2xl">
            Unimeet connects students and faculty for office hours, project
            reviews, and academic advising in four simple steps.
          </p>
        </header>

        <div className="space-y-4">
          {STEPS.map((step) => (
            <div
              key={step.number}
              className="bg-surface-container-low border border-outline-variant rounded-lg shadow-card p-6 flex flex-col sm:flex-row sm:items-start gap-5"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary-container text-on-primary-container">
                <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                  {step.icon}
                </span>
              </div>
              <div className="space-y-1">
                <h2 className="text-xl font-semibold text-on-surface">
                  {step.number}. {step.title}
                </h2>
                <p className="text-sm text-on-surface-variant leading-relaxed max-w-2xl">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        <section className="bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 max-w-xl">
            <h3 className="text-base font-semibold text-on-surface">
              Good to know
            </h3>
            <p className="text-sm text-on-surface-variant">
              Book appointments at least 24 hours in advance when possible so
              faculty have time to review your request.
            </p>
          </div>
          <Link
            to="/register"
            className="inline-flex items-center justify-center bg-primary text-on-primary rounded-md px-5 h-11 font-medium hover:opacity-90 active:opacity-80 transition-opacity shrink-0"
          >
            Get started
          </Link>
        </section>
      </div>
    </main>
  );
};

export default Protocols;
