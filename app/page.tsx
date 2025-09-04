"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Copy,
  ExternalLink,
  BarChart3,
  AlertCircle,
  CheckCircle2,
  Clock,
  Link2,
  Zap,
  Shield,
  TrendingUp,
} from "lucide-react"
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

export default function URLShortenerPage() {
  const [urls, setUrls] = useState<ShortenedUrl[]>([])
  const [currentUrl, setCurrentUrl] = useState("")
  const [customCode, setCustomCode] = useState("")
  const [validityPeriod, setValidityPeriod] = useState(30)
  const [errors, setErrors] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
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

  useEffect(() => {
    localStorage.setItem("shortenedUrls", JSON.stringify(urls))
  }, [urls])

  const validateUrl = (url: string): boolean => {
    try {
      const urlPattern = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/
      return urlPattern.test(url)
    } catch {
      return false
    }
  }

  const validateCustomCode = (code: string): boolean => {
    if (!code) return true
    const codePattern = /^[a-zA-Z0-9_-]{3,20}$/
    return codePattern.test(code)
  }

  const generateShortCode = (): string => {
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
    let result = ""
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return result
  }

  const isCodeUnique = (code: string): boolean => {
    return !urls.some((url) => url.shortCode === code)
  }

  const handleShortenUrl = async () => {
    setIsLoading(true)
    const newErrors: string[] = []

    if (!currentUrl.trim()) {
      newErrors.push("Please enter a URL to shorten")
    } else if (!validateUrl(currentUrl)) {
      newErrors.push("Please enter a valid URL format")
    }

    if (customCode && !validateCustomCode(customCode)) {
      newErrors.push("Custom shortcode must be 3-20 characters (letters, numbers, hyphens, underscores only)")
    }

    if (customCode && !isCodeUnique(customCode)) {
      newErrors.push("This custom shortcode is already in use")
    }

    if (urls.length >= 5) {
      newErrors.push("Maximum of 5 URLs can be shortened concurrently")
    }

    if (validityPeriod < 1 || validityPeriod > 1440) {
      newErrors.push("Validity period must be between 1 and 1440 minutes")
    }

    setErrors(newErrors)

    if (newErrors.length > 0) {
      setIsLoading(false)
      return
    }

    const shortCode = customCode || generateShortCode()
    const now = new Date()
    const expiresAt = new Date(now.getTime() + validityPeriod * 60 * 1000)

    const newShortenedUrl: ShortenedUrl = {
      id: Date.now().toString(),
      originalUrl: currentUrl.startsWith("http") ? currentUrl : `https://${currentUrl}`,
      shortCode,
      shortUrl: `${window.location.origin}/${shortCode}`,
      createdAt: now,
      expiresAt,
      clicks: 0,
      customCode: customCode || undefined,
    }

    setUrls((prev) => [...prev, newShortenedUrl])
    setCurrentUrl("")
    setCustomCode("")
    setValidityPeriod(30)
    setErrors([])
    setIsLoading(false)

    toast({
      title: "URL Shortened Successfully!",
      description: "Your shortened URL has been created and is ready to use.",
    })
  }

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

  const removeUrl = (id: string) => {
    setUrls((prev) => prev.filter((url) => url.id !== id))
    toast({
      title: "URL Removed",
      description: "The shortened URL has been removed from your list.",
    })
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

    if (hours > 0) {
      return `${hours}h ${minutes % 60}m remaining`
    }
    return `${minutes}m remaining`
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-primary/5">
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-transparent to-accent/10" />
        <div className="relative max-w-6xl mx-auto px-4 py-16">
          <div className="text-center space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full text-primary font-medium text-sm animate-pulse-glow">
              <Zap className="h-4 w-4" />
              Enterprise-Grade URL Shortening
            </div>

            <div className="space-y-4">
              <h1 className="text-6xl font-bold bg-gradient-to-r from-foreground via-primary to-accent bg-clip-text text-transparent leading-tight">
                Transform Long URLs Into
                <br />
                <span className="text-primary">Powerful Short Links</span>
              </h1>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                Create branded, trackable short links with advanced analytics. Perfect for marketing campaigns, social
                media, and professional communications.
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-6 pt-8">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Shield className="h-5 w-5 text-primary" />
                <span>Secure & Reliable</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <TrendingUp className="h-5 w-5 text-accent" />
                <span>Real-time Analytics</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Link2 className="h-5 w-5 text-primary" />
                <span>Custom Shortcodes</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 pb-16 space-y-8">
        <Card className="shadow-2xl border-0 bg-card/80 backdrop-blur-sm hover:shadow-3xl transition-all duration-300">
          <CardHeader className="pb-6">
            <CardTitle className="flex items-center gap-3 text-2xl">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Link2 className="h-6 w-6 text-primary" />
              </div>
              Create Your Short Link
            </CardTitle>
            <CardDescription className="text-base">
              Transform any URL into a powerful, trackable short link with custom branding options
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {errors.length > 0 && (
              <Alert variant="destructive" className="border-destructive/20 bg-destructive/5">
                <AlertCircle className="h-5 w-5" />
                <AlertDescription>
                  <ul className="list-disc list-inside space-y-1">
                    {errors.map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
                  </ul>
                </AlertDescription>
              </Alert>
            )}

            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-3">
                <Label htmlFor="url" className="text-base font-medium">
                  Original URL *
                </Label>
                <Input
                  id="url"
                  type="url"
                  placeholder="https://example.com/your-very-long-url-here"
                  value={currentUrl}
                  onChange={(e) => setCurrentUrl(e.target.value)}
                  className="h-12 text-base bg-background/50 border-border/50 focus:border-primary/50 focus:bg-background transition-all"
                />
              </div>

              <div className="space-y-3">
                <Label htmlFor="customCode" className="text-base font-medium">
                  Custom Shortcode
                </Label>
                <Input
                  id="customCode"
                  placeholder="my-brand-link"
                  value={customCode}
                  onChange={(e) => setCustomCode(e.target.value)}
                  className="h-12 text-base bg-background/50 border-border/50 focus:border-primary/50 focus:bg-background transition-all"
                />
                <p className="text-sm text-muted-foreground">
                  Optional: 3-20 characters (letters, numbers, hyphens, underscores)
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <Label htmlFor="validity" className="text-base font-medium">
                Validity Period (Minutes)
              </Label>
              <Input
                id="validity"
                type="number"
                min="1"
                max="1440"
                value={validityPeriod}
                onChange={(e) => setValidityPeriod(Number.parseInt(e.target.value) || 30)}
                className="h-12 text-base bg-background/50 border-border/50 focus:border-primary/50 focus:bg-background transition-all max-w-xs"
              />
              <p className="text-sm text-muted-foreground">Default: 30 minutes • Maximum: 1440 minutes (24 hours)</p>
            </div>

            <div className="flex gap-4 pt-4">
              <Button
                onClick={handleShortenUrl}
                disabled={isLoading || urls.length >= 5}
                className="flex-1 h-12 text-base font-medium bg-primary hover:bg-primary/90 shadow-lg hover:shadow-xl transition-all duration-200"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-primary-foreground border-t-transparent mr-2" />
                    Creating Link...
                  </>
                ) : (
                  <>
                    <Zap className="h-4 w-4 mr-2" />
                    Create Short Link
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                asChild
                className="h-12 px-6 border-primary/20 hover:bg-primary/5 bg-transparent"
              >
                <Link href="/stats" className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4" />
                  Analytics
                </Link>
              </Button>
            </div>

            {urls.length >= 4 && (
              <Alert className="border-accent/20 bg-accent/5">
                <AlertCircle className="h-5 w-5 text-accent" />
                <AlertDescription className="text-accent-foreground">
                  {urls.length === 5
                    ? "Maximum limit reached. Remove a URL to create new ones."
                    : `You can create ${5 - urls.length} more shortened URL(s).`}
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {urls.length > 0 && (
          <Card className="shadow-2xl border-0 bg-card/80 backdrop-blur-sm">
            <CardHeader className="pb-6">
              <CardTitle className="flex items-center gap-3 text-xl">
                <div className="p-2 bg-accent/10 rounded-lg">
                  <CheckCircle2 className="h-5 w-5 text-accent" />
                </div>
                Your Shortened URLs
                <Badge variant="secondary" className="ml-auto bg-primary/10 text-primary border-primary/20">
                  {urls.length}/5
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {urls.map((url, index) => (
                <div key={url.id} className="space-y-4">
                  <div className="p-6 rounded-xl bg-gradient-to-r from-background to-muted/30 border border-border/50 hover:border-primary/20 transition-all duration-200">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 space-y-3">
                        <div className="flex items-center gap-3 flex-wrap">
                          <Badge
                            variant={isExpired(url.expiresAt) ? "destructive" : "default"}
                            className={isExpired(url.expiresAt) ? "" : "bg-accent/10 text-accent border-accent/20"}
                          >
                            {isExpired(url.expiresAt) ? "Expired" : "Active"}
                          </Badge>
                          {url.customCode && (
                            <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">
                              Custom Code
                            </Badge>
                          )}
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {formatTimeRemaining(url.expiresAt)}
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div className="p-3 bg-background/50 rounded-lg border border-border/30 hover:border-primary/20 transition-all duration-200">
                            <p className="text-xs text-muted-foreground mb-1 font-medium">ORIGINAL URL</p>
                            <p className="text-sm break-all text-foreground">{url.originalUrl}</p>
                          </div>
                          <div className="p-3 bg-primary/5 rounded-lg border border-primary/20 hover:border-accent/20 transition-all duration-200">
                            <p className="text-xs text-primary mb-1 font-medium">SHORTENED URL</p>
                            <p className="text-sm font-mono break-all text-primary font-medium">{url.shortUrl}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span>Created: {url.createdAt.toLocaleString()}</span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <TrendingUp className="h-3 w-3" />
                            {url.clicks} clicks
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => copyToClipboard(url.shortUrl)}
                          className="hover:bg-primary/5 hover:border-primary/30"
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => window.open(url.originalUrl, "_blank")}
                          className="hover:bg-accent/5 hover:border-accent/30"
                        >
                          <ExternalLink className="h-3 w-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => removeUrl(url.id)}
                          className="hover:bg-destructive/90"
                        >
                          Remove
                        </Button>
                      </div>
                    </div>
                  </div>
                  {index < urls.length - 1 && <Separator className="opacity-30" />}
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        <div className="text-center py-8">
          <div className="inline-flex items-center gap-2 px-6 py-3 bg-card/50 rounded-full border border-border/30">
            <Shield className="h-4 w-4 text-primary" />
            <span className="text-sm text-muted-foreground">
              Powered by <span className="font-medium text-foreground">Afford Medical Technologies</span> • Secure &
              Reliable URL Shortening
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
