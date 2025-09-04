"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, ExternalLink, Copy, BarChart3, Clock, TrendingUp, LinkIcon } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"

interface ShortenedUrl {
  id: string
  originalUrl: string
  shortCode: string
  shortUrl: string
  createdAt: Date
  expiresAt: Date
  clicks: number
  customCode?: string
}

export default function StatisticsPage() {
  const [urls, setUrls] = useState<ShortenedUrl[]>([])
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "clicks">("newest")
  const { toast } = useToast()

  useEffect(() => {
    const savedUrls = localStorage.getItem("shortenedUrls")
    if (savedUrls) {
      const parsedUrls = JSON.parse(savedUrls).map((url: any) => ({
        ...url,
        createdAt: new Date(url.createdAt),
        expiresAt: new Date(url.expiresAt),
      }))
      setUrls(parsedUrls)
    }
  }, [])

  const sortedUrls = [...urls].sort((a, b) => {
    switch (sortBy) {
      case "newest":
        return b.createdAt.getTime() - a.createdAt.getTime()
      case "oldest":
        return a.createdAt.getTime() - b.createdAt.getTime()
      case "clicks":
        return b.clicks - a.clicks
      default:
        return 0
    }
  })

  const totalClicks = urls.reduce((sum, url) => sum + url.clicks, 0)
  const activeUrls = urls.filter((url) => new Date() <= url.expiresAt)
  const expiredUrls = urls.filter((url) => new Date() > url.expiresAt)

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast({
        title: "Copied to clipboard!",
        description: "The shortened URL has been copied to your clipboard.",
      })
    } catch {
      toast({
        title: "Copy failed",
        description: "Please copy the URL manually.",
        variant: "destructive",
      })
    }
  }

  const isExpired = (expiresAt: Date): boolean => {
    return new Date() > expiresAt
  }

  const formatTimeRemaining = (expiresAt: Date): string => {
    const now = new Date()
    const diff = expiresAt.getTime() - now.getTime()

    if (diff <= 0) return "Expired"

    const minutes = Math.floor(diff / (1000 * 60))
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)

    if (days > 0) {
      return `${days}d ${hours % 24}h remaining`
    } else if (hours > 0) {
      return `${hours}h ${minutes % 60}m remaining`
    }
    return `${minutes}m remaining`
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between py-6">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <BarChart3 className="h-8 w-8" />
              URL Statistics
            </h1>
            <p className="text-gray-600">Comprehensive analytics for your shortened URLs</p>
          </div>
          <Button variant="outline" asChild>
            <Link href="/" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Shortener
            </Link>
          </Button>
        </div>

        {/* Statistics Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total URLs</p>
                  <p className="text-2xl font-bold text-gray-900">{urls.length}</p>
                </div>
                <LinkIcon className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Active URLs</p>
                  <p className="text-2xl font-bold text-green-600">{activeUrls.length}</p>
                </div>
                <Clock className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Expired URLs</p>
                  <p className="text-2xl font-bold text-red-600">{expiredUrls.length}</p>
                </div>
                <Clock className="h-8 w-8 text-red-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Clicks</p>
                  <p className="text-2xl font-bold text-purple-600">{totalClicks}</p>
                </div>
                <TrendingUp className="h-8 w-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sorting Controls */}
        {urls.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Sort URLs</CardTitle>
              <CardDescription>Choose how to organize your shortened URLs</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Button
                  variant={sortBy === "newest" ? "default" : "outline"}
                  onClick={() => setSortBy("newest")}
                  size="sm"
                >
                  Newest First
                </Button>
                <Button
                  variant={sortBy === "oldest" ? "default" : "outline"}
                  onClick={() => setSortBy("oldest")}
                  size="sm"
                >
                  Oldest First
                </Button>
                <Button
                  variant={sortBy === "clicks" ? "default" : "outline"}
                  onClick={() => setSortBy("clicks")}
                  size="sm"
                >
                  Most Clicks
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* URLs List */}
        {urls.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No URLs Created Yet</h3>
              <p className="text-gray-600 mb-4">Start by creating your first shortened URL to see statistics here.</p>
              <Button asChild>
                <Link href="/">Create Your First URL</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>All Shortened URLs ({urls.length})</CardTitle>
              <CardDescription>
                Detailed view of all your shortened URLs with click statistics and expiry information
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {sortedUrls.map((url, index) => (
                <div key={url.id} className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant={isExpired(url.expiresAt) ? "destructive" : "default"}>
                          {isExpired(url.expiresAt) ? "Expired" : "Active"}
                        </Badge>
                        {url.customCode && <Badge variant="secondary">Custom Code</Badge>}
                        <Badge variant="outline" className="flex items-center gap-1">
                          <TrendingUp className="h-3 w-3" />
                          {url.clicks} clicks
                        </Badge>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-gray-700">Original URL:</span>
                          <span className="text-sm text-gray-600 break-all">{url.originalUrl}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-gray-700">Short URL:</span>
                          <span className="text-sm font-mono text-blue-600 break-all">{url.shortUrl}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-gray-700">Short Code:</span>
                          <span className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">{url.shortCode}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-gray-500">
                        <div>
                          <span className="font-medium">Created:</span>
                          <br />
                          {url.createdAt.toLocaleString()}
                        </div>
                        <div>
                          <span className="font-medium">Expires:</span>
                          <br />
                          {url.expiresAt.toLocaleString()}
                        </div>
                        <div>
                          <span className="font-medium">Status:</span>
                          <br />
                          <span className={isExpired(url.expiresAt) ? "text-red-600" : "text-green-600"}>
                            {formatTimeRemaining(url.expiresAt)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => copyToClipboard(url.shortUrl)}
                        title="Copy short URL"
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => window.open(url.originalUrl, "_blank")}
                        title="Open original URL"
                      >
                        <ExternalLink className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Footer */}
        <div className="text-center py-6">
          <p className="text-sm text-gray-500">Powered by Afford Medical Technologies • Advanced URL Analytics</p>
        </div>
      </div>
    </div>
  )
}
