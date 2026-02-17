
import { TimelineEvent } from "@/lib/history";

export default function Timeline({ events }: { events: TimelineEvent[] }) {
    if (!events || events.length === 0) {
        return <div className="text-gray-500 italic">No history available for this artifact.</div>;
    }

    return (
        <div className="flow-root">
            <ul role="list" className="-mb-8">
                {events.map((event, eventIdx) => (
                    <li key={event.id}>
                        <div className="relative pb-8">
                            {eventIdx !== events.length - 1 ? (
                                <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true" />
                            ) : null}
                            <div className="relative flex space-x-3">
                                <div>
                                    <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white ${event.type === 'UPLOAD' ? 'bg-gray-400' :
                                            event.type === 'CERTIFICATION' ? 'bg-green-500' :
                                                event.type === 'INSURANCE' ? 'bg-blue-500' :
                                                    event.type === 'BID' ? 'bg-yellow-500' :
                                                        event.type === 'VALUATION' ? 'bg-purple-500' :
                                                            'bg-indigo-500'
                                        }`}>
                                        {/* Icons can act as indicators */}
                                        <span className="text-white text-xs font-bold">{event.type[0]}</span>
                                    </span>
                                </div>
                                <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                                    <div>
                                        <p className="text-sm text-gray-500">
                                            {event.title}{' '}
                                            <span className="font-medium text-gray-900">{event.description}</span>
                                        </p>
                                    </div>
                                    <div className="whitespace-nowrap text-right text-sm text-gray-500">
                                        <time dateTime={event.date.toISOString()}>{event.date.toLocaleDateString()}</time>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}
