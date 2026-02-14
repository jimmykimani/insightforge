'use client';

import { useState } from 'react';
import { Upload as UploadIcon, FileText, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import api from '@/lib/api-client';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth-store';

export default function UploadPage() {
    const [file, setFile] = useState<File | null>(null);
    const [status, setStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
    const [message, setMessage] = useState<string>('');
    const user = useAuthStore((state) => state.user);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setStatus('idle');
        }
    };

    const handleUpload = async () => {
        if (!file) return;

        setStatus('uploading');
        const formData = new FormData();
        formData.append('file', file);

        // In a multi-tenant app, we'd select the organization. 
        // For now, we'll fetch the user's organizations first.
        try {
            const orgsRes = await api.get('/organizations');
            const orgId = orgsRes.data[0]?.id;

            if (!orgId) {
                throw new Error('No organization found for user');
            }

            formData.append('organizationId', orgId);

            const res = await api.post('/uploads', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            setStatus('success');
            setMessage(`Successfully processed ${res.data.rowCount} rows.`);
            setFile(null);
        } catch (err: any) {
            setStatus('error');
            setMessage(err.response?.data?.message || err.message || 'Upload failed');
        }
    };

    return (
        <div className="space-y-8 max-w-4xl mx-auto animate-in fade-in duration-500">
            <div>
                <h1 className="text-3xl font-bold text-foreground mb-2 tracking-tight">Upload Data</h1>
                <p className="text-muted-foreground">Upload your sales CSV or Excel file to start generating insights.</p>
            </div>

            <div className="glass-card p-8 rounded-xl">
                <div
                    className={cn(
                        "border-2 border-dashed rounded-xl p-12 flex flex-col items-center justify-center transition-all duration-300",
                        file ? "border-primary/50 bg-primary/5" : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/30"
                    )}
                >
                    <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mb-6">
                        <UploadIcon className="w-8 h-8 text-muted-foreground" />
                    </div>

                    <input
                        type="file"
                        accept=".csv, .xlsx, .xls"
                        onChange={handleFileChange}
                        className="hidden"
                        id="file-upload"
                    />

                    <label
                        htmlFor="file-upload"
                        className="cursor-pointer text-center"
                    >
                        {file ? (
                            <div className="space-y-2">
                                <p className="text-foreground font-semibold text-lg">{file.name}</p>
                                <p className="text-muted-foreground text-sm">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                <p className="text-foreground font-semibold text-lg">Click to select or drag and drop</p>
                                <p className="text-muted-foreground text-sm">CSV or Excel files, max 10MB</p>
                            </div>
                        )}
                    </label>
                </div>

                {status === 'success' && (
                    <div className="mt-6 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-lg flex items-center gap-3 text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                        <p className="text-sm font-medium">{message}</p>
                    </div>
                )}

                {status === 'error' && (
                    <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-3 text-red-600 dark:text-red-400">
                        <AlertCircle className="w-5 h-5 flex-shrink-0" />
                        <p className="text-sm font-medium">{message}</p>
                    </div>
                )}

                <div className="mt-8 flex justify-end gap-4">
                    <button
                        disabled={!file || status === 'uploading'}
                        onClick={() => setFile(null)}
                        className="px-6 py-2.5 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-0 font-medium"
                    >
                        Cancel
                    </button>
                    <button
                        disabled={!file || status === 'uploading'}
                        onClick={handleUpload}
                        className="px-6 py-2.5 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all duration-300 disabled:opacity-50 flex items-center gap-2"
                    >
                        {status === 'uploading' ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Processing...
                            </>
                        ) : (
                            'Process File'
                        )}
                    </button>
                </div>
            </div>

            <div className="glass-card p-8 rounded-xl">
                <h3 className="text-lg font-semibold text-foreground mb-6">File Requirements</h3>
                <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <div className="flex items-start gap-4">
                            <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs text-primary font-bold shadow-sm">1</div>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                Ensure your file is UTF-8 encoded for best results.
                            </p>
                        </div>
                        <div className="flex items-start gap-4">
                            <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs text-primary font-bold shadow-sm">2</div>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                The first row should contain header names (e.g., date, product, amount).
                            </p>
                        </div>
                    </div>
                    <div className="space-y-4">
                        <div className="flex items-start gap-4">
                            <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs text-primary font-bold shadow-sm">3</div>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                Empty rows will be skipped automatically during processing.
                            </p>
                        </div>
                        <div className="flex items-start gap-4">
                            <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs text-primary font-bold shadow-sm">4</div>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                Maximum file size is 10MB per upload.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
