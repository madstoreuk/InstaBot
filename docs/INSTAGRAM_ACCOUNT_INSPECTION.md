# Instagram account inspection — InstaBot

**Inspection date:** 3 December 2026  
**Source:** account owner inspected the shop's Instagram app on a tablet and transcribed the visible labels and settings into the project conversation.  
**Evidence status:** direct account UI observations, not independently verified through an API. Do not generalize these options to every Instagram account.

## 1. Account identity and connection context

- Shop account: `@fayniy_svit` (as identified during the account inspection).
- Account type shown by Instagram: Professional.
- Exact professional subtype (Business vs Creator): **not yet confirmed**.
- A mother's Facebook profile is visible in Accounts Center.
- Owner reports there is no separate Facebook Page for the shop.
- The screens inspected so far do not conclusively establish whether a Facebook Page is linked in another Meta business setting.
- Do not create a Facebook Page merely to satisfy an assumption. First complete Meta developer onboarding and verify the actual integration path and asset requirements.

## 2. Professional tools visible in Instagram

The owner reported these sections:

### Main professional tools
- Insights/statistics
- Scheduled content
- Trial Reels
- Live
- Channels
- Branded content
- Partnership ads

### Professional tools
- Advertising tools
- Monetization
- Messaging tools
- Other

### Messaging tools

The Messaging tools section showed:

- Recommended replies
- Saved reply
- Welcome message
- Automatic response
- Frequently asked questions
- Message settings
- Create an ad that opens a conversation
- Manage ads
- Response-time indicator

The current response-time indicator was **“Usually responds within a few minutes.”** It is Instagram's account indicator, not a custom automation.

## 3. Automatic response

Observed screen:

- Heading: “Make a good first impression”.
- Description: send a personalized automatic response to new messages to improve the chance of receiving higher-quality leads.
- **Show automatic response:** OFF.
- **Exclude Story replies:** OFF.
- Text field label: “Reply”.
- Example text: “Hello! We received your message. Thank you for contacting us!”

Interpretation:
- This is a first-contact acknowledgement, not evidence of keyword matching, product lookup, branching conversation logic or inventory integration.
- Both switches were OFF during inspection.
- Do not enable or change settings without owner instruction.

## 4. Welcome message

Observed screen:

- Heading: “Add a welcome message”.
- Description: send individual automatic replies and images to people who message for the first time.
- **Welcome message:** OFF.
- Message field showed a 140-character limit and a current sample text (97/140 characters):
  “Добро пожаловать в профиль ІГРАШКИ 🦄 ТРЕНДОВІ НОВИНКИ 🧸БІГАЮЧІ ТВАРИНКИ 🐕! Давайте пообщаемся.”

Interpretation:
- The screen documents text and image support.
- No buttons, conditional rules or multi-step logic were observed.
- It is a separate first-contact feature from Automatic response. Do not enable both until tested, to avoid duplicate first-contact messages.

## 5. Frequently asked questions (FAQ)

Observed screen:

- Heading: “Add a question”.
- Description: suggest questions that customers can ask at the start of a chat and configure automatic answers.
- Fields: **Question** and **Automatic answer (optional)**.
- The observed example question was “Укажите часы работы”.
- The example answer was “Мы работаем с 10:00 до 16:00 по тихоокеанскому времени”.

The owner tested the interface and confirmed that it allows **four FAQ questions**.

Interpretation and guardrails:
- Treat the four questions as static suggested questions with optional static answers.
- The Pacific Time example is Instagram's placeholder/example, not the shop's real opening hours. Never reuse it as store information.
- No dynamic product, stock, variant or database lookup was observed.
- Prefer the native FAQ for simple fixed answers if useful. Do not build a duplicate FAQ editor in InstaBot.
- The actual customer-facing wording and store facts still require owner approval.

Potential FAQ topics to consider later (not yet approved copy):
1. Доставка
2. Оплата
3. Повернення та обмін
4. Як зв'язатися з менеджером

## 6. Message settings

Observed screen:

