# Anagennisi — Prompts Stitch V2 (reconstruídos das telas)

![Anagennisi: app da comunidade da igreja](assets/banner.svg)

Os prompts que geraram as 25 telas de [design/telas/](design/telas/) foram perdidos. Estes foram **reconstruídos a partir das próprias telas** (cores medidas nas imagens, textos, estrutura e vocabulário). Servem para gerar de novo no nível dessas telas; o pacote antigo ([STITCH-PROMPTS.md](STITCH-PROMPTS.md)) fica como referência. Nomes e textos são fictícios.

**Como usar:** cole primeiro o **Prompt Mestre** em um projeto novo do Stitch; depois uma tela por vez. Só o verde `#4A7C59` e o fundo `#FAF9F6` foram medidos nas imagens; o ferrugem, a areia, a sans e a serifa são estimados a olho.

## O que dá a cara dessas telas

1. **Versículo âncora** em quase toda tela (cartão areia, barra ferrugem à esquerda, itálico serifado).
2. **Vocabulário** "Sanctuary", "Rhythms", "Circle", "Gathering", "Walk".
3. **Serifa só para escritura** (versículos, Bíblia, devocional); o resto em sans.
4. **Verde sálvia e ferrugem** com parcimônia; fundo quente; cartões brancos de 20 a 24 px.
5. **Estados ricos:** lista de espera, pagamento pendente, check-in com desfazer, mini player.

---

## Prompt Mestre (colar primeiro)

```
I'm designing a church community mobile app called "Anagennisi" (mobile 390 wide, English UI). The visual language is "Sanctuary": calm, warm, unhurried, never corporate and never gamified. Every screen I send afterwards must follow this system exactly.

BACKGROUND & SURFACES
- Page background warm off-white #FAF9F6. Cards pure white #FFFFFF with 20-24px radius, a 1px warm hairline (#ECE8E1) and a very soft shadow. Inset "quiet" panels in warm sand #F2EFEA (used for secondary info inside cards, quotes, and summaries). No dividers between list rows; separate with whitespace.
- Generous spacing: 20px side margin, 16-24px between sections, 18-20px card padding.

COLOR
- Primary: soft sage/forest green #4A7C59 (pressed #3F6B4D, light tint #E3EFE6) for primary buttons, active chips, toggles, progress bars, active nav pill, links.
- Secondary: warm terracotta/rust #A84A32 (light tint #FBE9E4) used sparingly: LIVE and urgency badges, "Pending" states, the quote accent bar, saved highlights, one rust button for payment-type actions.
- Text: near-black warm #1F1D1A; muted #6B665F. Success green, amber for waitlist (#B7791F on #FFF4DC), muted red for errors.

TYPOGRAPHY
- UI and headings: a clean humanist geometric sans (like Plus Jakarta Sans): headings 600, body 400, section labels in uppercase 11-12px with letter spacing (e.g. "SERVICE RHYTHMS", "DAILY ANCHOR SCRIPTURE").
- Scripture, verses and quoted passages: an elegant serif (like Newsreader or Lora), italic for quotes, roman with small superscript verse numbers for Bible text. This serif is what makes scripture feel special: never use it for UI.

SIGNATURE ELEMENT - THE ANCHOR VERSE: almost every screen shows one short scripture in a quiet card: warm sand background, a 3-4px rust vertical bar on the left edge, a small rust quotation-mark glyph, the verse in italic serif, and the reference in small rust or muted text with a theme label (e.g. "Galatians 6:2 · Sanctuary Circle", "Hebrews 10:25 · Sanctuary Rhythm Anchor"). The verse always fits the screen's theme.

VOICE: gentle and contemplative. Use "Sanctuary", "Rhythm(s)", "Circle(s)", "Gathering(s)", "Walk", "Fellowship", "Gather" instead of corporate words. Examples: "Peace be with you, Stella", "Quiet Rhythms", "Prayer Wall", "Stories of Grace", "Sanctuary Walk". Names are fictional: Stella Vance, Pastor Julian Vance, Pastor Sarah Lin, Marcus Vance, Elena Rostova, Eleni Vasiliou; campus "Main Sanctuary Campus", retreat "Spring Contemplative Silent Retreat 2026" at St. Francis Center, Grove Valley.

COMPONENTS
- Buttons: fully rounded pills, primary solid green with white text and an arrow or icon, secondary sand fill, tertiary text. Large full-width primary buttons are 52px tall.
- Chips: pills; selected = solid green with white text; unselected = sand fill. Status chips are small tinted pills with an icon (green Confirmed, amber Waitlisted, rust Pending Payment).
- Icons: thin outline, rounded caps, consistent 1.75px stroke, each inside a soft circular tint (green tint or rust tint) when used as a card icon.
- Avatars: round with a subtle ring; photos of diverse adults, warm natural light.
- Photos: warm architectural and community photography (timber sanctuary, garden gatherings, candlelit rooms) with 20px radius and a soft bottom gradient when text overlaps.
- Bottom navigation (all main screens): Home, Events, Groups, Give, Profile; icons with labels; the active tab is a filled green pill with white icon and label.
- Top bar: back arrow or avatar at left, screen title or "Anagennisi" wordmark in green, search / filter / bell icons at right (the bell has a small rust dot when unread).
- Empty states: a small leaf icon in a green circle, a friendly line, and a pill button.

Do not generate a screen yet. I will send one prompt per screen.
```

