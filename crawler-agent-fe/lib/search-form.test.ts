import { describe, expect, it } from "@jest/globals"

import { searchFormSchema } from "./search-form"

describe("searchFormSchema", () => {
  it.each([
    ["", "URL is required"],
    ["   ", "URL is required"],
    ["not a url", "Enter a valid http:// or https:// URL"],
    ["ftp://example.com", "Enter a valid http:// or https:// URL"],
    ["http:example.com", "Enter a valid http:// or https:// URL"],
    ["https:/example.com", "Enter a valid http:// or https:// URL"],
  ])("rejects %j", (url, message) => {
    const result = searchFormSchema.safeParse({ url })

    expect(result.error?.issues.map((issue) => issue.message)).toEqual([
      message,
    ])
  })

  it.each([
    ["http://example.com", "http://example.com"],
    ["https://example.com/path?query=1", "https://example.com/path?query=1"],
    ["  https://example.com  ", "https://example.com"],
  ])("accepts %j as %j", (url, expected) => {
    expect(searchFormSchema.parse({ url })).toEqual({ url: expected })
  })
})
