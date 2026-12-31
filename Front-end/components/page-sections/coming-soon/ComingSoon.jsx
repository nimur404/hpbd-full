import Link from "next/link";
import {
    IconArrowLeft,
    IconClock,
    IconHeartHandshake,
    IconHome,
} from "@tabler/icons-react";

export default function ComingSoon() {
    return (
        <main className="min-h-screen bg-white">
            <div className="container flex min-h-screen items-center justify-center">
                <div className="w-full max-w-2xl text-center">
                    {/* Icon */}
                    <div className="mx-auto flex h-16 w-16 items-center justify-center bg-primary/10 text-primary">
                        <IconClock size={32} stroke={1.6} />
                    </div>

                    {/* Brand */}
                    <div className="mt-8 flex items-center justify-center gap-2">
                        <IconHeartHandshake
                            size={20}
                            stroke={1.8}
                            className="text-primary"
                        />

                        <span className="font-semibold tracking-[0.08em] text-slate-900">
                            HPBD
                        </span>
                    </div>

                    {/* Content */}
                    <p className="mt-8 font-medium text-primary">
                        Something new is coming
                    </p>

                    <h1 className="mt-3 text-4xl font-medium tracking-tight text-slate-900 sm:text-5xl">
                        Coming Soon
                    </h1>

                    <p className="mx-auto mt-5 max-w-xl leading-7 text-slate-500">
                        We're working on something that will make it easier to find help,
                        connect with people, and support your community.
                    </p>

                    {/* Progress */}
                    <div className="mx-auto mt-8 max-w-md">
                        <div className="h-1.5 overflow-hidden bg-slate-100">
                            <div className="h-full w-2/3 bg-primary" />
                        </div>

                        <div className="mt-3 flex justify-between text-slate-400">
                            <span>Building</span>
                            <span>Almost there</span>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                        <Link
                            href="/"
                            className="flex h-11 items-center gap-2 bg-primary px-6 font-medium text-white transition hover:bg-primary/90"
                        >
                            <IconHome size={18} stroke={1.8} />
                            Go Home
                        </Link>

                        <Link
                            href="/"
                            className="flex h-11 items-center gap-2 border border-slate-200 px-6 font-medium text-slate-600 transition hover:border-primary hover:text-primary"
                        >
                            <IconArrowLeft size={18} stroke={1.8} />
                            Go Back
                        </Link>
                    </div>

                    {/* Footer message */}
                    <div className="mt-14 border-t border-slate-100 pt-6">
                        <p className="text-slate-400">
                            HelpConnect — Find help quickly. Help someone nearby.
                        </p>
                    </div>
                </div>
            </div>
        </main>
    );
}