---

## 1. Home

```
Design the HOME screen. Top bar: round avatar with a small green online dot, wordmark "Anagennisi" in green, a "Sanctuary" label above it, bell with rust dot and a three-dot menu. Greeting card: date chip "Sunday, October 18" with a small leaf icon in a green circle at the right, a large heading "Peace be with you, Stella" (Stella in green), and the anchor verse (Colossians 3:14 · Morning Devotion). Section "Today at Anagennisi" with a rust bullet. Card 1: "Daily Devotional" chip, "Colossians 3:12-14", title "Walking in Gentle Grace", two lines of excerpt, buttons "Listen • 4 min" (sand) and "Read Devotional →" (green). Card 2: a date block "SUN 18", "10:00 AM • Sanctuary", "Community Worship & Fellowship" and a rust-tinted "RSVP" pill. Section "Community Pathways" with a 2x2 grid of white cards, each with a tinted icon circle, title and one-line subtitle: Prayer Requests "Share & support", Sermons & Media "Recent teachings", Groups & Circles "Find your tribe", Give & Tithe "Generosity". Bottom navigation with Home active.
```

---

## 2. Login

```
Design the LOGIN screen. A soft pale-green radial glow behind the top of a warm off-white page. Small label "SANCTUARY WALK" with a green dot at top left and "Need Help?" with a help icon at top right. Centered: a round white badge with a green dove-and-leaf mark, "Anagennisi" as a heading, "Sanctuary & Community" in green, and "Welcome home. Sign in to your community walk." in muted text. A white form card: label "Email Address" with an input showing a mail icon, "sarah.lin@community.org" and a green check, helper "We'll never share your sanctuary email."; label "Password" with a lock icon, masked dots and an eye icon; right-aligned green link "Forgot password?"; a full-width green pill "Sign In →"; a divider "OR"; a sand pill "Create Account" with a user-plus icon. Below the card an anchor verse (Matthew 11:28 · "Come to me, all you who are weary and burdened, and I will give you rest."). Footer links "Campus Assistance / Pastoral" and "Privacy & Sanctuary".
```

---

## 3. Sign Up

```
Design the SIGN UP screen, step 1 of 1. Back arrow at left and centered "Step 1 of 1" at the top, pale-green gradient at the top of the page. Centered round green-tint badge with a sprouting-leaf icon, heading "Join the Sanctuary", subtitle "We welcome you into shared fellowship, prayer, and community life." A white form card with: "First Name" and "Last Name" side by side (user icons, placeholders Sarah / Miller), "Email Address" (mail icon), "Password" (lock, eye icon, helper "At least 8 characters with peace and security"), "Campus Affiliation" as a select showing "Main Sanctuary Campus" with a building icon and chevron, a checked green checkbox "I agree to walk in fellowship according to our Community Guidelines & Privacy.", and a full-width green pill "Create Account →". Below: "Already have an account? Sign In" and a lock-icon note "Your reflections and personal records remain private and secure."
```

---

## 4. Events

