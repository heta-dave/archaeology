
'use client'

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface ValuationHistory {
    id: string;
    amount: number;
    date: Date;
    reason: string;
}

interface ValuationCardProps {
    currentValuation: number | null | undefined;
    history: ValuationHistory[];
}

export default function ValuationCard({ currentValuation, history }: ValuationCardProps) {
    const data = history.map(h => ({
        date: new Date(h.date).toLocaleDateString(),
        amount: h.amount,
        reason: h.reason
    })).reverse(); // Assuming history comes oldest first or we sort it. Actually prisma usually returns default order. let's ensure it's sorted by date ascending for chart.

    // safe sort
    data.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    return (
        <div className="bg-white shadow sm:rounded-lg overflow-hidden">
            <div className="px-4 py-5 sm:p-6">
                <h3 className="text-base font-semibold leading-6 text-gray-900">Current Valuation</h3>
                <div className="mt-2 max-w-xl text-sm text-gray-500">
                    <p>Estimated market value based on authenticity, condition, and risk factors.</p>
                </div>
                <div className="mt-5">
                    <div className="text-3xl font-bold tracking-tight text-gray-900">
                        {currentValuation ? `$${currentValuation.toLocaleString()}` : 'Pending Appraisal'}
                    </div>
                </div>

                {data.length > 0 && (
                    <div className="mt-6 h-64 w-full">
                        <h4 className="text-sm font-medium text-gray-500 mb-4">Value History</h4>
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={data}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="date" />
                                <YAxis />
                                <Tooltip
                                    formatter={(value: number | undefined) => value !== undefined ? [`$${value.toLocaleString()}`, 'Valuation'] : ['N/A', 'Valuation']}
                                />
                                <Line type="monotone" dataKey="amount" stroke="#4f46e5" strokeWidth={2} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </div>
        </div>
    )
}
