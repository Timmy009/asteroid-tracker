"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, AlertTriangle, Filter, Zap, Calendar, Ruler } from "lucide-react"

interface Asteroid {
  id: string
  name: string
  estimated_diameter: {
    meters: {
      estimated_diameter_min: number
      estimated_diameter_max: number
    }
  }
  is_potentially_hazardous_asteroid: boolean
  close_approach_data: Array<{
    close_approach_date_full: string
  }>
}

interface NeoWsResponse {
  near_earth_objects: {
    [date: string]: Asteroid[]
  }
}

export function AsteroidTracker() {
  const [asteroids, setAsteroids] = useState<Asteroid[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showOnlyHazardous, setShowOnlyHazardous] = useState(false)

  useEffect(() => {
    const fetchAsteroids = async () => {
      try {
        setLoading(true)
        setError(null)

        // Get today's date in YYYY-MM-DD format
        const today = new Date().toISOString().split("T")[0]

        const response = await fetch(
          `https://api.nasa.gov/neo/rest/v1/feed?start_date=${today}&end_date=${today}&api_key=DEMO_KEY`,
        )

        if (!response.ok) {
          throw new Error(`API request failed: ${response.status} ${response.statusText}`)
        }

        const data: NeoWsResponse = await response.json()

        // Extract asteroids from today's date
        const todayAsteroids = data.near_earth_objects[today] || []
        setAsteroids(todayAsteroids)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch asteroid data")
      } finally {
        setLoading(false)
      }
    }

    fetchAsteroids()
  }, [])

  const filteredAsteroids = showOnlyHazardous
    ? asteroids.filter((asteroid) => asteroid.is_potentially_hazardous_asteroid)
    : asteroids

  const hazardousCount = asteroids.filter((a) => a.is_potentially_hazardous_asteroid).length

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center animate-in fade-in-0 duration-500">
          <div className="relative">
            <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-primary" />
            <div className="absolute inset-0 h-12 w-12 mx-auto animate-ping rounded-full bg-primary/20"></div>
          </div>
          <p className="text-muted-foreground animate-pulse">Scanning the cosmos for asteroids...</p>
          <div className="flex justify-center mt-4 space-x-1">
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></div>
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive" className="animate-in fade-in-0 slide-in-from-top-4 duration-500">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          <strong>Houston, we have a problem!</strong> {error}. Please try again later.
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card className="animate-in fade-in-0 slide-in-from-left-4 duration-500">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-primary">{asteroids.length}</div>
            <div className="text-sm text-muted-foreground">Total Asteroids</div>
          </CardContent>
        </Card>

        <Card className="animate-in fade-in-0 slide-in-from-bottom-4 duration-500 delay-100">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-destructive">{hazardousCount}</div>
            <div className="text-sm text-muted-foreground">Potentially Hazardous</div>
          </CardContent>
        </Card>

        <Card className="animate-in fade-in-0 slide-in-from-right-4 duration-500 delay-200">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600">{asteroids.length - hazardousCount}</div>
            <div className="text-sm text-muted-foreground">Safe Asteroids</div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 animate-in fade-in-0 duration-500 delay-300">
        <div className="text-sm text-muted-foreground">
          Monitoring <strong className="text-primary">{asteroids.length}</strong> space rocks today
          {hazardousCount > 0 && (
            <span className="ml-2">
              • <strong className="text-destructive animate-pulse">{hazardousCount}</strong> require attention ⚠️
            </span>
          )}
        </div>

        <Button
          variant={showOnlyHazardous ? "default" : "outline"}
          size="sm"
          onClick={() => setShowOnlyHazardous(!showOnlyHazardous)}
          className="flex items-center gap-2 transition-all hover:scale-105"
        >
          <Filter className="h-4 w-4" />
          {showOnlyHazardous ? "Show All" : "Hazardous Only"}
          {showOnlyHazardous && <Zap className="h-3 w-3" />}
        </Button>
      </div>

      {filteredAsteroids.length === 0 ? (
        <Card className="animate-in fade-in-0 zoom-in-95 duration-500">
          <CardContent className="py-16 text-center">
            <div className="text-6xl mb-4">🎉</div>
            <p className="text-lg text-muted-foreground mb-2">
              {showOnlyHazardous
                ? "All clear! No potentially hazardous asteroids detected today."
                : "No asteroids found for today."}
            </p>
            <p className="text-sm text-muted-foreground">
              {showOnlyHazardous ? "Earth is safe for now!" : "Check back tomorrow for new discoveries."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredAsteroids.map((asteroid, index) => (
            <Card
              key={asteroid.id}
              className={`group transition-all duration-300 hover:shadow-lg hover:scale-[1.02] animate-in fade-in-0 slide-in-from-bottom-4 ${
                asteroid.is_potentially_hazardous_asteroid
                  ? "border-destructive/50 bg-gradient-to-r from-destructive/5 to-destructive/10 hover:shadow-destructive/20"
                  : "hover:shadow-primary/10"
              }`}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <CardHeader className="pb-3">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-2">
                  <CardTitle className="text-lg font-semibold flex items-center gap-2 group-hover:text-primary transition-colors">
                    <span className="truncate">{asteroid.name}</span>
                    {asteroid.is_potentially_hazardous_asteroid && (
                      <AlertTriangle className="h-4 w-4 text-destructive animate-pulse" />
                    )}
                  </CardTitle>
                  <Badge
                    variant={asteroid.is_potentially_hazardous_asteroid ? "destructive" : "secondary"}
                    className="transition-all group-hover:scale-105"
                  >
                    {asteroid.is_potentially_hazardous_asteroid ? "⚠️ Potentially Hazardous" : "✅ Safe"}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 transition-colors group-hover:bg-muted">
                    <Calendar className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                    <div className="min-w-0">
                      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                        Closest Approach
                      </span>
                      <p className="font-mono text-sm mt-1 break-all">
                        {new Date(asteroid.close_approach_data[0]?.close_approach_date_full).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 transition-colors group-hover:bg-muted">
                    <Ruler className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                    <div className="min-w-0">
                      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                        Estimated Diameter
                      </span>
                      <p className="text-sm mt-1">
                        <span className="font-semibold">
                          {Math.round(asteroid.estimated_diameter.meters.estimated_diameter_min)}
                        </span>
                        {" - "}
                        <span className="font-semibold">
                          {Math.round(asteroid.estimated_diameter.meters.estimated_diameter_max)}
                        </span>
                        <span className="text-muted-foreground ml-1">meters</span>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-border/50">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Size comparison:</span>
                    <span>
                      {asteroid.estimated_diameter.meters.estimated_diameter_max > 1000
                        ? "🏢 Skyscraper-sized"
                        : asteroid.estimated_diameter.meters.estimated_diameter_max > 100
                          ? "🏠 House-sized"
                          : "🚗 Car-sized"}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div className="text-center pt-8 border-t border-border/50 animate-in fade-in-0 duration-500 delay-500">
        <p className="text-xs text-muted-foreground mb-4">
          Data provided by NASA's Near Earth Object Web Service (NeoWs) • Last updated:{" "}
          {new Date().toLocaleTimeString()}
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => window.location.reload()}
          className="transition-all hover:scale-105"
        >
          🔄 Refresh Data
        </Button>
      </div>
    </div>
  )
}