```
Design the EVENTS list screen ("Gatherings & Events"). Top bar: avatar, "Anagennisi" with "Main Sanctuary Campus ⌄", search, filter and bell icons. Heading "Gatherings & Events" with a green pill "October 2024" at right. Filter chips: "All Events" (selected), "This Week", "Worship & Services", "Outreach". Anchor verse (Matthew 18:20, "For where two or three gather in my name, there am I with them.", Fellowship Season). Event cards (white, 24px radius): (1) full-width photo of a garden potluck with chips "Featured Gathering" and "Harvest Week", date overlay "SUN, OCT 25 • 10:00 AM", title "Autumn Harvest Fellowship & Potluck", description, location row "The Grove Garden & Fellowship Hall", overlapping avatars "+48 attending" and a green "✓ Going" pill; (2) photo of a timber sanctuary with a rust badge "LIVE IN 2 DAYS", "WED, OCT 21 • 7:00 PM", "Midweek Contemplative Prayer & Taizé", description, "Chapel of Peace & Online Stream", "Open seating" and a sand "RSVP Now →" pill; (3) bakery-kitchen photo with chip "Hands of Hope", "SAT, OCT 24 • 8:30 AM", category label "OUTREACH & MERCY", "Neighborhood Bread & Grace Drive", rust dot "24 spots left" and "RSVP Now +". End with a card "Looking for past recordings or groups?" with link "View Sermon Audio Archive >". A mini audio player docked above the bottom nav ("The Unhurried Rhythms of Grace", Pastor Julian • Oct 18, replay-15 and green play button). Bottom nav with Events active.
```

---

## 5. Give

```
Design the GIVE screen. Header: small label "ANAGENNISI SANCTUARY", title "Generosity & Giving", a receipt icon button. Anchor verse card with a plain sentence first: "Every gift nurtures our shared communion table, fuels neighborhood mercy, and sustains those walking through tender seasons." then the italic verse "Each of you should give what you have decided in your heart to give, not reluctantly or under compulsion." (2 Corinthians 9:7). Main white card: segmented control "One-time" (selected green) / "Recurring"; label "Select Amount" with "All gifts tax-deductible"; four pills $25, $50, $100 (selected, with check), $250; a custom amount field "$ 100.00 USD"; "Direct your gift to" with "5 funds active" and chips "General Sanctuary Fund" (selected), "Neighborhood Mercy"...; a payment source row "Apple Pay • Visa 4218 — Default payment source" with "Change"; a checked option "Cover 2.1% processing fee ($2.10) so 100% directly reaches ministry."; a full-width green pill "♡ Give $102.10"; a lock note "256-bit encrypted • Tax-deductible contribution". Below: "Recent Giving" with chip "3 this year" and "$320.00 total", rows with a green check circle, fund name, date • type, amount and a download icon (General Sanctuary Fund Oct 12 • One-time $100.00; Neighborhood Bread & Grace Sep 28 • Outreach $120.00). Bottom nav with Give active.
```

---

## 6. Prayer Requests

```
Design the PRAYER REQUESTS screen. Top: avatar, "Anagennisi" with "Prayer & Care Community", bell with dot. Anchor verse "Carry each other's burdens, and in this way you will fulfill the law of Christ." — Galatians 6:2. A pill segmented control "Prayer Wall 18" (selected) / "My Requests 3". Section "Sanctuary Circle •" with "Filter by topic". Request cards: avatar, name, relative time, a "Shared" visibility chip at the right, a topic tag chip (Healing & Comfort, Family & Guidance, Thanksgiving & Praise), the request text, then a footer with a green pill "28 praying" (praying-hands icon) and a text action ("Light Candle", "Reflect", "Rejoice"). Cards: Elena Rostova (Healing & Comfort, "Please lift up my mother Clara as she undergoes surgery this Thursday morning, and for steady peace over our family."), Marcus Vance (Family & Guidance, 14 praying), Julian & Maria (Thanksgiving & Praise, 42 praying). A full-width green pill "+ New Prayer Request" pinned above the bottom nav. Bottom nav with Groups active.
```

---

## 7. Community feed

