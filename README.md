# Spice Route

**[Open the storefront](https://animesh-shukla.dampchicory512.chatgpt.site/spice-route/)** · [Source](storefront/index.html) · [Portfolio](https://animesh-shukla.dampchicory512.chatgpt.site/)

### Reopen a bag and get a fresh quote

Save a tasting box, change the quantities and restore your copy. The saved record contains eight quantities. Price, delivery, receipt and mock payment details are excluded. Restore replaces the local bag and runs a new price check before completion. Completing a demo keeps the saved copy until you delete or replace it.

Open [Saved work](https://animesh-shukla.dampchicory512.chatgpt.site/spice-route/#saved) on the hosted demo. Sign in with ChatGPT before starting. The public demo stays available to guests. Each signed-in visitor has one optional copy for this project. A stale edit from another tab cannot overwrite a newer save. You can download or delete your copy.

The hosted application uses a [project-specific validator](storefront/checkpoint.mjs) and stores account-scoped data in D1. The local workbench runs without access to hosted identities or user records. To check a downloaded file offline, run the following commands from this repository. They check consistency, not authorship.

```sh
node --test storefront/checkpoint.test.mjs
node storefront/check-save.mjs spice-route-save.json
```

### When two tabs disagree

Open [the shop](https://animesh-shukla.dampchicory512.chatgpt.site/spice-route/#shop) in two tabs. Review an order in one, then change a quantity in the other. The review returns to the latest bag and requires a fresh price check. A verified quote expires after five minutes. A failed check preserves the items.

Run `node --test storefront/checkout.test.mjs`. The checks cover price mismatches, stale replies, expired quotes and changed quantities before completion. Local storage provides best-effort synchronization, not a transactional order database. No payment, customer record or purchase leaves the browser.

Built by **Animesh Shukla** for AI marketing coursework at IILM University.

## Build a box around a favourite

[Open the tasting box](https://animesh-shukla.dampchicory512.chatgpt.site/spice-route/#tasting). Pick three packs and a ₹1,000 budget. Include Kerala Banana Chips and leave out Malabar Pepper Cashews. With an empty bag the solver finds ten options. Each respects the region rule, quantity limits and delivered budget.

The solver enumerates feasible combinations before ranking them by flavour variety and cost. The suggested mix includes delivery and any existing bag in its budget. If no mix fits, the storefront distinguishes conflicting choices from a budget shortfall. Preferences apply only to new box suggestions. They do not change saved items or certify dietary safety.

Run `node --test storefront/checkout.test.mjs`. Across all 168 combinations of box size, one required snack and one excluded snack, the constrained results must equal exhaustive enumeration followed by filtering.

## One bag, three people

[Try a group order](https://animesh-shukla.dampchicory512.chatgpt.site/spice-route/?packs=1#shop). Add a ₹175 pack of banana chips to an empty bag, choose **Split the bag with friends**, set three people and assign the chips to person two. The ₹40 delivery fee splits into ₹13.34, ₹13.33 and ₹13.33. The second person owes ₹188.33. Together the three amounts come to exactly ₹215.

Shared items and delivery are pooled before rounding once in integer paise. The first diners take any spare paise. Splitting a bill changes neither the saved bag nor the server’s checkout quote. No payment or contact details are collected.

Run `node --test storefront/checkout.test.mjs`. The group checks exercise 448 two-pack combinations across group sizes two through eight, with and without free delivery.

### Follow a checkout into the accounts

After completing a demo order, choose **Trace in LedgerPulse**. The link carries just the simulated total in a URL fragment. It sends no products, payment choices or customer information to a backend. The [settlement desk](https://animesh-shukla.dampchicory512.chatgpt.site/ledgerpulse/#spice-390) uses that amount to show matched deposits, a higher fee, a missing deposit and an offsetting bank error. Download the three statements to reproduce the reconciliation. No money moves.

## Build a tasting box

Pick two, three or four snacks and a limit for the whole bag. Each box visits a different region per pack. The builder looks for the widest flavour range first, then the lowest delivered price. **Another mix** cycles through other combinations that fit. If nothing fits, the shop shows the minimum total and lets you decide whether to raise the budget.

| Example with an empty bag | Snacks | Delivery | Total |
| --- | ---: | ---: | ---: |
| Kerala Banana Chips and Punjabi Mixture | ₹370 | ₹40 | ₹410 |
| Add Vidarbha Chilli Mix to those two | ₹595 | Free | ₹595 |

The second combination fits a ₹750 limit. With a ₹195 packet already in the bag, the same three additions would cost ₹790 in total. The shop leaves the original bag intact until you accept a higher limit or choose a smaller box. You can undo a box addition before the next bag edit.

## Run the interactive case study

The browser keeps an eight-item bag. At review time the server validates quantities, recalculates prices from its catalog and adds ₹40 for delivery below ₹500. The checkout is a simulation. No personal data or payment authorization is required.

From the repository root with Node.js 20 or later, run

```sh
node --test storefront/checkout.test.mjs
node storefront/server.mjs
```

Open [localhost:8080](http://127.0.0.1:8080). The UI and API share the same origin.

## Try a shopping journey

1. Choose **Find my flavour** and select spicy snacks up to ₹200. The finder should explain that there is no exact match.
2. Switch to mild. Kerala Banana Chips fit the budget at ₹175.
3. Add a pack, refresh the page and open the bag. Increase the quantity to two and check the ₹350 subtotal. The quote adds ₹40 for delivery below ₹500.
4. Review the simulated order. Completing it clears the bag and offers a plain-text demo receipt. The receipt stays on your device.

## How it works

The finder filters the catalog by flavour and price, then picks the lowest-priced match. The box builder checks every eligible combination of distinct regions and skips products already at the 20-pack limit. The browser validates saved quantities. At checkout it compares each returned line, delivery fee and total against the current bag. A mismatch preserves the bag for a fresh quote.

The tests compare the storefront's box combinations with a separate enumeration of the catalog and validate each total against the server. They also exercise undo, corrupted storage, stale responses and the receipt. The storefront uses native dialogs and honours reduced-motion settings. This repository uses the original catalog image URLs. The public build serves local copies of those eight images.

## Marketing analysis

I tested a conversion model on 800 synthetic records in Akkio. The [recorded accuracy](akkio_predictor_accuracy_screenshot.png) was 78.4%. This was a classroom experiment. The storefront uses the transparent matching rules above.

## Earlier course version

The original files remain at the repository root. The notes below describe that implementation, including its external services.

<details>
<summary>Original implementation notes</summary>

## 📧 Where Do Email Addresses Go?

The recommendation quiz captures email addresses via **Formspree**.

### How to Set It Up:
1. Go to [formspree.io](https://formspree.io) and create a **free account**
2. Click **+ New Form** → name it "Spice Route Leads"
3. You'll get a form endpoint like: `https://formspree.io/f/xyzabc123`
4. Open `index.html` and find line with `action="https://formspree.io/f/xlganjkg"`
5. Replace `xlganjkg` with **your form ID**
6. Save and redeploy

### Where to See Submissions:
- Go to [formspree.io/forms](https://formspree.io/forms)
- Click your form
- All email submissions appear with:
  - **Email address**
  - **Product recommendation** (which products were suggested)
  - **Timestamp**
- You can also get **email notifications** for each submission
- Free tier: **50 submissions/month**

---

## 📊 Where Do Visitor Logs Go?

The site uses **GoatCounter** — a free, privacy-friendly analytics tool (no cookies, GDPR compliant).

### How to Set It Up:
1. Go to [goatcounter.com/signup](https://www.goatcounter.com/signup)
2. Enter site code: `spiceroute`
3. Enter your email and create account
4. Your dashboard will be at: **https://spiceroute.goatcounter.com**

### What You'll See in the Dashboard:
| Data | Description |
|------|-------------|
| **Page Views** | Total visits to each section |
| **Unique Visitors** | How many different people visited |
| **Browsers** | Chrome, Edge, Safari, Firefox breakdown |
| **Devices** | Desktop vs Mobile vs Tablet |
| **Locations** | Country and city of visitors |
| **Referrers** | Where visitors came from (Google, direct, etc.) |
| **Screen Sizes** | What screen resolutions visitors use |

**No cookie banners needed.** GoatCounter is fully privacy-compliant.

---

## 🛒 How the Payment Gateway Works

This is a **demo checkout** — no real money is charged. The checkout flow demonstrates:

1. **Add products to cart** → Cart drawer slides out from the right
2. **Review cart** → See items, prices, total, remove items
3. **Proceed to Checkout** → Full checkout form opens:
   - Shipping details (name, phone, email, address, city, PIN)
   - Payment method selection (COD / UPI / Card)
4. **Place Order** → Animated success screen with order ID
5. **"This is a demo"** notice is clearly shown

> For a real payment gateway, you would integrate Razorpay (₹0 setup, 2% per transaction) by adding their checkout script. This is outside the scope of an academic project.

---

## 🚨 How the Crisis Alert System Works

Designed to demonstrate "Hour 0" incident response times, the Crisis Response Protocol operates entirely outside of normal email queues.
1. **The Trigger:** A prominent red "🚨 Report a Crisis" link in the footer signals radical transparency.
2. **The Form:** Located at `crisis-alert/index.html`, customers enter their Full Name, Batch Number, and Issue Description.
3. **Automated WhatsApp Handoff:** JavaScript instantly formats the report into a structured incident ticket and leverages the `wa.me/` API to route the emergency message directly to the Safety Officer's WhatsApp number (`+91 8979472393`) for immediate intervention.

---


</details>
