export default function OfflinePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-zinc-950 px-6 text-center text-white">
      <h1 className="text-2xl font-semibold">You’re offline</h1>
      <p className="max-w-sm text-zinc-300">Reconnect to the internet and try again.</p>
    </main>
  );
}
