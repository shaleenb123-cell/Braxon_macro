# Braxon India — E-Commerce Website

A full-stack e-commerce platform for Braxon India, a premium macropad manufacturer offering 3×3 and 3×4 macro pads for professionals, gamers, coders, and corporate users.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + Vite + TypeScript |
| Backend | Express 5 + Node.js 24 |
| Database | PostgreSQL (Drizzle ORM) |
| Auth | Clerk (Google OAuth + Email) |
| Payments | Razorpay |
| Shipping | Shiprocket |
| Monorepo | pnpm workspaces |
| API Contract | OpenAPI 3.1 + Orval codegen |

---

## Database Schemas

### `categories`
| Column | Type | Notes |
|--------|------|-------|
| id | serial PK | Auto-increment |
| name | text | e.g. "3x3 Macro Pads" |
| slug | text UNIQUE | e.g. "3x3" |
| description | text nullable | Category description |
| created_at | timestamptz | Auto |

### `products`
| Column | Type | Notes |
|--------|------|-------|
| id | serial PK | |
| name | text | Product name |
| slug | text UNIQUE | URL-friendly key |
| description | text | Long description |
| short_description | text | Used on cards |
| price | numeric(10,2) | In INR |
| original_price | numeric(10,2) nullable | Strikethrough price |
| sku | text UNIQUE | Inventory ID |
| stock | integer | Inventory count |
| image_url | text | Primary image URL |
| image_urls | text[] | Gallery images |
| category_id | integer FK | → categories.id |
| size | text | "3x3" or "3x4" |
| key_count | integer | 9 or 12 |
| features | text[] | Feature bullet list |
| is_featured | text | "true" / "false" |
| created_at, updated_at | timestamptz | Auto |

### `users`
| Column | Type | Notes |
|--------|------|-------|
| id | serial PK | |
| clerk_user_id | text UNIQUE | Clerk's user ID |
| email | text | From Clerk |
| name | text | Display name |
| phone | text nullable | |
| address | text nullable | Shipping line 1 |
| city | text nullable | |
| state | text nullable | |
| pincode | text nullable | |
| avatar_url | text nullable | |
| created_at, updated_at | timestamptz | Auto |

### `orders`
| Column | Type | Notes |
|--------|------|-------|
| id | serial PK | |
| user_id | text | Clerk user ID |
| status | text | pending / confirmed / shipped / delivered / cancelled |
| total | numeric(10,2) | Order total in INR |
| shipping_address | text | Street address |
| shipping_city | text | |
| shipping_state | text | |
| shipping_pincode | text | 6-digit PIN |
| shipping_phone | text | Contact number |
| payment_status | text | pending / paid / failed |
| razorpay_order_id | text nullable | From Razorpay |
| razorpay_payment_id | text nullable | Confirmed payment |
| shiprocket_order_id | text nullable | From Shiprocket |
| tracking_id | text nullable | AWB number |
| created_at, updated_at | timestamptz | Auto |

### `order_items`
| Column | Type | Notes |
|--------|------|-------|
| id | serial PK | |
| order_id | integer FK | → orders.id |
| product_id | integer FK | → products.id |
| product_name | text | Snapshot of name at time of purchase |
| quantity | integer | |
| price | numeric(10,2) | Price per unit at purchase |
| created_at | timestamptz | Auto |

### `reviews`
| Column | Type | Notes |
|--------|------|-------|
| id | serial PK | |
| product_id | integer FK | → products.id |
| user_id | text | Clerk user ID |
| user_name | text | Display name at time of review |
| rating | integer | 1–5 |
| title | text | Review headline |
| body | text | Full review text |
| verified | text | "true" / "false" |
| created_at | timestamptz | Auto |

### `cart_items`
| Column | Type | Notes |
|--------|------|-------|
| id | serial PK | |
| user_id | text | Clerk user ID |
| product_id | integer FK | → products.id |
| quantity | integer | |
| created_at, updated_at | timestamptz | Auto |

### `faqs`
| Column | Type | Notes |
|--------|------|-------|
| id | serial PK | |
| question | text | |
| answer | text | |
| category | text | general / technical / orders |
| order | integer | Sort order |
| created_at | timestamptz | Auto |

### `support_tickets`
| Column | Type | Notes |
|--------|------|-------|
| id | serial PK | |
| user_id | text | Clerk user ID |
| subject | text | Ticket subject |
| message | text | Ticket body |
| status | text | open / in_progress / resolved / closed |
| order_id | integer nullable | Related order |
| created_at, updated_at | timestamptz | Auto |

### `downloads`
| Column | Type | Notes |
|--------|------|-------|
| id | serial PK | |
| name | text | Software name |
| description | text | |
| version | text | e.g. "v2.3.1" |
| file_url | text | Download link |
| file_size | text | Human-readable e.g. "12.4 MB" |
| os | text | Windows / macOS / Linux |
| product_id | integer nullable | → products.id |
| download_count | integer | |
| created_at | timestamptz | Auto |

---

## Adding Your API Keys & Secrets