```
Design the COMMUNITY feed (combines prayers and testimonies). Top bar: back arrow, "Anagennisi / Community" (green, with "Sanctuary Prayer & Praise" below), search, bell with rust dot. Anchor verse card "Bearing one another's burdens and celebrating God's goodness in joyful fellowship." — Galatians 6:2 · Sanctuary Circle. A composer row: a sand rounded field "Share a prayer need or answered praise..." with a green round "+" button. Segmented chips "All Gathered" (selected), "Prayers", "Testimonies". Feed cards: (1) Sophia Mavros, 20m ago, green tag "Prayer Need", sub-tag "Family & Health", paragraph about her mother's hip surgery, footer green pill "♥ Praying with you (18)" and text link "Prayer Wall →"; (2) David & Elena Vance, 2h ago, rust tag "Testimony of Grace" with a sparkle icon and "Answered Prayer", a sand pill "Celebrating God's Timely Provision", a long paragraph about finding work after eight months, and a link "Read full reflection". A thin rust gradient line on top of testimony cards.
```

---

## 8. Testimonials

```
Design the TESTIMONIALS list ("Stories of Grace"). Top bar: back arrow, "Anagennisi / Community Circle", bell with dot, user avatar. Small rust label "LIVING TESTIMONIES" with an icon, heading "Stories of Grace", subtitle "Bearing witness to healing, quiet provision, and answered prayers within our fellowship." Anchor verse (Revelation 12:11 · "Theme of the Month"). Filter chips: "‹ All Stories" (selected), "Healing & Recovery", "Answered Prayer"... Story cards: avatar with a green verified check, name (Maria Santos), "Yesterday • East District Campus", a three-dot menu, a long testimony paragraph, topic tags "#Healing & Recovery" (rust text) and "Pediatric Ward" (sand chip), and a footer with reaction pills "Amen 58", "♥ Encouraging 34", a bookmark and a share icon. A second card for David & Grace Chen (3 days ago, Main Sanctuary) about unemployment. Include a fixed pill button "Share Your Testimony" above the bottom nav.
```

---

## 9. Groups

```
Design the GROUPS screen ("Groups & Circles"). Top bar: avatar, "Anagennisi", search, filter and bell icons. Heading "Groups & Circles", subtitle "Fellowship & spiritual walk together", campus select "Main Sanctuary Campus ⌄" at right. Chips: "All Groups" (selected), "Bible Study", "Young Adults", "Couples"... Section "My Groups" with a green count "2" and "Circles you walk with": horizontal cards with a date chip "Thursdays • 7:00 PM", a chat icon, "East District Fellowship", a rust dot "Next: Oct 24 at The Grove", overlapping avatars "+8" and "Circle Hub ›"; a second card "Taizé & C…". Anchor verse (Matthew 18:20 · Fellowship Theme). Section "Discover Groups" with "View Directory" and subtitle "Find a community to share life, study scripture, and pray". Discover card: green tag "Young Adults • Age 20s-30s", "16 members", title "Young Adults Living Word", description, a sand panel with "Wednesdays @ 7:30 PM" and "Home of Marcus & Elena (East District)", leader avatar "Leader Marcus Vance" and a green pill "Request to Join". Bottom nav with Groups active.
```

---

## 10. Group chat

```
Design the GROUP CHAT screen. Top bar: back arrow, group name "Contemplative Fellowship" with a green dot, "12 members • Hearth Room" under it, search and info icons. A dismissible pinned card on top: calendar icon, rust label "Next Gathering", "Thu, Nov 13 • 7:00 PM", "Hearth Room & Patio • "The Unhurried He…"", a chip "✓ You're attending" and a link "Details". Date separators in sand pills ("Yesterday, November 11", "Today, November 12"). Messages: others on the left in warm-gray bubbles with a small avatar and bold name plus a green "Host" chip for Marcus Vance (text about 10 minutes of silent contemplative prayer), Elena Rostova asking to keep Sarah's mother in prayer, including a nested quoted "Shared Petition" panel with a prayer line and a 🙏 4 reaction; Mateo Gomez's reply and timestamps; own messages right-aligned in solid green with white text ("Thank you Mateo! I'll bring along 6 printed…"). Composer at the bottom: text field, attachment icon and a green send button.
```

---

## 11. Schedule

