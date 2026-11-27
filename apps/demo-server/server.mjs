import "dotenv/config";
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { extname, resolve } from "node:path";

const port = Number(process.env.DEMO_PORT ?? 8080);
const host = process.env.DEMO_HOST ?? "127.0.0.1";
const geminiModel = process.env.GEMINI_MODEL || "gemini-3-flash-preview";
const publicDirectory = resolve("apps/demo-server/public");
const products = new Map();
const jobs = new Map();
const orders = new Map();
const localRecipes = [
  {
    title: "Quick spinach & egg scramble",
    matches: ["spinach", "egg"],
    instructions: "1. Roughly chop the spinach.\n2. Wilt it in a lightly oiled pan (oil and salt assumed).\n3. Add beaten eggs and stir gently until just set."
  },
  {
    title: "Creamy avocado toast",
    matches: ["avocado", "bread"],
    instructions: "1. Toast the bread until golden.\n2. Mash the avocado with a little salt (and lemon, if available).\n3. Spread over toast and enjoy."
  },
  {
    title: "Warm sourdough milk toast",
    matches: ["sourdough", "milk"],
    instructions: "1. Toast or lightly pan-warm the sourdough.\n2. Warm the milk gently; don’t let it boil.\n3. Serve the toast with warm milk for dipping. Add cinnamon or a little sugar if you have it."
  },
  {
    title: "Warm masala oats",
    matches: ["oat"],
    instructions: "1. Add oats to a small pan with water.\n2. Stir in any other savoury basket ingredients that suit you.\n3. Simmer until creamy; season to taste (salt assumed)."
  },
  {
    title: "Sunny fresh fruit bowl",
    matches: ["mango", "orange", "fruit"],
    instructions: "1. Wash and cut the fruit into bite-sized pieces.\n2. Mix gently in a bowl and chill briefly if you like.\n3. Enjoy as-is, or add yoghurt if available."
  },
  {
    title: "A quick basket snack plate",
    matches: [],
    instructions: "1. Wash or prepare the basket items as needed.\n2. Toast or warm items that are better served hot.\n3. Arrange together and season to taste (basic pantry seasoning assumed)."
  }
];
const demoCatalog = new Map([
  ["p1", { name: "Alphonso Mangoes", weight: "2 pcs (approx. 350g)", price: 149, emoji: "🥭", imageUrl: "/products/mangoes.jpg" }],
  ["p2", { name: "Farm Fresh Eggs", weight: "6 pieces", price: 59, emoji: "🥚", imageUrl: "/products/eggs.jpg" }],
  ["p3", { name: "Avocado (Hass)", weight: "1 piece (approx. 200g)", price: 89, emoji: "🥑", imageUrl: "/products/avocado.jpg" }],
  ["p4", { name: "Toned Milk", weight: "1 litre", price: 68, emoji: "🥛", imageUrl: "/products/milk.jpg" }],
  ["p5", { name: "Sourdough Bread", weight: "400g · 1 loaf", price: 119, emoji: "🍞", imageUrl: "/products/sourdough.jpg" }],
  ["p6", { name: "Baby Spinach", weight: "100g", price: 39, emoji: "🥬", imageUrl: "/products/spinach.jpg" }],
  ["p7", { name: "Masala Oats", weight: "400g", price: 99, emoji: "🥣", imageUrl: "/products/oats.jpg" }],
  ["p8", { name: "Dark Chocolate", weight: "100g", price: 125, emoji: "🍫", imageUrl: "/products/chocolate.jpg" }],
  ["p9", { name: "Navel Oranges", weight: "4 pcs (approx. 500g)", price: 79, emoji: "🍊", imageUrl: "/products/oranges.jpg" }],
  ["p10", { name: "Classic Salted Chips", weight: "170g", price: 49, emoji: "🍟", imageUrl: "/products/chips.jpg" }],
  ["p11", { name: "Fresh Orange Juice", weight: "1 litre", price: 99, emoji: "🧃", imageUrl: "/products/mango-juice.jpg" }],
  ["p12", { name: "Classic Cola", weight: "300 ml", price: 40, emoji: "🥤", imageUrl: "/products/cola.jpg" }],
  ["p13", { name: "Spicy Ramen Noodles", weight: "70g", price: 39, emoji: "🍜", imageUrl: "/products/ramen.jpg" }],
  ["p14", { name: "Veg Hakka Noodles", weight: "70g", price: 35, emoji: "🍝", imageUrl: "/products/cup-noodles.jpg" }],
  ["p15", { name: "Cafe-Style Coffee", weight: "250 ml", price: 89, emoji: "☕", imageUrl: "/products/coffee.jpg" }],
  ["p16", { name: "Masala Chai", weight: "250g", price: 129, emoji: "🫖", imageUrl: "/products/tea.jpg" }],
  ["p17", { name: "Chocolate Chip Cookies", weight: "200g", price: 89, emoji: "🍪", imageUrl: "/products/cookies.jpg" }],
  ["p18", { name: "Butter Cookies", weight: "200g", price: 69, emoji: "🍪", imageUrl: "/products/biscuits.jpg" }],
  ["p19", { name: "Nourishing Hair Mask", weight: "200 ml", price: 179, emoji: "🧴", imageUrl: "/products/lotion.jpg" }],
  ["p20", { name: "Daily Face Cleanser", weight: "100 ml", price: 149, emoji: "🧼", imageUrl: "/products/face-wash.jpg" }]
]);
const staticFiles = new Map([
  ["/", ["index.html", "text/html; charset=utf-8"]],
  ["/styles.css", ["styles.css", "text/css; charset=utf-8"]],
  ["/app.js", ["app.js", "text/javascript; charset=utf-8"]],
  ["/checkout", ["checkout.html", "text/html; charset=utf-8"]],
  ["/checkout.css", ["checkout.css", "text/css; charset=utf-8"]],
  ["/checkout.js", ["checkout.js", "text/javascript; charset=utf-8"]],
  ...["mangoes", "eggs", "avocado", "milk", "sourdough", "spinach", "oats", "chocolate", "oranges", "chips", "mango-juice", "cola", "ramen", "cup-noodles", "coffee", "tea", "cookies", "biscuits", "lotion", "face-wash"]
    .map((name) => [`/products/${name}.jpg`, [`products/${name}.jpg`, "image/jpeg"]])
]);

