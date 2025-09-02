"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Car, Cog, Palette, RefreshCw, AlertCircle, CheckCircle, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"

interface ApiResponse {
  data: any[]
}

interface VehicleData {
  makes: number
  models: number
  variants: number
}

interface LoadingState {
  makes: boolean
  models: boolean
  variants: boolean
}

interface ApiStatus {
  makes: "success" | "error" | "loading"
  models: "success" | "error" | "loading"
  variants: "success" | "error" | "loading"
}

export default function VehicleDashboard() {
  const [vehicleData, setVehicleData] = useState<VehicleData>({
    makes: 0,
    models: 0,
    variants: 0,
  })

  const [loading, setLoading] = useState<LoadingState>({
    makes: true,
    models: true,
    variants: true,
  })

  const [apiStatus, setApiStatus] = useState<ApiStatus>({
    makes: "loading",
    models: "loading",
    variants: "loading",
  })

  const [error, setError] = useState<string | null>(null)

  const fetchVehicleData = async () => {
    setLoading({ makes: true, models: true, variants: true })
    setApiStatus({ makes: "loading", models: "loading", variants: "loading" })
    setError(null)

    const endpoints = [
      { name: "makes", url: "https://whitebook-engine.kuala.io/get-vehicle-makes" },
      { name: "models", url: "https://whitebook-engine.kuala.io/model" },
      { name: "variants", url: "https://whitebook-engine.kuala.io/get-vehicle-variants/24" },
    ]

    const results = { makes: 0, models: 0, variants: 0 }
    const statuses = { makes: "error" as const, models: "error" as const, variants: "error" as const }

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(endpoint.url, {
          method: "GET",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        })

        if (response.ok) {
          const data: ApiResponse = await response.json()
          results[endpoint.name as keyof VehicleData] = data.data?.length || 0
          statuses[endpoint.name as keyof ApiStatus] = "success"
        } else {
          // Handle non-200 responses gracefully
          statuses[endpoint.name as keyof ApiStatus] = "error"
        }
      } catch (err) {
        statuses[endpoint.name as keyof ApiStatus] = "error"
      }

      // Update loading state for this specific endpoint
      setLoading((prev) => ({ ...prev, [endpoint.name]: false }))
      setApiStatus((prev) => ({ ...prev, [endpoint.name]: statuses[endpoint.name as keyof ApiStatus] }))
    }

    setVehicleData(results)

    const failedEndpoints = Object.entries(statuses).filter(([_, status]) => status === "error")
    if (failedEndpoints.length > 0) {
      setError(`${failedEndpoints.length} of 3 API endpoints are currently unavailable`)
    }
  }

  useEffect(() => {
    fetchVehicleData()
  }, [])

  const cardData = [
    {
      title: "Vehicle Makes",
      description: "Total number of vehicle manufacturers",
      count: vehicleData.makes,
      icon: Car,
      loading: loading.makes,
      status: apiStatus.makes,
      gradient: "from-blue-500 to-cyan-500",
      bgGradient: "from-blue-50 to-cyan-50 dark:from-blue-950 dark:to-cyan-950",
      shadowColor: "shadow-blue-500/20",
    },
    {
      title: "Vehicle Models",
      description: "Total number of vehicle models",
      count: vehicleData.models,
      icon: Cog,
      loading: loading.models,
      status: apiStatus.models,
      gradient: "from-emerald-500 to-teal-500",
      bgGradient: "from-emerald-50 to-teal-50 dark:from-emerald-950 dark:to-teal-950",
      shadowColor: "shadow-emerald-500/20",
    },
    {
      title: "Vehicle Variants",
      description: "Total number of vehicle variants",
      count: vehicleData.variants,
      icon: Palette,
      loading: loading.variants,
      status: apiStatus.variants,
      gradient: "from-violet-500 to-purple-500",
      bgGradient: "from-violet-50 to-purple-50 dark:from-violet-950 dark:to-purple-950",
      shadowColor: "shadow-violet-500/20",
    },
  ]

  const getStatusIcon = (status: "success" | "error" | "loading") => {
    switch (status) {
      case "success":
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case "error":
        return <XCircle className="w-4 h-4 text-red-500" />
      case "loading":
        return <RefreshCw className="w-4 h-4 animate-spin text-blue-500" />
    }
  }

  const getStatusBadge = (status: "success" | "error" | "loading") => {
    switch (status) {
      case "success":
        return <Badge className="bg-green-100 text-green-700 border-green-200">Connected</Badge>
      case "error":
        return (
          <Badge variant="destructive" className="bg-red-100 text-red-700 border-red-200">
            Unavailable
          </Badge>
        )
      case "loading":
        return (
          <Badge variant="secondary" className="animate-pulse">
            Loading...
          </Badge>
        )
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 dark:from-slate-950 dark:via-slate-900 dark:to-blue-950">
      <div className="absolute inset-0 bg-grid-slate-100 dark:bg-grid-slate-800 bg-[size:32px_32px] opacity-30"></div>
      <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-transparent to-violet-500/5"></div>

      <div className="relative container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-3 mb-6">
            <div className="p-3 rounded-2xl bg-gradient-to-br from-blue-500 to-violet-600 shadow-lg shadow-blue-500/25">
              <Car className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-6xl font-bold bg-gradient-to-r from-blue-600 via-violet-600 to-blue-600 bg-clip-text text-transparent">
              Vehicle Data Dashboard
            </h1>
          </div>
          <p className="text-muted-foreground text-xl max-w-3xl mx-auto leading-relaxed mb-8">
            Kuala.io Software Engineer Internship Challenge - Real-time vehicle data visualization
          </p>
          <Button
            onClick={fetchVehicleData}
            size="lg"
            className="bg-gradient-to-r from-blue-500 to-violet-600 hover:from-blue-600 hover:to-violet-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            disabled={loading.makes || loading.models || loading.variants}
          >
            <RefreshCw
              className={`w-5 h-5 mr-2 ${loading.makes || loading.models || loading.variants ? "animate-spin" : ""}`}
            />
            Refresh Data
          </Button>
        </div>

        {error && (
          <div className="bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-950/50 dark:to-orange-950/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 px-8 py-6 rounded-2xl mb-12 text-center max-w-3xl mx-auto backdrop-blur-sm shadow-lg">
            <div className="flex items-center justify-center gap-3 mb-3">
              <AlertCircle className="w-6 h-6" />
              <span className="font-semibold text-lg">API Status Notice</span>
            </div>
            <p className="text-base">{error}</p>
            <p className="text-sm mt-2 opacity-75">
              Some endpoints may be temporarily unavailable or require authentication
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 max-w-7xl mx-auto">
          {cardData.map((card, index) => {
            const Icon = card.icon
            return (
              <Card
                key={index}
                className={`relative overflow-hidden hover:shadow-2xl transition-all duration-700 transform hover:-translate-y-3 bg-gradient-to-br ${card.bgGradient} border-0 shadow-xl ${card.shadowColor} hover:shadow-2xl`}
                style={{
                  animationDelay: `${index * 150}ms`,
                  animation: "fadeInUp 0.8s ease-out forwards",
                }}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${card.gradient} opacity-10`}></div>
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-white/20 to-transparent rounded-full -translate-y-16 translate-x-16"></div>

                <CardHeader className="pb-6 relative z-10">
                  <div className="flex items-center justify-between mb-6">
                    <div
                      className={`p-4 rounded-2xl bg-gradient-to-br ${card.gradient} text-white shadow-lg shadow-black/10 transform transition-transform hover:scale-110`}
                    >
                      <Icon className="w-8 h-8" />
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(card.status)}
                      {getStatusBadge(card.status)}
                    </div>
                  </div>
                  <CardTitle className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">
                    {card.title}
                  </CardTitle>
                  <CardDescription className="text-slate-600 dark:text-slate-300 text-base leading-relaxed">
                    {card.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="relative z-10">
                  <div className="mb-4">
                    {card.loading ? (
                      <div className="animate-pulse bg-gradient-to-r from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-600 h-12 w-24 rounded-xl"></div>
                    ) : (
                      <span
                        className={`text-5xl font-bold bg-gradient-to-br ${card.gradient} bg-clip-text text-transparent tabular-nums`}
                      >
                        {card.count.toLocaleString()}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
                    {card.loading
                      ? "Fetching data..."
                      : card.status === "error"
                        ? "Endpoint unavailable"
                        : "Successfully loaded"}
                  </p>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <div className="text-center mt-20 space-y-4">
          <div className="inline-flex items-center gap-4 bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm px-8 py-4 rounded-2xl shadow-lg">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>
              <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                {Object.values(apiStatus).filter((status) => status === "success").length}/3 APIs Connected
              </span>
            </div>
          </div>
          <p className="text-slate-600 dark:text-slate-300 font-medium text-lg">
            Built with Next.js, TypeScript, and Tailwind CSS for Kuala.io
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Demonstrating modern web development practices and API integration
          </p>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  )
}