```
Design the SCHEDULE screen ("Weekly Schedule"). Top bar: avatar, "Anagennisi", a campus pill "Main Sanctuary Campus ⌄" with a pin, bell. Heading "Weekly Schedule" with a green chip "Active Rhythm", subtitle "Recurring weekly gatherings, liturgy & fellowships". Anchor verse (Hebrews 10:25 · Sanctuary Rhythm Anchor). Label "Select Gathering Day" with "View Full Month"; a day selector SUN 3 (selected, green, dot), MON 1, TUE 2, WED 2, THU 2, FRI 1. Section "Sunday Gatherings" with rust chip "3 Services" and "Today". Service cards: clock icon + "8:30 AM – 9:45 AM", a chip "Communion", location "Main Sanctuary • Chapel of Peace", title "Morning Liturgy & Communion", description, tags "Traditional", "In-Person & Stream", leader line "Pastor Julian Vance", and an expandable row "Add to Calendar ⌄"; second card "10:30 AM – 12:00 PM" with a chip "Live Stream", "Contemporary Worship & Word"; third a quiet evening Taizé hour. Bottom nav.
```

---

## 12. Bible reader

```
Design the BIBLE READER screen. Top bar: back arrow, a version pill "ESV ⌄", the title "Holy Scripture" in green serif, a "Plans" pill with a book icon and a search icon. Reference selector: three small rounded chips "John · 3 · 16" with steppers, plus "AA" text-size and a green round audio button. A sand panel "Today's Reading Rhythm — Gospel of John • Day 4 of 21" with a rust dot and chevron. Centered rust uppercase label "THE GOSPEL ACCORDING TO", heading "John 3" in sans, italic serif subtitle "Jesus Teaches Nicodemus", a short divider. Then the passage in a large elegant serif with generous line height (about 20px, 1.7) and tiny rust superscript verse numbers ("1 Now there was a Pharisee, a man named Nicodemus..."), continuing through verse 17. A saved highlight: verses 16-17 inside a light salmon #FBE9E4 rounded block with a rust left bar, and a footer row "SAVED HIGHLIGHT" at left and "John 3:16–17" at right. Bottom nav.
```

---

## 13. Reading plans

```
Design the READING PLANS screen. Top bar: back arrow, "Reading Plans" with "Spiritual Rhythms & Scripture Paths" below, search and filter icons. Chips: "All Plans" (selected), "In Progress 2", "Gospels", "Conte…". Section "● Your Active Rhythms" with "2 Ongoing". Active plan card: chip "Daily Journey", "21 Days • Day 4", a book icon button, title "The Gospel of John: Walking in the Light", a green progress bar "Progress 19% (Day 4 of 21)", a sand panel with a sun icon "TODAY'S READING — John 3:1-21 (Nicodemus & New Birth)", full-width green pill "Continue Reading →". Second card "Contemplative • 14 Days • Day 9", "Psalms of Quiet Surrender", "64% completed", "TODAY'S READING Psalm 46 (Be Still and Know)", outline pill "Continue Reading →". Section "Explore Scripture Journeys — Guided reflections rooted in community": cards with a rust "♥ Community Favorite" chip, "7 Days • 10 min / day", "The Sermon on the Mount: Kingdom Ethic", description, "Curated by Pastor Sarah Lin" and a green pill "+ Start Plan"; "Sanctuary Rhythm" chip "Sabbath & Unhurried Rest"; "Epistles" "Paul's Prison Letters of Joy". Bottom nav.
```

---

## 14. Devotional (daily)

```
Design the DAILY DEVOTIONAL screen. Top bar: back arrow, "Daily Devotional" with a green subtitle "Spiritual Rhythms", a calendar icon and a bookmark icon. A rust-tint pill "Season of Kingdom Belonging • Day 18", a large date heading "Wednesday, November 12, 2026". A sand card with a rust flame icon: "5-Day Devotional Rhythm — Completed 18 of 24 days this season" and a green "● Active" label. A white card with a left accent shadow: label "DAILY ANCHOR SCRIPTURE" and a quote glyph, the verse in large italic serif ("Do not be anxious about anything, but in every situation, by prayer and petition, with thanksgiving, present your requests to God..."), "Philippians 4:6–7 (NIV)" and a sand pill "▶ Listen • 3 min audio guide". Next card: Pastor Julian Vance (avatar, "Senior Pastor, Central Campus"), title "The Peace of Quiet Surrender", and a long reflection paragraph in sans.
```

---

## 15. Devotional journey

