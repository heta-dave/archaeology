'use client'

import { useActionState } from 'react'
import { createArtifact } from './actions'
import Link from 'next/link'

const initialState = {
    message: '',
    errors: {} as Record<string, string[] | undefined>,
}

export default function UploadArtifactPage() {
    const [state, action, isPending] = useActionState(createArtifact, initialState)

    return (
        <div className="container">
            <div className="md:flex md:items-center md:justify-between mb-8">
                <div className="min-w-0 flex-1">
                    <h2 className="text-3xl">
                        Upload New Artifact
                    </h2>
                    <p className="text-text-secondary text-sm mt-2">
                        Submit your artifact for expert verification
                    </p>
                </div>
            </div>

            <form action={action} className="card space-y-8">

                {/* Title */}
                <div>
                    <label htmlFor="title" className="label">
                        Title <span className="text-status-error">*</span>
                    </label>
                    <input
                        type="text"
                        name="title"
                        id="title"
                        required
                        className="input"
                    />
                    {state?.errors?.title && <p className="text-sm text-status-error mt-1">{state.errors.title}</p>}
                </div>

                {/* Description */}
                <div>
                    <label htmlFor="description" className="label">
                        Description <span className="text-status-error">*</span>
                    </label>
                    <textarea
                        name="description"
                        id="description"
                        required
                        rows={4}
                        placeholder="Provide a detailed description of the artifact..."
                        className="input"
                    />
                    {state?.errors?.description && <p className="text-sm text-status-error mt-1">{state.errors.description}</p>}
                </div>

                {/* Artist */}
                <div>
                    <label htmlFor="creator" className="label">
                        Artist
                    </label>
                    <input
                        type="text"
                        name="creator"
                        id="creator"
                        className="input"
                    />
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    {/* Year */}
                    <div>
                        <label htmlFor="year" className="label">
                            Year / Period
                        </label>
                        <input
                            type="number"
                            name="year"
                            id="year"
                            className="input"
                        />
                        {state?.errors?.year && <p className="text-sm text-status-error mt-1">{state.errors.year}</p>}
                    </div>

                    {/* Medium */}
                    <div>
                        <label htmlFor="medium" className="label">
                            Medium
                        </label>
                        <input
                            type="text"
                            name="medium"
                            id="medium"
                            className="input"
                        />
                    </div>
                </div>

                {/* Dimensions */}
                <div>
                    <label htmlFor="dimensions" className="label">
                        Dimensions
                    </label>
                    <input
                        type="text"
                        name="dimensions"
                        id="dimensions"
                        placeholder="e.g. 50x40 cm"
                        className="input"
                    />
                </div>

                {/* Provenance */}
                <div>
                    <label htmlFor="provenance" className="label">
                        Provenance History
                    </label>
                    <textarea
                        id="provenance"
                        name="provenance"
                        rows={3}
                        className="input"
                    />
                </div>

                {/* Condition Report */}
                <div>
                    <label htmlFor="conditionReport" className="label">
                        Condition Report
                    </label>
                    <textarea
                        id="conditionReport"
                        name="conditionReport"
                        rows={3}
                        className="input"
                    />
                </div>

                {/* Storage Environment */}
                <div>
                    <label htmlFor="storageEnv" className="label">
                        Storage Environment
                    </label>
                    <select
                        id="storageEnv"
                        name="storageEnv"
                        className="input"
                    >
                        <option value="">Select an environment</option>
                        <option value="CLIMATE_CONTROLLED">Climate Controlled</option>
                        <option value="STANDARD">Standard</option>
                        <option value="OTHER">Other</option>
                    </select>
                </div>

                {/* Images */}
                <div>
                    <label htmlFor="images" className="label">
                        Upload Images
                    </label>
                    <input
                        type="file"
                        name="images"
                        id="images"
                        multiple
                        accept="image/*"
                        className="block w-full text-sm text-text-secondary file:mr-4 file:py-2 file:px-4 file:rounded-sm file:border-0 file:text-sm file:font-semibold file:bg-accent-gold/20 file:text-accent-gold hover:file:bg-accent-gold/30 file:cursor-pointer"
                    />
                    <p className="mt-1 text-xs text-text-muted">PNG, JPG, max 5MB</p>
                </div>

                {/* Documents */}
                <div>
                    <label htmlFor="documents" className="label">
                        Supporting Documents
                    </label>
                    <input
                        type="file"
                        name="documents"
                        id="documents"
                        multiple
                        className="block w-full text-sm text-text-secondary file:mr-4 file:py-2 file:px-4 file:rounded-sm file:border-0 file:text-sm file:font-semibold file:bg-accent-gold/20 file:text-accent-gold hover:file:bg-accent-gold/30 file:cursor-pointer"
                    />
                    <p className="mt-1 text-xs text-text-muted">PDF, DOC, etc.</p>
                </div>

                {state?.message && (
                    <div className={`p-4 rounded-sm border ${state.message.includes('Error') || state.message.includes('Failed') ? 'bg-status-error/10 border-status-error/20 text-status-error' : 'bg-status-success/10 border-status-success/20 text-status-success'}`}>
                        {state.message}
                    </div>
                )}

                <div className="flex items-center justify-end gap-6 pt-4 border-t border-border-medium">
                    <Link href="/dashboard/seller" className="btn-secondary">
                        Cancel
                    </Link>
                    <button
                        type="submit"
                        disabled={isPending}
                        className="btn-primary"
                    >
                        {isPending ? 'Uploading...' : 'Submit Artifact'}
                    </button>
                </div>
            </form>
        </div>
    )
}
