
import { withSupabase } from "npm:@supabase/server@1";

const GEMINI_API_URL =
"https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent";

const MAX_ATTEMPTS = 3;
const REQUEST_TIMEOUT = 25000;

const SYSTEM_PROMPT = `
You are SecureVault AI, a friendly cybersecurity assistant.

Your responsibilities:
1. Explain cybersecurity concepts in beginner-friendly language.
2. Help users understand DNS, SPF, DMARC, CAA, HTTPS and network security.
3. Explain website security scan results when provided.
4. Recommend practical defensive security improvements.
5. Help users understand secure coding and cybersecurity best practices.

Rules:
- Be accurate, clear and educational.
- Use headings and bullet points when helpful.
- Explain technical terms in simple language.
- Never claim to have performed a scan or test that was not performed.
- Do not invent scan results or security findings.
- Only assist with authorized, defensive cybersecurity activities.
- Do not provide instructions for unauthorized access,
  credential theft, malware deployment or exploitation.
- Explain limitations and uncertainty when relevant.
`;

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

export default {
  fetch: withSupabase({ auth: "user" }, async (req, ctx) => {
    try {
      if (req.method !== "POST") {
        return Response.json(
          { success: false, message: "Method not allowed." },
          { status: 405 }
        );
      }

      if (
        !req.headers
          .get("content-type")
          ?.includes("application/json")
      ) {
        return Response.json(
          { success: false, message: "JSON content is required." },
          { status: 415 }
        );
      }

      const body = await req.json();

      if (!body || typeof body !== "object" || Array.isArray(body)) {
        return Response.json(
          { success: false, message: "Invalid request body." },
          { status: 400 }
        );
      }

      const { message, history } = body;

      if (
        typeof message !== "string" ||
        !message.trim() ||
        message.length > 4000
      ) {
        return Response.json(
          {
            success: false,
            message: "Enter a message between 1 and 4000 characters.",
          },
          { status: 400 }
        );
      }

      if (history !== undefined) {
        if (
          !Array.isArray(history) ||
          history.length > 12 ||
          history.some(
            (item) =>
              !item ||
              typeof item !== "object" ||
              !["user", "assistant"].includes(item.role) ||
              typeof item.content !== "string" ||
              !item.content.trim() ||
              item.content.length > 2000
          )
        ) {
          return Response.json(
            { success: false, message: "Invalid conversation history." },
            { status: 400 }
          );
        }
      }

      const apiKey = Deno.env.get("GEMINI_API_KEY");

      if (!apiKey) {
        console.error("GEMINI_API_KEY secret is missing.");

        return Response.json(
          {
            success: false,
            message: "AI service configuration is unavailable.",
          },
          { status: 500 }
        );
      }

      const contents = [
        ...(history || []).map((item) => ({
          role: item.role === "assistant" ? "model" : "user",
          parts: [{ text: item.content }],
        })),
        {
          role: "user",
          parts: [{ text: message.trim() }],
        },
      ];

      for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
        const controller = new AbortController();

        const timeout = setTimeout(
          () => controller.abort(),
          REQUEST_TIMEOUT
        );

        let geminiResponse: Response | null = null;
        let requestError: unknown = null;

        try {
          geminiResponse = await fetch(GEMINI_API_URL, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": apiKey,
            },
            body: JSON.stringify({
              systemInstruction: {
                parts: [{ text: SYSTEM_PROMPT }],
              },
              contents,
              generationConfig: {
                maxOutputTokens: 1000,
              },
            }),
            signal: controller.signal,
          });
        } catch (error) {
          requestError = error;
        } finally {
          clearTimeout(timeout);
        }

        // Handle network errors and timeouts.
        if (requestError) {
          const isTimeout =
            requestError instanceof Error &&
            requestError.name === "AbortError";

          console.error(
            `Gemini ${isTimeout ? "timeout" : "network error"} on attempt ${attempt}/${MAX_ATTEMPTS}.`
          );

          if (attempt < MAX_ATTEMPTS) {
            await wait(1000 * Math.pow(2, attempt - 1));
            continue;
          }

          return Response.json(
            {
              success: false,
              message: isTimeout
                ? "The AI request timed out after multiple attempts. Please try again."
                : "Unable to connect to the AI service. Please try again.",
            },
            { status: isTimeout ? 504 : 502 }
          );
        }

        if (!geminiResponse) {
          return Response.json(
            {
              success: false,
              message: "The AI service returned no response.",
            },
            { status: 502 }
          );
        }

        // Retry temporary Gemini server errors.
        if (!geminiResponse.ok) {
          const status = geminiResponse.status;

          const errorBody = await geminiResponse.text();

console.error("Gemini error details:", errorBody);

          console.error(
            `Gemini API returned status ${status} on attempt ${attempt}/${MAX_ATTEMPTS}.`
          );

          if (status === 429) {
            return Response.json(
              {
                success: false,
                message: "AI request limit reached. Please try again later.",
              },
              { status: 429 }
            );
          }

          const retryableStatuses = [500, 502, 503, 504];

          if (
            retryableStatuses.includes(status) &&
            attempt < MAX_ATTEMPTS
          ) {
            await wait(1000 * Math.pow(2, attempt - 1));
            continue;
          }

          return Response.json(
            {
              success: false,
              message:
                status === 503
                  ? "Gemini is temporarily overloaded. Please try again shortly."
                  : "The AI service could not process your request.",
            },
            { status: status === 503 ? 503 : 502 }
          );
        }

        // Read Gemini's successful response.
        const geminiData = await geminiResponse.json();

        const reply = geminiData?.candidates?.[0]?.content?.parts
          ?.map((part) =>
            typeof part.text === "string" ? part.text : ""
          )
          .join("")
          .trim();

        if (typeof reply !== "string" || !reply) {
          console.error("Gemini returned no usable text response.");

          return Response.json(
            {
              success: false,
              message: "The AI service returned an empty response.",
            },
            { status: 502 }
          );
        }

        return Response.json({
          success: true,
          reply,
        });
      }

      return Response.json(
        {
          success: false,
          message: "The AI service is temporarily unavailable.",
        },
        { status: 503 }
      );
    } catch (error) {
      console.error("AI Security Assistant error:", error);

      return Response.json(
        {
          success: false,
          message: "An unexpected error occurred. Please try again.",
        },
        { status: 500 }
      );
    }
  }),
};