```
Design the DEVOTIONAL JOURNEY screen (history). Top bar: back arrow, "Devotional Journey" with "Past reflections & scripture archive", search and filter icons. A white card: green chip "Monthly Rhythm", heading "November 2026", "22 days walked with God", a circular green progress ring "73%". Two sand stat tiles: flame icon "Current Streak 5 Days" and trophy icon "Longest Streak 14 Days". A "Devotional Calendar" card with a month switcher "‹ Nov ›", a 7-column grid S-M-T-W-T-F-S: completed days in solid dark green, recent days in light green, the current day (12) ringed, future days in pale outline, small dots for special liturgy days; legend "Completed", "Missed", "★ Special Liturgy". Then "Recent Devotionals — Archived scriptures & thoughts" with a Filter control and rows: date • "Yesterday", a green "✓ Read" chip, "Note added" link, title "Rooted in Quiet Soil", reference "Jeremiah 17:7–8" in green, author "Pastor Sarah Lin" and "4 min read".
```

---

## 16. Sermons

```
Design the SERMONS screen ("Sermons & Media"). Top bar: back arrow, title "Sermons & Media" in green, search icon and headphones icon. A large "LIVE NOW" card: photo of a candlelit sanctuary with a rust pill "● LIVE NOW — Sunday 10:30 AM" and a pill "342 online"; below it "TODAY'S HOMILY" in rust, title "The Table of Hospitality: Dwelling in Grace", "Pastor Julian Vance • Main Sanctuary", buttons "▶ Watch Now" (green) and "Audio Only" (sand), small note "Broadcast automatically streams during live gatherings." Section "Recent Messages — Gathering reflections & teachings" with "View All" and a horizontal row of cards (video thumbnail with a play icon and "38 min", chip Video/Audio, "The Unhurried Way • Part 3", title "Walking in Quiet Faith", "Pastor Sarah Lin  Nov 9, 2026"). Anchor verse (John 15:5, "I am the vine; you are the branches..."). Section "Sermon Archive — Explore the collection by topic, scripture, or voice" with a search field "Search by title, scripture, or speaker..." and chips "All Topics", "Current Series", "Spiritual Formation". Archive rows: round thumbnail with play and duration, rust "Rooted & Receptive • Week 4", title "Living From the Center", "Pastor Julian Vance", chips "John 15:1–8 • Oct 19, 2026", "Study Guide PDF" link and download/bookmark/share icons. A mini player docked above the bottom nav.
```

---

## 17. Sermon player

```
Design the SERMON PLAYER screen. Top bar: back arrow, small label "NOW PLAYING", title "The Unhurried Way • Ep…", cast and share icons. A 16:9 video player with rounded corners showing a candlelit chapel, a "● 1080p HD" chip, a settings gear, a green scrubber at 14:28 / 38:45, speed "1.0x", chapters icon, a large green pause button in the middle, a grid-menu and fullscreen icons. A segmented toggle "Video" (selected) / "Audio Only". Card: rust label "SERIES: THE UNHURRIED WAY", title "Walking in Quiet Faith", Pastor Sarah Lin with avatar and "Main Sanctuary Campus • Nov 9, 2026 (38 min)", chips "Scripture: Matthew 6:25–34", "Formation", "Sabbath", a description paragraph, then a green pill "Download Audio" and circular icon buttons for add-to-playlist and share. An anchor-verse card "Today's Focus Passage" with Matthew 6:25 italic text and the reference. Below it, "Weekly Scripture Anchor" card.
```

---

## 18. Registrations

```
Design the MY REGISTRATIONS screen. Top bar: back arrow, search and filter icons. Heading "My Registrations", subtitle "Events, retreats & formation classes". A segmented control "Upcoming 3" (selected, green) / "Past 4". Card 1: green chip "✓ Confirmed", "Pass #AG-8492", rust label "Sanctuary Formation • Weekend Retreat", title "Spring Contemplative Silent Retreat 2026", rows with icons: "Fri, Nov 14 – Sun, Nov 16, 2026 • 4:00 PM Check-in", "St. Francis Center, Grove Valley • Room 14B (North Courtyard)", "1 Adult (Full Lodging & Meals Included)"; green pill "View Ticket / QR Code" and text links "Manage Details" and "Cancel Registration". Card 2: amber chip "⌛ Waitlisted (#3)", "Position 3 of 12", "Fellowship Guild • Hands-on Workshop", "Artisan Bread & Communion Baking Workshop", date and place rows, and a sand panel with a bell icon "We'll notify you automatically if a spot opens up by Oct 26." plus "Update Preferences". Card 3: rust chip "Pending Payment", "Expires in 2 days", "Spiritual Direction • Study Guidebook", "Foundations of Lectio Divina: 6-Week Class", a sand panel "Balance Due: $35.00 Material & Book Fee", a rust pill "🔒 Complete Payment" and "Cancel Registration". End with an invite card "Looking for something new?" and a pill "Browse Events Directory". Bottom nav with Events active.
```

