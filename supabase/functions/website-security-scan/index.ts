
import { withSupabase } from "npm:@supabase/server@1";
import { getDomain } from "tldts";

// DNS LOOKUP

async function queryDns(hostname: string, recordType: string) {
  const endpoint = new URL("https://cloudflare-dns.com/dns-query");

  endpoint.searchParams.set("name", hostname);
  endpoint.searchParams.set("type", recordType);

  const response = await fetch(endpoint, {
    method: "GET",
    headers: {
      Accept: "application/dns-json",
    },
    redirect: "error",
    signal: AbortSignal.timeout(5000),
  });

  if (!response.ok) {
    throw new Error("DNS lookup failed.");
  }

  const reader = response.body?.getReader();

  if (!reader) {
    throw new Error("DNS response body is unavailable.");
  }

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      totalBytes += value.byteLength;

      if (totalBytes > 65536) {
        await reader.cancel();
        throw new Error("DNS response is too large.");
      }

      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const responseBytes = new Uint8Array(totalBytes);
  let offset = 0;

  for (const chunk of chunks) {
    responseBytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  const responseText = new TextDecoder().decode(responseBytes);

  return JSON.parse(responseText);
}

// PUBLIC DOMAIN VALIDATION

function isPublicDomainName(hostname: string): boolean {
  const domain = hostname.toLowerCase().replace(/\.$/, "");

  if (
    !domain ||
    domain.length > 253 ||
    domain.includes(":") ||
    domain.startsWith("[") ||
    domain.endsWith("]") ||
    domain === "localhost" ||
    domain.endsWith(".localhost") ||
    domain.endsWith(".local") ||
    domain.endsWith(".internal") ||
    domain.endsWith(".test") ||
    domain.endsWith(".invalid")
  ) {
    return false;
  }

  // Reject IPv4 address literals.
  if (/^[0-9.]+$/.test(domain)) {
    return false;
  }

  const labels = domain.split(".");

  if (labels.length < 2) {
    return false;
  }

  // Validate individual domain labels.
  return labels.every(
    (label) =>
      label.length >= 1 &&
      label.length <= 63 &&
      /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(label)
  );
}

// DNS ANSWER EXTRACTION

function extractDnsAnswers(response: unknown): string[] {
  if (!response || typeof response !== "object") {
    return [];
  }

  const dnsResponse = response as {
    Status?: number;
    Answer?: unknown;
  };

  if (
    dnsResponse.Status !== 0 ||
    !Array.isArray(dnsResponse.Answer)
  ) {
    return [];
  }

  return dnsResponse.Answer
    .filter(
      (record): record is { data: string } =>
        !!record &&
        typeof record === "object" &&
        "data" in record &&
        typeof record.data === "string" &&
        record.data.length > 0
    )
    .map((record) => record.data);
}

// DNS SECURITY ANALYSIS

async function scanDnsRecords(hostname: string) {
  const registrableDomain = getDomain(hostname);

  if (!registrableDomain) {
    throw new Error("Unable to determine the registrable domain.");
  }

  const [a, aaaa, caa, txt, dmarc] = await Promise.allSettled([
    queryDns(hostname, "A"),
    queryDns(hostname, "AAAA"),
    queryDns(registrableDomain, "CAA"),
    queryDns(registrableDomain, "TXT"),
    queryDns(`_dmarc.${registrableDomain}`, "TXT"),
  ]);

  function getLookup(result: PromiseSettledResult<unknown>) {
    if (result.status === "rejected") {
      return {
        status: "failed",
        dnsStatus: null,
        records: [],
      };
    }

    if (!result.value || typeof result.value !== "object") {
      return {
        status: "failed",
        dnsStatus: null,
        records: [],
      };
    }

    const response = result.value as { Status?: number };

    if (typeof response.Status !== "number") {
      return {
        status: "failed",
        dnsStatus: null,
        records: [],
      };
    }

    if (response.Status !== 0 && response.Status !== 3) {
      return {
        status: "failed",
        dnsStatus: response.Status,
        records: [],
      };
    }

    return {
      status: "completed",
      dnsStatus: response.Status,
      records: extractDnsAnswers(result.value),
    };
  }

  const lookups = {
    A: getLookup(a),
    AAAA: getLookup(aaaa),
    CAA: getLookup(caa),
    TXT: getLookup(txt),
    DMARC: getLookup(dmarc),
  };

  const ipv4 = lookups.A.records;
  const ipv6 = lookups.AAAA.records;
  const caaRecords = lookups.CAA.records;
  const txtRecords = lookups.TXT.records;
  const dmarcRecords = lookups.DMARC.records;

  // SPF ANALYSIS

  const spfRecords = txtRecords.filter((record) =>
    record.toLowerCase().includes("v=spf1")
  );

  const spfPolicy =
    spfRecords
      .map((record) => {
        const normalizedRecord = record
          .replace(/"/g, "")
          .trim();

        const match = normalizedRecord.match(
          /(?:^|\s)([~?+-]?)all(?:\s|$)/i
        );

        if (!match) return null;

        const qualifier = match[1] || "+";

        if (qualifier === "-") return "hardfail";
        if (qualifier === "~") return "softfail";
        if (qualifier === "?") return "neutral";

        return "pass";
      })
      .find(Boolean) ?? null;

  // DMARC ANALYSIS

  const validDmarcRecords = dmarcRecords.filter((record) =>
    record.toLowerCase().includes("v=dmarc1")
  );

  const dmarcPolicy =
    validDmarcRecords
      .map((record) => {
        const match = record.match(
          /(?:^|;)\s*p\s*=\s*(none|quarantine|reject)/i
        );

        return match?.[1]?.toLowerCase() ?? null;
      })
      .find(Boolean) ?? null;

  // SCAN STATUS

  const successfulLookups = Object.values(lookups).filter(
    (lookup) => lookup.status === "completed"
  ).length;

  const scanStatus =
    successfulLookups === 5
      ? "Completed"
      : successfulLookups === 0
        ? "Failed"
        : "Partial";

  return {
    hostname,
    registrableDomain,
    scanStatus,
    lookups,
    records: {
      A: ipv4,
      AAAA: ipv6,
      CAA: caaRecords,
      SPF: spfRecords,
      DMARC: validDmarcRecords,
    },
    summary: {
      ipv4Found: ipv4.length > 0,
      ipv6Found: ipv6.length > 0,
      caaConfigured: caaRecords.length > 0,
      spfFound: spfRecords.length > 0,
      dmarcFound: validDmarcRecords.length > 0,
      dmarcPolicy,
      spfPolicy,
    },
  };
}

// EDGE FUNCTION HANDLER

export default {
  fetch: withSupabase({ auth: "user" }, async (req, ctx) => {
    try {
      // METHOD VALIDATION

      if (req.method !== "POST") {
        return Response.json(
          { error: "Method not allowed." },
          { status: 405 }
        );
      }

      // CONTENT-TYPE VALIDATION

      const contentType = req.headers.get("content-type");

      if (
        !contentType ||
        contentType.split(";")[0].trim().toLowerCase() !==
          "application/json"
      ) {
        return Response.json(
          { error: "Content-Type must be application/json." },
          { status: 415 }
        );
      }

      // REQUEST BODY SIZE VALIDATION

      const contentLength = req.headers.get("content-length");

      if (contentLength !== null) {
        const parsedLength = Number(contentLength);

        if (
          !Number.isSafeInteger(parsedLength) ||
          parsedLength < 0 ||
          parsedLength > 4096
        ) {
          return Response.json(
            { error: "Request body is too large or invalid." },
            { status: 413 }
          );
        }
      }

      if (!req.body) {
        return Response.json(
          { error: "Request body is required." },
          { status: 400 }
        );
      }

      const reader = req.body.getReader();
      const chunks: Uint8Array[] = [];
      let totalBytes = 0;

      try {
        while (true) {
          const { done, value } = await reader.read();

          if (done) break;

          totalBytes += value.byteLength;

          if (totalBytes > 4096) {
            await reader.cancel();

            return Response.json(
              { error: "Request body is too large." },
              { status: 413 }
            );
          }

          chunks.push(value);
        }
      } finally {
        reader.releaseLock();
      }

      const requestBytes = new Uint8Array(totalBytes);
      let offset = 0;

      for (const chunk of chunks) {
        requestBytes.set(chunk, offset);
        offset += chunk.byteLength;
      }

      const requestBody = new TextDecoder().decode(requestBytes);

      // JSON VALIDATION

      let body: unknown;

      try {
        body = JSON.parse(requestBody);
      } catch {
        return Response.json(
          { error: "Invalid JSON request body." },
          { status: 400 }
        );
      }

      if (
        !body ||
        typeof body !== "object" ||
        Array.isArray(body)
      ) {
        return Response.json(
          { error: "Invalid request body." },
          { status: 400 }
        );
      }

      const { url, permissionConfirmed } = body as {
        url?: unknown;
        permissionConfirmed?: unknown;
      };

      // PERMISSION VALIDATION

      if (permissionConfirmed !== true) {
        return Response.json(
          {
            error:
              "You must confirm that you have permission to scan this website.",
          },
          { status: 400 }
        );
      }

      // URL VALIDATION

      if (typeof url !== "string" || url.length > 2048) {
        return Response.json(
          { error: "Please provide a valid website URL." },
          { status: 400 }
        );
      }

      let parsedUrl: URL;

      try {
        parsedUrl = new URL(url.trim());
      } catch {
        return Response.json(
          { error: "Invalid website URL." },
          { status: 400 }
        );
      }

      if (
        parsedUrl.protocol !== "https:" ||
        parsedUrl.username ||
        parsedUrl.password ||
        parsedUrl.port ||
        !isPublicDomainName(parsedUrl.hostname)
      ) {
        return Response.json(
          {
            error:
              "Only valid public HTTPS website URLs are accepted.",
          },
          { status: 400 }
        );
      }

      // PER-USER SCAN RATE LIMIT

      const {
        data: scanSlotAcquired,
        error: scanSlotError,
      } = await ctx.supabase.rpc("try_acquire_website_scan_slot");

      if (scanSlotError) {
        console.error("Scan cooldown error:", scanSlotError);

        return Response.json(
          {
            error: "Unable to verify scan limits. Please try again.",
          },
          { status: 500 }
        );
      }

      if (scanSlotAcquired !== true) {
        return Response.json(
          {
            error:
              "Please wait 60 seconds before starting another scan.",
          },
          { status: 429 }
        );
      }

      // RUN DNS SECURITY SCAN

      const dnsResults = await scanDnsRecords(parsedUrl.hostname);

      return Response.json({
        success: dnsResults.scanStatus !== "Failed",
        message:
          dnsResults.scanStatus === "Completed"
            ? "DNS security analysis completed."
            : dnsResults.scanStatus === "Partial"
              ? "DNS security analysis partially completed."
              : "DNS security analysis failed.",
        hostname: parsedUrl.hostname,
        registrableDomain: dnsResults.registrableDomain,
        protocol: "HTTPS",
        scanStatus: dnsResults.scanStatus,
        dnsResults,
      });
    } catch (error) {
      console.error("Website security scan error:", error);

      return Response.json(
        {
          error:
            "An internal error occurred while processing the scan.",
        },
        { status: 500 }
      );
    }
  }),
};