### Message requests
- Instagram followers: Requests.
- Other Instagram users: Requests.

### Group chats
- A setting exists for who can add the account to group chats.

### Connected tools
- **Allow access to messages:** OFF.
- The explanatory text says that when enabled, people with approved access to Facebook Pages, Meta Business Suite, Pages Manager, Business Manager, Creator Studio and third-party apps can view and send messages from the Instagram account.

Decision:
- Keep this setting OFF for now.
- It is a broad connected-tools access control, not a connection wizard for InstaBot.
- Do not enable it until Meta app registration, asset access, required permissions, webhook configuration and an explicit owner approval are in place.
- Enabling it alone does not create the app, grant API permissions or register webhooks.

## 7. Statistics snapshot

The owner supplied this account snapshot:

- Period: 26 November–2 December 2026 (last 7 days shown in the app).
- Views: 17.8K.
- Interactions: 573.
- Total followers: 1,687.
- Published content: 1 post, 17 Stories, 18 Reels, 6 ads.

This is a dated observation only. It is not a business KPI target or a requirement for the bot.

## 8. Confirmed implementation boundary

### Prefer Instagram-native tools
- First-contact greeting / acknowledgement.
- Static FAQ questions and answers (up to four observed in this account).
- Saved replies and recommended replies for manual conversations.
- Instagram's own message-request folders and response-time indicator.

Do not duplicate these features in the InstaBot manager interface unless later testing identifies a specific limitation that requires a project-owned fallback.

### InstaBot's distinct responsibilities
- Match a comment keyword such as “ЦІНА” to the correct product.
- Send the correct product response/link when permitted and after launch approval.
- Retrieve current product price, colors, sizes and availability from the project database.
- Offer and manage product-specific restock subscriptions.
- Queue and send restock messages only through an approved Instagram messaging mechanism and within Meta's rules.
- Escalate uncertain or exceptional questions to the manager and pause automation during human takeover.
- Use approved shop/product facts only; never invent answers.

The above are project goals, not claims that the current code is already fully implemented or verified against Meta.

## 9. Meta developer and API status