---

## 19. My ticket

```
Design the MY EVENT PASS screen. Top bar: back arrow, small label "ANAGENNISI SANCTUARY", title "My Event Pass", share icon. A rust-tint chip "● Confirmed Registration • Pass #AG-8492". A ticket-style white card with a green top bar and perforation notches: label "SANCTUARY FORMATION • WEEKEND RETREAT" and "Nov 2026" at the right, title "Spring Contemplative Silent Retreat 2026", rows "Nov 14–16, 2026 — Check-in at 4:00 PM Friday" and "St. Francis Center, Grove Valley — Room 14B, North Courtyard Cloister", a dashed divider, a large QR code inside a rounded frame with green corner brackets, "Show this code at entrance or welcome desk", "Pass ID: AG-8492-2026", then a 2x2 info grid: Attendee "Eleni Vasiliou", Room & Lodging "Room 14B", Pass Type "Adult Full Pass (Lodging & Meals)", Order "#AN-8842". Bottom buttons: green "Add to Wallet" and sand "Save PDF". A final rust-tint note card.
```

---

## 20. Event payment

```
Design the EVENT PAYMENT screen. Top bar: back arrow, title "Event Payment" with "● Step 2 of 2 • Secure Payment" in green, a lock icon. An order card: rust chip "Sanctuary Formation • Weekend Retreat" and "Order #AN-8842", title "Spring Contemplative Silent Retreat 2026", date and venue rows with icons, line items "1x Adult Registration — Full Lodging & Organic Farm Meals $180.00", "Retreat Journal & Guidebook — Included" (green chip), "Processing & Ministry Fees $0.00", then "Total Due Today $180.00" in large type and "All-inclusive registration". An anchor verse (Mark 6:31 "Come with me by yourselves to a quiet place and get some rest.", Anagennisi Hospitality Guarantee). "Select Payment Method" with "Encrypted & Direct". Radio cards: "Credit or Debit Card • Instant — Visa, Mastercard, Amex" (selected, green border and check), "PIX / Instant Transfer — Direct instant transfer with receipt upload", "Pay at Welcome Desk — Cash or check at desk before Nov 10". "Card Details" with a "PCI-DSS Compliant" label and fields: Cardholder Name, Card Number, Expiry, CVV, then a full-width green pill "Confirm Payment" and a security note.
```

---

## 21. Congregations

```
Design the CAMPUSES & CONGREGATIONS screen. Top bar: back arrow, "Anagennisi", bell and avatar. Small green label "PARISH COMMUNITIES" with an icon, heading "Campuses & Congregations", subtitle "Choose your primary fellowship home to personalize your schedule, gatherings, and events." A sand info card with a leaf icon: "Connected across neighborhoods — setting your primary campus customizes your Weekly Schedule and Events feed automatically." Campus cards: (1) selected card with a 2px green border: photo of a timber sanctuary with chip "Central Campus", title "Main Sanctuary Campus", address row "1040 Grove Valley Way, Central District", sand panel "SERVICE RHYTHMS — Sundays: 8:30 AM (Liturgical) • 10:30 AM (Contemporary); Wednesdays: 6:30 PM (Midweek Vespers & Table)", "Pastors: Julian Vance & Sarah Lin", "Directions ›", and a solid green pill "✓ Current Congregation"; (2) another campus card with a bright interior photo "The Grove" and a "Set as My Congregation" button.
```

---

## 22. Notifications

