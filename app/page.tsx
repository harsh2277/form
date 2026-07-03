'use client';

import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { CheckCircle, Loader2, RefreshCw, Search } from 'lucide-react';

export default function ProductReturnPlatform() {
  const [activeTab, setActiveTab] = useState<'submit' | 'track'>('submit');

  // Submit Form State
  const [formData, setFormData] = useState({
    order_number: '',
    email: '',
    reason: '',
    condition: '',
    comments: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [ticketId, setTicketId] = useState('');

  // Track Form State
  const [trackTicketId, setTrackTicketId] = useState('');
  const [isTracking, setIsTracking] = useState(false);
  const [trackStatus, setTrackStatus] = useState<string | null>(null);
  const [trackError, setTrackError] = useState('');

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError('');

    try {
      // 1. Submit to Supabase
      const { error: dbError } = await supabase
        .from('return_requests')
        .insert([
          {
            order_number: formData.order_number,
            email: formData.email,
            reason: formData.reason,
            condition: formData.condition,
            comments: formData.comments
          }
        ]);

      if (dbError) throw dbError;

      // 2. Submit to HubSpot Service Hub via our backend API route
      const hubspotResponse = await fetch('/api/hubspot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!hubspotResponse.ok) {
        console.error('Failed to sync ticket to HubSpot');
        throw new Error('Failed to create support ticket in HubSpot.');
      }

      const hubspotData = await hubspotResponse.json();
      setTicketId(hubspotData.ticketId);
      setIsSuccess(true);
    } catch (err: any) {
      setSubmitError(err.message || 'An error occurred while submitting the return request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsTracking(true);
    setTrackError('');
    setTrackStatus(null);

    try {
      const response = await fetch(`/api/track?ticketId=${trackTicketId}`);
      if (!response.ok) {
        throw new Error('Ticket not found or error fetching status.');
      }
      const data = await response.json();
      setTrackStatus(data.status);
    } catch (err: any) {
      setTrackError(err.message || 'Error tracking ticket.');
    } finally {
      setIsTracking(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center py-12 px-6 font-sans">
      <div className="w-full max-w-2xl">
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-bold mb-4 flex items-center justify-center space-x-3">
            <RefreshCw className="w-8 h-8" />
            <span>Product Returns</span>
          </h1>
          <p className="text-zinc-400 text-lg">Hassle-free returns and real-time tracking.</p>
        </div>

        {/* Tabs */}
        <div className="flex bg-zinc-900 rounded-xl p-1 mb-8 shadow-lg border border-zinc-800">
          <button
            onClick={() => setActiveTab('submit')}
            className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'submit' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Submit a Return
          </button>
          <button
            onClick={() => setActiveTab('track')}
            className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'track' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Track Status
          </button>
        </div>

        {/* Main Content */}
        <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-2xl shadow-2xl">
          {activeTab === 'submit' ? (
            isSuccess ? (
              <div className="text-center py-12">
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-6" />
                <h2 className="text-2xl font-bold mb-2">Return Requested Successfully!</h2>
                <p className="text-zinc-400 mb-6">We've received your request and our team will review it shortly.</p>
                <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-6 inline-block mx-auto">
                  <p className="text-sm text-zinc-500 mb-1">Your Ticket ID is:</p>
                  <p className="text-2xl font-mono font-bold tracking-wider">{ticketId}</p>
                </div>
                <p className="text-zinc-500 mt-6 text-sm">Save this Ticket ID. You can use it in the "Track Status" tab to check on your return.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {submitError && (
                  <div className="p-4 bg-red-900/50 border border-red-500 rounded-lg text-red-200 text-sm">
                    {submitError}
                  </div>
                )}
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="order_number" className="block text-sm font-medium text-zinc-300 mb-1">Order Number</label>
                    <input type="text" id="order_number" name="order_number" required value={formData.order_number} onChange={handleFormChange} disabled={isSubmitting} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-white transition-all" placeholder="e.g. ORD-12345" />
                  </div>
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-zinc-300 mb-1">Email Address</label>
                    <input type="email" id="email" name="email" required value={formData.email} onChange={handleFormChange} disabled={isSubmitting} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-white transition-all" placeholder="your@email.com" />
                  </div>
                </div>

                <div>
                  <label htmlFor="reason" className="block text-sm font-medium text-zinc-300 mb-1">Reason for Return</label>
                  <select id="reason" name="reason" required value={formData.reason} onChange={handleFormChange} disabled={isSubmitting} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-white transition-all">
                    <option value="" disabled>Select a reason...</option>
                    <option value="defective">Item is defective or broken</option>
                    <option value="wrong_item">Received the wrong item</option>
                    <option value="changed_mind">Changed my mind / Didn't like it</option>
                    <option value="arrived_late">Arrived too late</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="condition" className="block text-sm font-medium text-zinc-300 mb-1">Item Condition</label>
                  <select id="condition" name="condition" required value={formData.condition} onChange={handleFormChange} disabled={isSubmitting} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-white transition-all">
                    <option value="" disabled>Select condition...</option>
                    <option value="unopened">Unopened / Original Packaging</option>
                    <option value="opened_unused">Opened but unused</option>
                    <option value="used">Used / Worn</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="comments" className="block text-sm font-medium text-zinc-300 mb-1">Additional Comments (Optional)</label>
                  <textarea id="comments" name="comments" rows={3} value={formData.comments} onChange={handleFormChange} disabled={isSubmitting} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-white transition-all resize-none" placeholder="Provide any additional details that might help us process your return faster..."></textarea>
                </div>

                <button type="submit" disabled={isSubmitting} className={`w-full py-4 px-6 rounded-lg font-medium transition-all duration-300 flex items-center justify-center space-x-2 bg-white text-black hover:bg-zinc-200 active:bg-zinc-300 ${isSubmitting ? 'opacity-80 cursor-not-allowed' : ''}`}>
                  {isSubmitting ? (
                    <><Loader2 className="w-5 h-5 animate-spin" /><span>Submitting Request...</span></>
                  ) : (
                    <span>Request Return</span>
                  )}
                </button>
              </form>
            )
          ) : (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold mb-4">Track Return Status</h2>
              <p className="text-zinc-400 mb-6">Enter your Ticket ID below to check the real-time status of your return request.</p>
              
              <form onSubmit={handleTrack} className="space-y-5">
                {trackError && (
                  <div className="p-4 bg-red-900/50 border border-red-500 rounded-lg text-red-200 text-sm">
                    {trackError}
                  </div>
                )}
                
                <div>
                  <label htmlFor="ticketId" className="block text-sm font-medium text-zinc-300 mb-1">Ticket ID</label>
                  <input type="text" id="ticketId" required value={trackTicketId} onChange={(e) => setTrackTicketId(e.target.value)} disabled={isTracking} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-white transition-all font-mono tracking-wider" placeholder="e.g. 123456789" />
                </div>

                <button type="submit" disabled={isTracking} className={`w-full py-4 px-6 rounded-lg font-medium transition-all duration-300 flex items-center justify-center space-x-2 bg-zinc-800 text-white hover:bg-zinc-700 ${isTracking ? 'opacity-80 cursor-not-allowed' : ''}`}>
                  {isTracking ? (
                    <><Loader2 className="w-5 h-5 animate-spin" /><span>Searching...</span></>
                  ) : (
                    <><Search className="w-5 h-5" /><span>Check Status</span></>
                  )}
                </button>
              </form>

              {trackStatus && (
                <div className="mt-8 p-6 bg-zinc-950 border border-zinc-800 rounded-xl text-center animate-in fade-in slide-in-from-bottom-4">
                  <p className="text-zinc-500 text-sm mb-2">Current Status:</p>
                  <div className="inline-flex items-center space-x-2 bg-white text-black px-4 py-2 rounded-full font-bold">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                    <span>{trackStatus}</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
