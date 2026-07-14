import React, { useState } from 'react';
import { Mail, Send, MessageSquare, MapPin } from 'lucide-react';

export const Contact: React.FC = () => {
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    subject: 'AI Wildlife Classification Collaboration',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setFormState({ name: '', email: '', subject: 'AI Wildlife Classification Collaboration', message: '' });
      setSubmitted(false);
    }, 3000);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-12">
      {/* Header */}
      <div className="text-center space-y-3">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Contact & Collaboration</h1>
        <p className="text-md text-slate-500 dark:text-slate-400 max-w-xl mx-auto leading-relaxed">
          Get in touch for academic inquiries, biodiversity taxonomy partnerships, or portfolio reviews.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Contact Info (5 Cols) */}
        <div className="md:col-span-5 space-y-6">
          <div className="glass-panel rounded-2xl p-6 space-y-6">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Professional Profile</h3>
            <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              I am an AI/ML Engineer focused on integrating advanced deep learning models into highly responsive full-stack software architectures. Let's discuss computer vision, MLOps, or software development.
            </p>
            
            <div className="space-y-4 pt-2">
              <div className="flex items-center space-x-3.5 text-sm text-slate-650 dark:text-slate-350">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-450">
                  <Mail className="h-4.5 w-4.5" />
                </div>
                <span>wildlife-ai.dev@example.com</span>
              </div>
              <div className="flex items-center space-x-3.5 text-sm text-slate-650 dark:text-slate-350">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-450">
                  <MapPin className="h-4.5 w-4.5" />
                </div>
                <span>San Francisco Bay Area, CA</span>
              </div>
            </div>

            <div className="border-t border-slate-100 dark:border-slate-800 pt-6 flex items-center space-x-4">
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-355 hover:text-slate-900 dark:hover:text-white transition duration-200"
                title="GitHub Profile"
              >
                <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
                </svg>
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-355 hover:text-slate-900 dark:hover:text-white transition duration-200"
                title="LinkedIn Profile"
              >
                <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* Contact Form (7 Cols) */}
        <form onSubmit={handleSubmit} className="md:col-span-7 glass-panel rounded-2xl p-6 space-y-4">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <MessageSquare className="h-5 w-5 text-emerald-600" />
            <span>Send collaboration inquiry</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Full Name</label>
              <input
                type="text"
                required
                value={formState.name}
                onChange={e => setFormState(prev => ({ ...prev, name: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-emerald-500 transition dark:border-slate-800 dark:bg-slate-950 dark:focus:border-emerald-400"
                placeholder="Dr. John Doe"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
              <input
                type="email"
                required
                value={formState.email}
                onChange={e => setFormState(prev => ({ ...prev, email: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-emerald-500 transition dark:border-slate-800 dark:bg-slate-950 dark:focus:border-emerald-400"
                placeholder="john@conservation.org"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Subject</label>
            <input
              type="text"
              required
              value={formState.subject}
              onChange={e => setFormState(prev => ({ ...prev, subject: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-emerald-500 transition dark:border-slate-800 dark:bg-slate-950 dark:focus:border-emerald-400"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Message Details</label>
            <textarea
              required
              rows={4}
              value={formState.message}
              onChange={e => setFormState(prev => ({ ...prev, message: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-emerald-500 transition dark:border-slate-800 dark:bg-slate-950 dark:focus:border-emerald-400 resize-none"
              placeholder="Detail your inquiry or collaboration proposal here..."
            />
          </div>

          <button
            type="submit"
            disabled={submitted}
            className="w-full flex items-center justify-center space-x-2 rounded-xl py-3 text-sm font-semibold text-white transition-all duration-200 bg-emerald-600 hover:bg-emerald-500 shadow-md shadow-emerald-500/10 disabled:opacity-85"
          >
            {submitted ? (
              <>
                <Send className="h-4.5 w-4.5 shrink-0" />
                <span>Inquiry Sent Successfully!</span>
              </>
            ) : (
              <>
                <Send className="h-4.5 w-4.5 shrink-0" />
                <span>Transmit Message</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
