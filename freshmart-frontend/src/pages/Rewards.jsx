import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import api from '../services/api';
import { Gift, TrendingUp, History, ArrowDownCircle, ArrowUpCircle } from 'lucide-react';

const Rewards = () => {
  const [balance, setBalance] = useState(0);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRewards = async () => {
      try {
        const response = await api.get('/api/rewards/balance');
        setBalance(response.data.total_points);
        setHistory(response.data.history);
      } catch (error) {
        console.error('Error fetching rewards', error);
      } finally {
        setLoading(false);
      }
    };
    fetchRewards();
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">Loyalty Rewards</h1>
          <p className="mt-1 text-sm text-slate-500">Earn points on purchases and redeem them on checkout.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Balance Card */}
        <div className="md:col-span-1">
          <div className="sticky top-24 rounded-3xl bg-gradient-to-br from-primary-500 to-primary-700 p-6 text-white shadow-lg">
            <div className="mb-4 flex items-center gap-3 opacity-90">
              <Gift className="h-6 w-6" />
              <h2 className="font-display text-lg font-bold">Total Points</h2>
            </div>
            <div className="mb-2 text-4xl font-extrabold tracking-tight">
              {balance} <span className="text-xl font-medium opacity-80">pts</span>
            </div>
            <p className="text-sm opacity-80 mt-4">
              1 point = ₹1 discount on your next purchase!
            </p>
          </div>
        </div>

        {/* History Section */}
        <div className="md:col-span-2">
          <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm h-full">
            <div className="mb-6 flex items-center gap-2 border-b border-slate-100 pb-4">
              <History className="h-5 w-5 text-primary-600" />
              <h2 className="font-display text-lg font-bold text-slate-800">Transaction History</h2>
            </div>

            {history.length > 0 ? (
              <div className="space-y-4">
                {history.map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between rounded-2xl border border-slate-50 p-4 hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-full ${tx.points_earned > 0 ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
                        {tx.points_earned > 0 ? <ArrowUpCircle className="h-5 w-5" /> : <ArrowDownCircle className="h-5 w-5" />}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-800 text-sm">{tx.description || (tx.points_earned > 0 ? 'Points Earned' : 'Points Redeemed')}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{new Date(tx.created_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className={`font-bold ${tx.points_earned > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                      {tx.points_earned > 0 ? '+' : '-'}{tx.points_earned > 0 ? tx.points_earned : tx.points_used}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <TrendingUp className="h-12 w-12 text-slate-200 mb-3" />
                <p className="text-sm font-semibold text-slate-600">No reward transactions yet.</p>
                <p className="text-xs text-slate-400 mt-1">Make your first purchase to start earning points!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Rewards;
