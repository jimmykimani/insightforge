'use client';

import { useState, useEffect } from 'react';

import Link from 'next/link';

export default function Home() {
  const [apiStatus, setApiStatus] = useState<'checking' | 'connected' | 'error'>('checking');

  useEffect(() => {
    // Check backend health
    fetch('http://localhost:3001/health')
      .then(res => res.json())
      .then(() => setApiStatus('connected'))
      .catch(() => setApiStatus('error'));
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <header className="border-b border-white/10 backdrop-blur-sm bg-black/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg" />
            <span className="text-xl font-bold text-white">InsightForge</span>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${apiStatus === 'connected' ? 'bg-green-500' :
                apiStatus === 'error' ? 'bg-red-500' :
                  'bg-yellow-500 animate-pulse'
                }`} />
              <span className="text-sm text-white/70">
                {apiStatus === 'connected' ? 'API Connected' :
                  apiStatus === 'error' ? 'API Offline' :
                    'Checking...'}
              </span>
            </div>
            <Link href="/login" className="text-sm font-medium text-white/70 hover:text-white transition-colors">
              Log in
            </Link>
            <Link href="/register" className="px-5 py-2.5 bg-white text-black rounded-full text-sm font-semibold hover:bg-white/90 transition-all">
              Join Free
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center space-y-8 mb-20">
          <div className="inline-block">
            <span className="px-4 py-2 rounded-full bg-purple-500/20 text-purple-300 text-sm font-medium border border-purple-500/30">
              🚀 Week 1 – Project Initialized
            </span>
          </div>

          <h1 className="text-6xl md:text-7xl font-bold text-white leading-tight">
            Turn Your Spreadsheets
            <br />
            <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
              Into Insights
            </span>
          </h1>

          <p className="text-xl text-white/70 max-w-2xl mx-auto leading-relaxed">
            AI-powered analytics for small businesses. Upload your sales data,
            get instant dashboards, anomaly detection, and chat with your data in natural language.
          </p>

          <div className="flex gap-4 justify-center pt-4">
            <Link href="/register" className="px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:shadow-lg hover:shadow-purple-500/50 transition-all duration-300 hover:scale-105">
              Get Started for Free
            </Link>
            <button className="px-8 py-4 bg-white/10 text-white rounded-lg font-semibold border border-white/20 hover:bg-white/20 transition-all duration-300 backdrop-blur-sm">
              Watch Demo
            </button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-20">
          {[
            {
              icon: '📊',
              title: 'Smart Dashboards',
              description: 'Auto-generated KPI dashboards from your CSV files with revenue trends and insights'
            },
            {
              icon: '🤖',
              title: 'AI Chat',
              description: 'Ask questions in natural language and get instant answers from your business data'
            },
            {
              icon: '🔍',
              title: 'Anomaly Detection',
              description: 'Automatically detect unusual patterns and get weekly AI-powered summaries'
            },
            {
              icon: '🏢',
              title: 'Multi-Tenant',
              description: 'Secure organization-based access with team collaboration features'
            },
            {
              icon: '⚡',
              title: 'Fast Processing',
              description: 'Background CSV processing with Redis queues for instant results'
            },
            {
              icon: '🔒',
              title: 'Secure Auth',
              description: 'Email-first authentication with JWT tokens and session management'
            }
          ].map((feature, i) => (
            <div
              key={i}
              className="p-6 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm hover:bg-white/10 transition-all duration-300 hover:scale-105 hover:border-purple-500/50"
            >
              <div className="text-4xl mb-4">{feature.icon}</div>
              <h3 className="text-xl font-semibold text-white mb-2">{feature.title}</h3>
              <p className="text-white/60">{feature.description}</p>
            </div>
          ))}
        </div>

        {/* Tech Stack */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-8 backdrop-blur-sm">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">Built with Modern Tech</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { name: 'Next.js', desc: 'App Router' },
              { name: 'NestJS', desc: 'Backend API' },
              { name: 'PostgreSQL', desc: 'Database' },
              { name: 'Redis', desc: 'Cache & Queues' },
              { name: 'Prisma', desc: 'ORM' },
              { name: 'TypeScript', desc: 'Type Safety' },
              { name: 'Docker', desc: 'Containers' },
              { name: 'AI/LLM', desc: 'Intelligence' }
            ].map((tech, i) => (
              <div key={i} className="text-center">
                <div className="font-semibold text-white">{tech.name}</div>
                <div className="text-sm text-white/50">{tech.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 mt-20">
        <div className="max-w-7xl mx-auto px-6 py-8 text-center text-white/50 text-sm">
          <p>InsightForge © 2026 • Production-grade SaaS for Small Business Analytics</p>
        </div>
      </footer>
    </div>
  );
}