```
Design the NOTIFICATIONS screen. Top bar: back arrow, "Notifications" in green with a green chip "3 new", "Sanctuary Pulse & Community" below, a filter icon, and "Mark all as read" at right. Filter chips: "All" (selected), "Unread •", "Prayer", "Events", "Teaching". Section "New 3" with "Past 24 hours". Cards with a left green or rust accent bar and a tinted icon circle: (1) Prayer Wall, 12m ago: "Sarah and 4 others prayed for your request:" with the italic quote "Peace in transition and career guidance" and a link "View on Prayer Wall →", unread dot; (2) rust accent, "Upcoming Retreat", 1h ago: "Reminder: Spring Silent Retreat check-in begins tomorrow at 4:00 PM at St. Francis Center." with a sand pill "View Pass & Details"; (3) "New Homily Audio", 3h ago: "New homily posted: "The Table of Hospitality" by Pastor Julian Vance is now available." with a mini audio pill "The Unhurried Way • 38 min" and a green play button. Section "Earlier this week" with "Read": cards "Small Group • Yesterday — Contemplative Fellowship meets tonight at 7:00 PM in the Hearth Room. 8 members attending. View group room location →" and "Stewardship & Giving • Nov 9 — Tax receipt generated for your recurring tithe ($150.00)".
```

---

## 23. Notification settings

```
Design the NOTIFICATION PREFERENCES screen. Top bar: back arrow, small label "PREFERENCES", title "Notifications", and a green pill "Done". Intro "Manage how the sanctuary community reaches you with prayer alerts, liturgies, and gathering updates." A sand card with a leaf icon: "Quiet Rhythms — We believe in contemplative peace. We only send notifications for meaningful gatherings, prayer moments, and stewardship updates — never noise or clutter." Label "GLOBAL MASTER CONTROLS" with "All Active". Toggle rows (green switches): "Push Notifications — Allow instant alerts on this device", "Weekly Liturgy Digest — Friday reflections & Sunday sermon guide", "Quiet Hours — Pause alerts during Sunday liturgy & 9:00 PM – 7:00 AM". Label "SANCTUARY RHYTHM CATEGORIES" with "Customized". Category cards each with a tinted icon and a toggle: "Prayer Wall Activity — When someone prays for your request or leaves an encouraging word" with a radio pair "Immediate alerts" / "Daily summary"; "Event & Gathering Reminders — Upcoming registered retreats, workshops, and weekly communion services" with "24h and 2h before gathering — Adjust".
```

---

## 24. Profile

```
Design the PROFILE screen ("Sanctuary"). Top bar: "Anagennisi • Sanctuary" in green, an edit pencil and a bell with dot. A large white card with a big round avatar (green ring and a small verified badge), "Stella Vance", email "stella.vance@anagennisi.org", a pill "● Main Sanctuary Campus • Member since 2021" and an italic quote "Walking in grace alongside the East District fellowship circle." Label "SANCTUARY WALK & RECORDS": rows as white cards with a tinted icon circle, title, subtitle and chevron: "Notes — Personal sermon notes, scriptures & reflections", "Registrations" with a rust chip "2 Active" — "2 upcoming events & gathering RSVPs", "Annual Giving…". Label "ACCOUNT & COMMUNITY": "Personal Information — Contact details, address & family members", "My Congregation — Main Sanctuary Campus • East District Circle", "Settings — Notification, privacy, appearance & audio". "Log Out" as a low-emphasis text action at the very bottom. Bottom nav with Profile active.
```

---

## 25. Event check-in scanner

```
Design the EVENT CHECK-IN SCANNER (volunteer utility screen). Full-screen camera view of a stone entrance, dimmed. Top: a round close button, a green pill "● 142 / 180 Checked In" and a flashlight button. A second pill "Spring Silent Retreat 2026 • Gate A  Entrance Desk". A small dark label "Point camera at attendee pass or QR code". A centered scan frame with green rounded corner brackets and a faint scanning line. Bottom row of translucent buttons: "Flip", "Manual Search", filter icon. A white success sheet rising from the bottom: green check "Checked In" and "Just now (4:12 PM)", a rust text button "Undo", an attendee row with photo "Eleni Vasiliou", "#AG-8492", "Adult Full Pass • Room 14B • Paid ($180)", tag chips "Vegetarian" and "Ground Floor", a full-width green pill "Next Attendee (Auto 2s)" and a small badge-print icon button. Below the sheet a dark bar: "REMAINING 38 Left", "Recent (3)" and a pill "Switch Event".
```

---

**Cobertura:** as 25 telas do zip (Login, Sign Up, Home, Events, Give, Prayer, Community, Testimonials, Groups, Group Chat, Schedule, Bible, Reading Plans, Devotional e Journey, Sermons, Player, Registrations, Ticket, Payment, Congregations, Notifications, Settings, Profile, Scanner). Depois de gerar, exporte para `design/telas/` e compare com as antigas.
