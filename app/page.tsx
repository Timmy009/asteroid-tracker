import { AsteroidTracker } from "@/components/asteroid-tracker"

export default function Home() {
  return (
    <main className="min-h-screen bg-background p-4">
      <div className="container mx-auto max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent mb-4 animate-in fade-in-0 duration-1000">
            🌌 Mini Asteroid Tracker
          </h1>
          <p className="text-lg text-muted-foreground animate-in fade-in-0 slide-in-from-bottom-4 duration-1000 delay-300">
            Near-Earth asteroids approaching today via NASA NeoWs API
          </p>
        </div>
        <AsteroidTracker />
      </div>
    </main>
  )
}