- The owner has registered at [Meta for Developers](https://developers.facebook.com/).
- Developer registration was confirmed by the owner on 4 December 2026.
- The owner checked My Apps on 8 December and confirmed that no Meta app has been created yet.
- No app permissions have been requested or approved.
- No Instagram account/Page/business assets have been connected to a new app.
- No Instagram webhook has been registered.
- No customer-facing setting has been changed.
- The user has not enabled **Allow access to messages**.

Technical distinction:
- Instagram API with Instagram Login can support the Instagram messaging integration without a linked Facebook Page, subject to the current permissions, app review and account eligibility.
- The documented Marketing Messages flow for out-of-window restock messages has separate Facebook Page / Facebook Login prerequisites. The shop's Page linkage and eligibility remain unresolved.
- Therefore, ordinary Instagram messaging integration and out-of-window restock notifications are separate capability gates. Do not assume the first automatically grants the second.

## 10. Next steps

1. User completes Meta for Developers onboarding with their own Facebook identity.
2. Before creating the app, inspect the exact onboarding choices and confirm the appropriate app/business setup for the current Meta developer flow.
3. Verify whether a Facebook Page exists or is linked anywhere in the business assets; do not infer this solely from Accounts Center.
4. Select the official Instagram Login or Facebook Login path based on the required capabilities. Keep the ordinary Direct integration separate from the Page-dependent Marketing Messages requirement.
5. Configure only the permissions actually needed; then complete required App Review / business verification steps.
6. Configure and test webhook verification and message events using a test account.
7. Only when ready, ask the owner to enable **Allow access to messages** and complete the account authorization.
8. Test inbound message receipt, outbound reply, comment private reply and any supported restock opt-in independently. Do not claim success before live tests confirm it.

## 11. Change safety

Until explicitly approved:
- Do not change Instagram greeting, automatic response, FAQ, message-request or connected-tools settings.
- Do not enable **Allow access to messages**.
- Do not create or publish a Facebook Page or Meta app on the owner's behalf.
- Do not request permissions, connect business assets, register webhooks or send customer-facing test messages.
- Do not publish Instagram Shop or expose product links to customers.
- Do not store credentials, access tokens or recovery codes in GitHub.


## 12. Professional Dashboard inspection — 8 December 2026

**Source:** owner-provided screenshot of the Instagram app's “Ваша панель” (Professional Dashboard), captured on 8 December 2026 at approximately 16:27 UTC. These are direct visual observations from this account.

### Tabs visible
- Главная (Home)
- Результативность (Performance)
- Контент (Content)
- Аудитория (Audience)

### Home summary visible
The selected period is **30 days**. The dashboard shows:
- Views: **85,283**, with **+24.2%** compared with the previous period.
- Followers: **1,701**, with **+4.9%** compared with the previous period.
- Net follower growth: **+77**.
- A views trend chart spanning 8 November to 7 December.

This is a new dated snapshot and supersedes neither the earlier 26 November–2 December seven-day snapshot nor any other historical snapshot. The periods differ.

### Professional Dashboard tool cards visible
- Account status — green check indicator.
- Advertising tools.
- Ad statistics.
- Monetization.
- Monthly overview.
- Scheduled content.

**Interpretation limits:**
- The green check is an observed positive account-status indicator; the detailed account status/restrictions page has not yet been opened.
- The Monetization card proves the dashboard exposes a monetization entry point, not that the account is eligible for any specific monetization product or currently earns money.
- Scheduled content proves a scheduled-content entry point exists; the exact supported content types, editing controls and limits have not yet been inspected.
- The screenshot does not establish what features are available inside Performance, Content or Audience tabs.

### Next inspection actions
1. Open **Account status** and inspect whether all sections show eligible/green status and whether any restrictions or recommendation limitations are listed. Do not appeal or change anything.
2. Open **Scheduled content** and inspect supported post types, calendar/list view, editing, rescheduling and deletion options. Do not modify or publish anything.
3. Inspect **Content**, **Performance** and **Audience** tabs and record the metrics, filters and available breakdowns.
4. Open **Monetization** only to inspect which products/features are listed and any eligibility status; do not enrol or activate anything.
5. Inspect **Advertising tools** and **Ad statistics** only if needed after the organic account capability inventory.

No account setting, scheduled post, ad, monetization enrollment or customer-facing content was changed during this inspection.


## 13. Account Status inspection — 8 December 2026

**Source:** owner-provided screenshot of the Instagram app's “Статус аккаунта” page, captured on 8 December 2026 at approximately 16:28 UTC. Direct account UI observation.

Instagram displays the overall message:

> Ваш аккаунт соответствует нашим правилам

The explanatory text says there is no removed content or messages, no feature restrictions and no recommendation restrictions.

All five visible categories have green checkmarks:
1. **Функции**
2. **Удаление контента и сообщений**
3. **Соответствие условиям для рекомендаций**
4. **Доступность для людей младше 18 лет**
5. **Монетизация**

Interpretation:
- At the time of inspection, the account status page reports no current restrictions in these five categories.
- The green check beside Monetization indicates a positive account-status check in this section; it does **not** establish eligibility for every monetization product, enrollment, or earnings.
- The screenshot does not show the detailed subpages behind each category. Those details remain uninspected.
- Do not appeal, change account settings, or enrol in monetization as part of this inspection.

### Next inspection
Continue with the **Scheduled content** card from Professional Dashboard. Inspect supported formats and management actions (view, edit, reschedule, delete) without changing or publishing any scheduled item. To conserve screenshot allowance, the owner can type the visible options/statuses instead of sending another screenshot.


### Follow-up clarification — 8 December 2026

The owner clarified that there are no separate management buttons visible on the Professional Dashboard itself. The Scheduled content card is an entry point; its destination screen and available controls have not yet been inspected. Do not infer that scheduling controls are absent from the feature entirely based only on the dashboard card.
