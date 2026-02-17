'use client';

import { useActionState } from 'react';
import { submitReview } from './actions';

export default function ReviewForm({ artifactId }: { artifactId: string }) {
    const [state, formAction, isPending] = useActionState(submitReview, { message: '', errors: {} });

    return (
        <form action={formAction} className="space-y-6">
            <input type="hidden" name="artifactId" value={artifactId} />

            <div>
                <label htmlFor="authenticityScore" className="label">
                    Authenticity Score (0-100)
                </label>
                <input
                    type="number"
                    name="authenticityScore"
                    id="authenticityScore"
                    min="0"
                    max="100"
                    required
                    className="input"
                />
            </div>

            <div>
                <label htmlFor="healthScore" className="label">
                    Health Score (0-100)
                </label>
                <input
                    type="number"
                    name="healthScore"
                    id="healthScore"
                    min="0"
                    max="100"
                    required
                    className="input"
                />
            </div>

            <div>
                <label htmlFor="qualityGrade" className="label">
                    Quality Grade
                </label>
                <select
                    id="qualityGrade"
                    name="qualityGrade"
                    required
                    className="input"
                >
                    <option value="">Select Grade</option>
                    <option value="A">Grade A (Mint/High Quality)</option>
                    <option value="B">Grade B (Good)</option>
                    <option value="C">Grade C (Fair)</option>
                    <option value="D">Grade D (Poor)</option>
                </select>
            </div>

            <div>
                <label htmlFor="notes" className="label">
                    Review Notes
                </label>
                <textarea
                    id="notes"
                    name="notes"
                    rows={4}
                    className="input"
                />
            </div>

            {state?.message && (
                <div className={`p-4 rounded-sm border ${state.message.includes('Error') || state.message.includes('Failed') ? 'bg-status-error/10 border-status-error/20 text-status-error' : 'bg-status-success/10 border-status-success/20 text-status-success'}`}>
                    {state.message}
                </div>
            )}

            <div className="flex gap-4 pt-4 border-t border-border-medium">
                <button
                    type="submit"
                    name="action"
                    value="APPROVE"
                    disabled={isPending}
                    className="flex-1 btn-primary bg-status-success hover:bg-status-success/90"
                >
                    {isPending ? 'Processing...' : 'Approve & Certify'}
                </button>
                <button
                    type="submit"
                    name="action"
                    value="REJECT"
                    disabled={isPending}
                    className="flex-1 btn-primary bg-status-error hover:bg-status-error/90"
                >
                    {isPending ? 'Processing...' : 'Reject'}
                </button>
            </div>
        </form>
    );
}
