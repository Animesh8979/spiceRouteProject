# Spice Route

**[Open the storefront](https://animesh-shukla.dampchicory512.chatgpt.site/spice-route/)** · [Source](storefront/index.html) · [Portfolio](https://animesh-shukla.dampchicory512.chatgpt.site/)

## Run the interactive case study

The browser keeps an eight-item bag. At review time the server validates quantities, recalculates prices from its catalog and adds ₹40 for delivery below ₹500. The checkout is a simulation. No personal data or payment authorization is required.

From the repository root with Node.js 20 or later, run

```sh
node storefront/server.mjs
```

Open [localhost:8080](http://127.0.0.1:8080). The UI and API share the same origin.

## Project notes

An eight-product snack shop built for my AI marketing coursework at IILM University. The storefront lets visitors compare regions, ingredients and prices, then build a box without entering an email address or payment details.

## Try a shopping journey

1. Choose **Find my flavour** and select spicy snacks up to ₹200. The finder should explain that there is no exact match.
2. Switch to mild. Kerala Banana Chips fit the budget at ₹175.
3. Add a pack, refresh the page and open the bag. Increase the quantity to two and check the ₹350 subtotal. The quote adds ₹40 for delivery below ₹500.
4. Review the simulated order. Completing it clears the bag without placing an order.

## How it works

The finder filters the catalog by flavour and price, then picks the lowest-priced match. The bag validates quantities read from local storage and recalculates totals from catalog prices. The storefront uses native HTML dialogs, responsive CSS and plain JavaScript.

Start the local server below to run the new version. The repository uses the original catalog image URLs. The public build serves local copies of those eight images.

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
