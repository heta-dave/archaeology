
'use client'

interface Bid {
    id: string;
    amount: number;
    bidTime: Date; // Keep as Date or string depending on serialization
    bidder: {
        name: string | null;
    }
}

export default function BidHistory({ bids }: { bids: Bid[] }) {
    if (!bids || bids.length === 0) {
        return (
            <div className="text-center py-6 text-gray-500 italic">
                No bids placed yet. Be the first!
            </div>
        );
    }

    return (
        <div className="flow-root mt-6">
            <ul role="list" className="-my-5 divide-y divide-gray-200">
                {bids.map((bid) => (
                    <li key={bid.id} className="py-4">
                        <div className="flex items-center space-x-4">
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900 truncate">
                                    {bid.bidder.name || 'Anonymous Bidder'}
                                </p>
                                <p className="text-xs text-gray-500 truncate">
                                    {new Date(bid.bidTime).toLocaleString()}
                                </p>
                            </div>
                            <div className="inline-flex items-center text-base font-semibold text-gray-900">
                                ${bid.amount.toLocaleString()}
                            </div>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}
