export default function AuthLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen w-full bg-background flex items-center justify-center relative overflow-hidden">
            {/* Premium Auth Background */}
            <div className="absolute inset-0 w-full h-full pointer-events-none z-0">
                <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vh] bg-primary/20 blur-[130px] rounded-full mix-blend-screen animate-pulse duration-1000" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vh] bg-indigo-600/20 blur-[130px] rounded-full mix-blend-screen animate-pulse duration-1000 delay-500" />

                {/* Grid Pattern Overlay */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
            </div>

            <div className="relative z-10 w-full flex items-center justify-center p-4">
                {children}
            </div>
        </div>
    );
}
