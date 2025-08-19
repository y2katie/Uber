# User Flows Showcase

This mini app demonstrates 4 common product flows:

1. Onboarding: Download → sign up/login → intro screens → first action
2. Search & Discover: Explore featured → apply filters → refine → select result
3. Subscription / Upgrade: Use free tier → hit paywall → review plans → enter payment → confirm
4. Notifications & Re‑engagement: Push in‑app notifications and an idle re‑engagement banner

## Run
Just open `flows/index.html` in a browser. No build step required.

## How to use
- Switch flows using the tabs in the header.
- Follow the steps shown in the stepper; each step updates as you progress.

### Onboarding
1) Click "Open App Store" to simulate install
2) Enter email + password and Sign up or Login
3) Use Next/Prev or Finish on the intro carousel
4) Create your first project

### Search & Discover
1) Load Featured items
2) Apply Filters (type, tag)
3) Refine by keyword
4) Click a tile to select a result

### Subscription / Upgrade
1) Use Feature until quota reaches 0 (paywall appears)
2) See Plans
3) Continue to Payment, enter sample card (e.g., 4242 4242 4242 4242, 12/34, 123)
4) Pay and see confirmation

### Notifications & Re‑engagement
- Push Message to add an unread item, Mark All Read or Read each
- Start Idle Timer to show re‑engagement banner after 5s, Resume to dismiss