All secrets are stored as Replit environment variables (never hardcoded). To add your keys:

1. Go to **Tools → Secrets** in the Replit workspace sidebar
2. Add each key listed below

### Required Secrets

| Secret Key | Where to get it | Notes |
|------------|----------------|-------|
| `SESSION_SECRET` | Generate any random 64-char string | Already set |
| `DATABASE_URL` | Auto-provisioned by Replit | Already set |
| `CLERK_SECRET_KEY` | Auto-provisioned by Replit Clerk | Already set |
| `CLERK_PUBLISHABLE_KEY` | Auto-provisioned by Replit Clerk | Already set |
| `VITE_CLERK_PUBLISHABLE_KEY` | Same as CLERK_PUBLISHABLE_KEY | Already set |

### Razorpay Integration

1. Sign up at [https://razorpay.com](https://razorpay.com)
2. Go to **Settings → API Keys → Generate Key**
3. Add these secrets:

| Secret Key | Value |
|------------|-------|
| `RAZORPAY_KEY_ID` | Your Razorpay Key ID (starts with `rzp_test_` or `rzp_live_`) |
| `RAZORPAY_KEY_SECRET` | Your Razorpay Key Secret |

**Test mode:** Use `rzp_test_*` keys during development. Switch to `rzp_live_*` before going live.

The payment flow:
1. Frontend calls `POST /api/payments/create-order` → gets Razorpay order ID
2. Frontend opens Razorpay checkout modal
3. On success, frontend calls `POST /api/payments/verify` to validate signature
4. Backend marks order as `paid` and triggers Shiprocket

### Shiprocket Integration

1. Sign up at [https://app.shiprocket.in](https://app.shiprocket.in)
2. Go to **Settings → API** → copy your API token (or generate one)
3. Add this secret:

| Secret Key | Value |
|------------|-------|
| `SHIPROCKET_TOKEN` | Your Shiprocket API token |

**Note:** If `SHIPROCKET_TOKEN` is not set, orders still process normally — shipments just won't be created automatically in Shiprocket. You can create them manually in the Shiprocket dashboard.

To refresh a Shiprocket token (they expire), update the `SHIPROCKET_TOKEN` secret with the new value.

### Google OAuth (via Clerk)

Google OAuth is managed through Clerk — no separate Google Cloud setup needed:

1. Go to the **Auth** tab in the Replit workspace toolbar
2. Enable **Google** as a social provider
3. For production with your own brand on the consent screen, configure custom OAuth credentials from the Auth pane

---

## Running Locally

```bash
# Install dependencies
pnpm install

# Push database schema
pnpm --filter @workspace/db run push

# Start API server (dev mode)
pnpm --filter @workspace/api-server run dev

# Start frontend (separate terminal)
pnpm --filter @workspace/braxon-india run dev
```

---

## Modifying the Website

### Adding a New Product

Option 1 — Via API (POST as admin):
```bash
curl -X POST https://your-domain.replit.app/api/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Braxon Ultra 3x4",
    "slug": "braxon-ultra-3x4",
    "description": "...",
    "shortDescription": "...",
    "price": 8999,
    "sku": "BRX-U3X4-01",
    "stock": 20,
    "imageUrl": "https://...",
    "imageUrls": ["https://..."],
    "size": "3x4",
    "keyCount": 12,
    "features": ["Feature 1", "Feature 2"],
    "isFeatured": "true"
  }'
```

Option 2 — Direct DB insert via Replit Database tool.

### Adding a New Page

1. Create `artifacts/braxon-india/src/pages/MyPage.tsx`
2. Register the route in `artifacts/braxon-india/src/App.tsx`:
   ```tsx
   <Route path="/my-page" component={MyPage} />
   ```

### Changing Colors / Theme

Edit `artifacts/braxon-india/src/index.css` — all CSS custom properties are defined there.

### Adding FAQ Entries

Insert directly into the `faqs` table via the Replit Database tool, or use the SQL:
```sql
INSERT INTO faqs (question, answer, category, "order") VALUES ('...', '...', 'general', 13);
```

### Updating Download Links

When you publish new firmware, update the `file_url` in the `downloads` table to point to your new file URL (GitHub Releases, S3, etc.).

---

## Deployment

Click **Publish** in the Replit workspace. Replit will:
1. Build the frontend (`pnpm build`)
2. Bundle the API server
3. Apply any schema migrations to production DB
4. Deploy to `your-app.replit.app`

After deploying, add your live Razorpay keys (`rzp_live_*`) to production secrets.

---

## Project Structure

```
artifacts/
  api-server/          Express API backend
    src/
      routes/          One file per resource
      middlewares/     Clerk proxy
      lib/             Logger
  braxon-india/        React + Vite frontend
    src/
      pages/           One file per page
      components/      Shared UI components
lib/
  api-spec/            OpenAPI spec + Orval config
  api-client-react/    Generated React Query hooks
  api-zod/             Generated Zod validation schemas
  db/                  Drizzle ORM schema + client
```

---

## Support

For questions about customization, email: support@braxonindia.com