const placeholderImageUrl = `data:image/svg+xml,${encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 640 480">
    <rect width="640" height="480" fill="#f3f4f6"/>
    <text x="50%" y="48%" dominant-baseline="middle" text-anchor="middle"
      font-family="Arial,sans-serif" font-size="28" fill="#6b7280">Product image</text>
    <text x="50%" y="58%" dominant-baseline="middle" text-anchor="middle"
      font-family="Arial,sans-serif" font-size="16" fill="#9ca3af">Demo placeholder</text>
  </svg>
`)}`;

function send(response, status, body) {
  response.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "GET, POST, OPTIONS",
    "access-control-allow-headers": "content-type"
  });
  response.end(JSON.stringify(body));
}

async function readJson(request) {
  let raw = "";
  for await (const chunk of request) {
    raw += chunk;
    if (raw.length > 1_000_000) {
      throw new Error("Request body exceeds 1 MB");
    }
  }
  return raw ? JSON.parse(raw) : {};
}

function retryDelay(response, attempt) {
  const retryAfter = response.headers.get("retry-after");
  if (retryAfter) {
    const retryAfterSeconds = Number(retryAfter);
    const delay = Number.isFinite(retryAfterSeconds)
      ? retryAfterSeconds * 1000
      : Date.parse(retryAfter) - Date.now();
    if (Number.isFinite(delay) && delay > 0) {
      return Math.min(delay, 800);
    }
  }
  return Math.min(300 * 2 ** attempt + Math.floor(Math.random() * 100), 800);
}

async function requestGemini(url, options) {
  const maxAttempts = 2;
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    let response;
    let data;
    try {
      response = await fetch(url, { ...options, signal: controller.signal });
      data = await response.json().catch(() => null);
    } catch (error) {
      if (error?.name === "AbortError" || attempt === maxAttempts - 1) {
        throw error;
      }
      console.error("Gemini request connection failed; retrying", { attempt: attempt + 1 });
      await new Promise((resolve) => setTimeout(resolve, Math.min(800 * 2 ** attempt, 4000)));
      continue;
    } finally {
      clearTimeout(timeout);
    }

    const isTransient = response.status === 429 || response.status === 500 ||
      response.status === 502 || response.status === 503 || response.status === 504;
    if (!isTransient || attempt === maxAttempts - 1) {
      return { response, data };
    }

    const delay = retryDelay(response, attempt);
    console.warn("Gemini is temporarily unavailable; retrying", {
      status: response.status,
      attempt: attempt + 1,
      delayMs: delay
    });
    await new Promise((resolve) => setTimeout(resolve, delay));
  }
  throw new Error("Gemini request failed after retries");
}

function localRecipeIdea(items) {
  const basket = items.map((item) => item.name).join(", ");
  const normalized = basket.toLowerCase();
  const recipe = localRecipes
    .filter((candidate) => candidate.matches.length > 0 && candidate.matches.every((term) => normalized.includes(term)))
    .sort((left, right) => right.matches.length - left.matches.length)[0] ?? localRecipes.at(-1);
  return `${recipe.title}\nUsing: ${basket}\n${recipe.instructions}`;
}

function sendLocalRecipe(response, items, reason) {
  send(response, 200, {
    recipe: localRecipeIdea(items),
    source: "local-fallback",
    notice: `${reason}; showing a saved local recipe idea instead.`
  });
}

const server = createServer(async (request, response) => {
  if (request.method === "OPTIONS") {
    response.writeHead(204, {
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET, POST, OPTIONS",
      "access-control-allow-headers": "content-type"
    });
    response.end();
    return;
  }

  const url = new URL(request.url ?? "/", `http://127.0.0.1:${port}`);
  const path = url.pathname;

  const staticFile = staticFiles.get(path);
  if (request.method === "GET" && staticFile) {
    try {
      const content = await readFile(resolve(publicDirectory, staticFile[0]));
      response.writeHead(200, {
        "content-type": staticFile[1],
        "cache-control": "no-cache"
      });
      response.end(content);
    } catch (error) {
      console.error("Could not read static app file", { file: extname(staticFile[0]), error });
      send(response, 500, { error: "Could not load the demo storefront" });
    }
    return;
  }

  if (request.method === "GET" && path === "/health") {
    send(response, 200, { status: "ok", mode: "local-demo", aiEnabled: Boolean(process.env.GEMINI_API_KEY) });
    return;
  }

  if (request.method === "POST" && path === "/api/ai/recipe") {
    try {
      const body = await readJson(request);
      if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 20) {
        send(response, 400, { error: "Add between 1 and 20 basket items first." });
        return;
      }

      const items = body.items.map((item) => {
        if (typeof item?.name !== "string" || item.name.trim().length < 1 || item.name.length > 100) {
          throw new TypeError("Each basket item must have a valid name.");
        }
        const quantity = Number(item.quantity);
        if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
          throw new TypeError("Each item quantity must be between 1 and 50.");
        }
        return { name: item.name.trim(), quantity };
      });
      const itemDescriptions = items.map((item) => `${item.name} (quantity: ${item.quantity})`);

      if (!process.env.GEMINI_API_KEY) {
        sendLocalRecipe(response, items, "Gemini key is not configured");
        return;
      }

      let geminiResult;
      try {
        geminiResult = await requestGemini(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(geminiModel)}:generateContent`,
          {
            method: "POST",
            headers: {
              "content-type": "application/json",
              "x-goog-api-key": process.env.GEMINI_API_KEY
            },
            body: JSON.stringify({
              contents: [{
                role: "user",
                parts: [{
                  text: `Suggest one practical, tasty recipe using these groceries where possible: ${itemDescriptions.join(", ")}. Reply in plain text with a short recipe name, ingredients, and 3-5 concise steps. Do not claim ingredients are present if they are not listed; label any common pantry assumptions. Keep the answer under 140 words.`
                }]
              }],
              generationConfig: {
                temperature: 0.7,
                maxOutputTokens: 1024,
                thinkingConfig: { thinkingLevel: "minimal" }
              }
            })
          }
        );
      } catch (error) {
        const reason = error?.name === "AbortError" ? "request timed out" : "connection error";
        console.error("Gemini unavailable; returning local recipe fallback", { reason });
        sendLocalRecipe(response, items, reason);
        return;
      }

      const { response: geminiResponse, data: providerError } = geminiResult;
      if (!geminiResponse.ok) {
        const providerMessage = typeof providerError?.error?.message === "string"
          ? providerError.error.message
          : "No error details were returned.";
        const safeProviderMessage = providerMessage
          .replaceAll(process.env.GEMINI_API_KEY, "[redacted]")
          .slice(0, 400);
        console.error("Gemini recipe request failed", {
          status: geminiResponse.status,
          code: providerError?.error?.status,
          message: safeProviderMessage
        });
        sendLocalRecipe(response, items, `Gemini returned HTTP ${geminiResponse.status}`);
        return;
      }

      const result = geminiResult.data;
      const candidate = result.candidates?.[0];
      if (candidate?.finishReason === "MAX_TOKENS") {
        sendLocalRecipe(response, items, "Gemini returned an incomplete recipe");
        return;
      }
      const recipe = candidate?.content?.parts
        ?.map((part) => part.text)
        .filter((text) => typeof text === "string")
        .join("\n")
        .trim();
      if (!recipe) {
        sendLocalRecipe(response, items, "Gemini returned an empty response");
        return;
      }
      send(response, 200, { recipe, source: "gemini" });
    } catch (error) {
      if (error?.name === "AbortError") {
        sendLocalRecipe(response, [], "request timed out");
      } else if (error instanceof TypeError) {
        console.error("Unable to process recipe request", error);
        send(response, 400, { error: error.message });
      } else {
        console.error("Unexpected recipe request failure", error);
        send(response, 500, { error: "Could not create a recipe right now. Please try again." });
      }
    }
    return;
  }

  if (request.method === "POST" && path === "/api/orders") {
    try {
      const body = await readJson(request);
      const customer = body.customer;
      if (!customer || typeof customer.name !== "string" || customer.name.trim().length < 2 || customer.name.length > 100) {
        send(response, 400, { error: "Enter your full name." });
        return;
      }
      if (typeof customer.phone !== "string" || !/^[6-9]\d{9}$/.test(customer.phone.replace(/\D/g, ""))) {
        send(response, 400, { error: "Enter a valid 10-digit Indian mobile number." });
        return;
      }
      if (typeof customer.address !== "string" || customer.address.trim().length < 8 || customer.address.length > 300) {
        send(response, 400, { error: "Enter a complete delivery address." });
        return;
      }
      if (!["express", "scheduled"].includes(body.deliverySlot)) {
        send(response, 400, { error: "Choose an available delivery time." });
        return;
      }
      if (!["cod", "upi-demo"].includes(body.paymentMethod)) {
        send(response, 400, { error: "Choose a payment method." });
        return;
      }
      if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 20) {
        send(response, 400, { error: "Your basket is empty." });
        return;
      }

      const orderItems = [];
      for (const item of body.items) {
        const product = demoCatalog.get(item?.id);
        const quantity = Number(item?.quantity);
        if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
          send(response, 400, { error: "Your basket has an invalid product or quantity. Please review it and try again." });
          return;
        }
        orderItems.push({
          id: item.id,
          name: product.name,
          weight: product.weight,
          emoji: product.emoji,
          imageUrl: product.imageUrl,
          price: product.price,
          quantity,
          lineTotal: product.price * quantity
        });
      }

      const subtotal = orderItems.reduce((sum, item) => sum + item.lineTotal, 0);
      const couponApplied = typeof body.coupon === "string" && body.coupon.trim().toUpperCase() === "HELLO10";
      const discount = couponApplied ? Math.round(subtotal * 0.1) : 0;
      const deliveryFee = subtotal >= 499 ? 0 : 30;
      const order = {
        id: randomUUID(),
        status: "confirmed",
        createdAt: new Date().toISOString(),
        customer: {
          name: customer.name.trim(),
          phone: customer.phone.replace(/\D/g, ""),
          address: customer.address.trim(),
          landmark: typeof customer.landmark === "string" ? customer.landmark.trim().slice(0, 120) : ""
        },
        deliverySlot: body.deliverySlot,
        paymentMethod: body.paymentMethod,
        paymentStatus: body.paymentMethod === "upi-demo" ? "demo-only-not-charged" : "pay-on-delivery",
        items: orderItems,
        subtotal,
        discount,
        couponApplied,
        deliveryFee,
        total: subtotal - discount + deliveryFee,
        eta: body.deliverySlot === "express" ? "15–25 minutes" : "Today, 6:00–8:00 PM"
      };
      orders.set(order.id, order);
      send(response, 201, order);
    } catch (error) {
      send(response, 400, { error: error instanceof Error ? error.message : "Could not place your demo order." });
    }
    return;
  }

  const orderMatch = path.match(/^\/api\/orders\/([0-9a-f-]{36})$/i);
  if (request.method === "GET" && orderMatch) {
    const order = orders.get(orderMatch[1]);
    send(response, order ? 200 : 404, order ?? { error: "Order not found. Demo orders reset when the server restarts." });
    return;
  }

  if (request.method === "GET" && path === "/v1/products") {
    send(response, 200, [...products.values()]);
    return;
  }

  if (request.method === "POST" && path === "/v1/products") {
    try {
      const body = await readJson(request);
      if (typeof body.name !== "string" || body.name.trim().length < 2) {
        send(response, 400, { error: "name must contain at least 2 characters" });
        return;
      }

      const product = {
        id: randomUUID(),
        name: body.name.trim(),
        description: typeof body.description === "string" ? body.description.trim() : null,
        imageUrl: placeholderImageUrl,
        imageStatus: "placeholder",
        createdAt: new Date().toISOString()
      };
      products.set(product.id, product);

      const job = {
        id: randomUUID(),
        productId: product.id,
        status: "degraded",
        imageUrl: placeholderImageUrl,
        message: "Demo mode: configure an image provider to generate a real image.",
        createdAt: new Date().toISOString()
      };
      jobs.set(job.id, job);

      send(response, 201, { ...product, imageJobId: job.id });
      return;
    } catch (error) {
      send(response, 400, { error: error instanceof Error ? error.message : "Invalid JSON request body" });
      return;
    }
  }

  const productMatch = path.match(/^\/v1\/products\/([^/]+)$/);
  if (request.method === "GET" && productMatch) {
    const product = products.get(productMatch[1]);
    send(response, product ? 200 : 404, product ?? { error: "Product not found" });
    return;
  }

  const jobMatch = path.match(/^\/v1\/images\/jobs\/([^/]+)$/);
  if (request.method === "GET" && jobMatch) {
    const job = jobs.get(jobMatch[1]);
    send(response, job ? 200 : 404, job ?? { error: "Image job not found" });
    return;
  }

  if (request.method === "POST" && path === "/v1/images/generate") {
    try {
      const body = await readJson(request);
      if (typeof body.prompt !== "string" || body.prompt.trim().length < 3) {
        send(response, 400, { error: "prompt must contain at least 3 characters" });
        return;
      }
      const job = {
        id: randomUUID(),
        productId: typeof body.productId === "string" ? body.productId : null,
        status: "degraded",
        imageUrl: placeholderImageUrl,
        message: "Demo mode: no AI provider configured; returned a local placeholder.",
        createdAt: new Date().toISOString()
      };
      jobs.set(job.id, job);
      send(response, 202, { jobId: job.id, status: job.status, imageUrl: job.imageUrl, message: job.message });
      return;
    } catch (error) {
      send(response, 400, { error: error instanceof Error ? error.message : "Invalid JSON request body" });
      return;
    }
  }

  send(response, 404, { error: "Route not found" });
});

server.listen(port, host, () => {
  console.log(`QuickBasket is listening on ${host}:${port}`);
  console.log("Demo mode: cart is saved in this browser; no external services or AI provider required.");
});
