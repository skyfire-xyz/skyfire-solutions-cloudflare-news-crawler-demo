"use client"

import { useState } from "react"
import axios, { AxiosResponse } from "axios"
import { jwtDecode } from "jwt-decode"

import { crawlUrlSchema } from "@/lib/search-form"

import CrawlSearchLog from "../components/CrawlSearchLog"
import PageLayout from "../components/PageLayout"
import TopBar from "../components/TopBar"
import UrlSelector from "../components/UrlSelector"

export default function CrawlWithTokenPage() {
  const [userApiKey, setUserApiKey] = useState<string>("")
  const [showApiKeyInput, setShowApiKeyInput] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [kyaToken, setKyaToken] = useState<string | null>("")
  const [decodedToken, setDecodedToken] = useState<any>(null)
  const [selectedUrl, setSelectedUrl] = useState<string>("")
  const [isCreatingToken, setIsCreatingToken] = useState(false)

  const parsedUrl = crawlUrlSchema.safeParse(selectedUrl)

  const handleStartOver = () => {
    setKyaToken(null)
    setDecodedToken(null)
  }

  const handleCreateToken = async () => {
    if (!parsedUrl.success) {
      return
    }

    setSelectedUrl(parsedUrl.data)
    setIsCreatingToken(true)
    try {
      const response: AxiosResponse<{ token: string; error: string }> =
        await axios.post(`${process.env.NEXT_PUBLIC_SERVICE_BASE_URL}/token`, {
          userApiKey: userApiKey,
          sellerDomain: new URL(parsedUrl.data).hostname,
        })
      if (response.data.error) {
        setError(response.data.error)
        setKyaToken(null)
        return
      }
      setError(null)
      setKyaToken(response.data.token)
      setDecodedToken(null)
    } catch (err: any) {
      const apiError = err.response?.data?.error || "Unknown error"
      setError(apiError)
      setKyaToken(null)
    } finally {
      setIsCreatingToken(false)
    }
  }

  const isJWT = (token: string): boolean => {
    const parts = token.split(".")
    if (parts.length !== 3) {
      return false
    }
    try {
      const header = JSON.parse(atob(parts[0]))
      if (!header || !header.alg) {
        return false
      }
      JSON.parse(atob(parts[1]))
    } catch {
      return false
    }
    return true
  }

  const handleDecodeToken = () => {
    if (!kyaToken) return
    if (isJWT(kyaToken)) {
      try {
        const header = jwtDecode(kyaToken, { header: true })
        const payload = jwtDecode(kyaToken)
        setDecodedToken({ header, payload })
      } catch (err) {
        setDecodedToken({ error: "Failed to decode token." })
      }
    } else {
      setDecodedToken({ error: "Token is not a valid JWT." })
    }
  }

  return (
    <>
      <TopBar selectedUrl={selectedUrl} />
      <PageLayout>
        <div className="space-y-6">
          {/* API Key Section */}
          <div className="bg-blue-10 rounded-lg border border-gray-200 p-4 shadow-sm">
            <h2 className="mb-4 text-sm font-semibold text-gray-900">
              Try with your own API key? (Optional)
            </h2>

            <div className="flex items-center space-x-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="Enter your API key"
                  value={userApiKey}
                  onChange={(e) => setUserApiKey(e.target.value)}
                  className="h-12 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-base focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-2">
              <a
                href="https://docs.skyfire.xyz/docs/introduction"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold text-gray-800 hover:underline"
              >
                Refer to the Skyfire Guides to learn how to create an API key
              </a>
            </div>
          </div>

          {/* Token Creation Section */}
          <div className="rounded-lg border border-gray-200 bg-blue-50 p-4 shadow-sm">
            <h2 className="mb-4 text-xl font-semibold text-gray-900">
              Step 1: Create KYA Token
            </h2>

            <div className="mb-6">
              <div className="mt-6 flex w-full flex-col gap-4 rounded-xl border border-gray-200 bg-white p-6 shadow-md">
                <label className="text-sm text-gray-500">
                  Select website to crawl:
                </label>
                <UrlSelector
                  value={selectedUrl}
                  onChange={setSelectedUrl}
                  disabled={!!kyaToken || isCreatingToken}
                />
                {selectedUrl && !parsedUrl.success && (
                  <div className="text-sm text-red-600">
                    {parsedUrl.error.issues[0].message}
                  </div>
                )}
              </div>
            </div>

            <div className="break-all text-base font-semibold text-red-600">
              {error}
            </div>

            {kyaToken ? (
              <>
                <div className="mt-4 flex gap-2">
                  <button
                    className="rounded bg-black px-6 py-2 font-semibold text-white transition hover:bg-gray-800 disabled:opacity-60"
                    onClick={handleStartOver}
                  >
                    ↻ Start Over
                  </button>
                </div>

                <div className="mt-6">
                  <h2 className="mb-4 text-xl font-semibold text-gray-900">
                    Step 2: Inspect the created token
                  </h2>
                  <div className="mt-6 flex w-full flex-col gap-4 rounded-lg border border-gray-200 bg-white p-6 shadow-md">
                    <div className="break-all text-base text-gray-900">
                      {kyaToken}
                    </div>
                    <button
                      className="mb-4 mt-2 w-fit rounded bg-black px-6 py-2 font-semibold text-white transition hover:bg-gray-800"
                      onClick={handleDecodeToken}
                    >
                      Decode Token
                    </button>
                    {decodedToken && (
                      <div className="mt-4 overflow-x-auto rounded border border-gray-200 bg-gray-50 p-3 text-sm text-gray-900">
                        {decodedToken.error ? (
                          <div className="text-red-600">
                            {decodedToken.error}
                          </div>
                        ) : (
                          <>
                            <div className="mb-1 font-semibold">Header:</div>
                            <pre className="mb-2 whitespace-pre-wrap break-all">
                              {JSON.stringify(decodedToken.header, null, 2)}
                            </pre>
                            <div className="mb-1 font-semibold">Payload:</div>
                            <pre className="whitespace-pre-wrap break-all">
                              {JSON.stringify(decodedToken.payload, null, 2)}
                            </pre>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-8">
                  <h2 className="mb-4 text-xl font-semibold text-gray-900">
                    Step 3: Crawl the selected website
                  </h2>
                  <div className="mt-6">
                    <CrawlSearchLog
                      skyfireKyaToken={kyaToken}
                      preselectedUrl={selectedUrl}
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className="mt-4 flex flex-col gap-2">
                <button
                  className="w-fit rounded bg-black px-6 py-2 font-semibold text-white transition hover:bg-gray-800 disabled:opacity-60"
                  onClick={handleCreateToken}
                  disabled={!parsedUrl.success || isCreatingToken}
                >
                  {isCreatingToken ? "Creating…" : "Create Token"}
                </button>
              </div>
            )}
          </div>
        </div>
      </PageLayout>
    </>
  )
}
