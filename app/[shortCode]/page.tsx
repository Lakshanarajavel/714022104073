"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ExternalLink, AlertCircle, Clock } from "lucide-react"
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

export default function RedirectPage() {
  const params = useParams()
  const router = useRouter()
  const [url, setUrl] = useState<ShortenedUrl | null>(null)
  const [isExpired, setIsExpired] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [countdown, setCountdown] = useState(5)

  useEffect(() => {
    const shortCode = params.shortCode as string
    const savedUrls = localStorage.getItem("shortenedUrls")

    if (savedUrls) {
      const parsedUrls: ShortenedUrl[] = JSON.parse(savedUrls).map((url: any) => ({
        ...url,
        createdAt: new Date(url.createdAt),
        expiresAt: new Date(url.expiresAt),
      }))

      const foundUrl = parsedUrls.find((u) => u.shortCode === shortCode)

      if (foundUrl) {
        const now = new Date()
        if (now > foundUrl.expiresAt) {
          setIsExpired(true)
          setUrl(foundUrl)
          setIsLoading(false)
        } else {
          // Update click count
          const updatedUrls = parsedUrls.map((u) => (u.shortCode === shortCode ? { ...u, clicks: u.clicks + 1 } : u))
          localStorage.setItem("shortenedUrls", JSON.stringify(updatedUrls))

          setUrl(foundUrl)
          setIsLoading(false)

          // Start countdown for redirect
          const timer = setInterval(() => {
            setCountdown((prev) => {
              if (prev <= 1) {
                clearInterval(timer)
                window.location.href = foundUrl.originalUrl
                return 0
              }
              return prev - 1
            })
          }, 1000)

          return () => clearInterval(timer)
        }
      } else {
        setIsLoading(false)
      }
    } else {
      setIsLoading(false)
    }
  }, [params.shortCode])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading...</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!url) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center space-y-4">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto" />
            <h1 className="text-xl font-bold text-gray-900">URL Not Found</h1>
            <p className="text-gray-600">
              The shortened URL you're looking for doesn't exist or may have been removed.
            </p>
            <Button asChild className="w-full">
              <Link href="/">Create New Short URL</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (isExpired) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center space-y-4">
            <Clock className="h-12 w-12 text-orange-500 mx-auto" />
            <h1 className="text-xl font-bold text-gray-900">URL Expired</h1>
            <p className="text-gray-600">This shortened URL has expired and is no longer valid.</p>
            <div className="bg-gray-50 p-4 rounded-lg text-left">
              <p className="text-sm text-gray-600 break-all">
                <strong>Original URL:</strong> {url.originalUrl}
              </p>
              <p className="text-xs text-gray-500 mt-2">Expired on: {url.expiresAt.toLocaleString()}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" asChild className="flex-1 bg-transparent">
                <Link href="/">Create New URL</Link>
              </Button>
              <Button onClick={() => window.open(url.originalUrl, "_blank")} className="flex-1">
                <ExternalLink className="h-4 w-4 mr-2" />
                Visit Original
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardContent className="p-8 text-center space-y-4">
          <ExternalLink className="h-12 w-12 text-green-500 mx-auto" />
          <h1 className="text-xl font-bold text-gray-900">Redirecting...</h1>
          <p className="text-gray-600">
            You will be redirected to your destination in <strong>{countdown}</strong> seconds.
          </p>

          <div className="bg-gray-50 p-4 rounded-lg text-left">
            <p className="text-sm text-gray-600 break-all">
              <strong>Destination:</strong> {url.originalUrl}
            </p>
            <p className="text-xs text-gray-500 mt-2">
              Short URL: {url.shortUrl} • Clicks: {url.clicks + 1}
            </p>
          </div>

          <div className="flex gap-2">
            <Button onClick={() => (window.location.href = url.originalUrl)} className="flex-1">
              Go Now
            </Button>
            <Button variant="outline" asChild className="flex-1 bg-transparent">
              <Link href="/">Cancel</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
