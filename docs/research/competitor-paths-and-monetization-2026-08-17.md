---
type: research
status: current
area: commercial-comparables
canonical: false
last-reviewed: 2026-08-17
---

# Competitor paths and monetization — 17 August 2026

## Question and method

This is the separate comparable study behind the commercial recommendation for Ties Break. It
asks two things of each product: how it reached the market, and what actually pays for it. Store
pages, developer sites, repositories and first-party announcements are preferred. Review counts
are distribution signals, not unit-sales figures; no revenue is inferred from reviews unless a
source explicitly reports revenue.

The relevant market is wider than “tennis manager”. Ties Break sits at the intersection of:

1. lightweight single-player sports management;
2. tennis career/academy simulations;
3. parent/child raising simulations.

No one comparison proves the market. The business case is the overlap of those three lanes.

## Executive comparison

| Product | Path | Current monetization | What it teaches Ties Break |
| --- | --- | --- | --- |
| Basketball GM / ZenGM | Hobby release in 2008 → browser rewrite in 2013 → community growth → full-time developer in 2021 → four-sport portfolio | Free play, banner ads, optional Gold subscription removing ads | Strong architecture and trust reference; weak short-term revenue template because it took years and portfolio scale |
| Tennis Rising Star | Mobile launch in 2025 → rapid live feature, language, ladder and shop cadence | Rewarded/display ads, $1.99–99.99 IAP, $14.99 “ad free” item | Validates the fantasy and free acquisition, but player complaints show how energy/pay-to-progress can poison an “honest math” brand |
| Tennis Manager Mobile / PC | F2P mobile audience → 2M+ downloads → PC Early Access → annual premium PC editions | Mobile ads + tokens/packs; premium annual PC release | A studio can use mobile reach to build a premium franchise, but this implies live ops, multiplayer services and a larger cost base |
| Tennis Elbow Manager 2 | Website early build and free demo → paid unlock → Steam Early Access → long-tail 1.0 | $29.95/$29.99 one-time purchase, free demo, free updates | Closest proof that demo → permanent unlock works for a deep tennis sim |
| Football Coach: College Dynasty | Solo premium game → Steam Early Access in 2022 → 1.0 in 2025 | $19.99 one-time premium | Best adjacent proof for a fictional, text-heavy, license-free sports sim with no F2P economy |
| Retro Bowl | Accessible mobile launch in 2020 → free web/mobile reach → Switch and Apple Arcade → licensed NFL edition | $0.99 permanent “Unlimited” unlock plus optional credit packs; platform/licensing deals | Accessibility and a low-friction sample can create scale, but its playable arcade loop and huge US-football audience make it an upside comp, not a base case |
| Chinese Parents / Volcano Princess | Premium parent/raising sims with replayable endings | One-time premium, later platform expansion | The parent/daughter premise can reach far beyond sports-manager buyers if the relationship and endings are emotionally complete |

## 1. Basketball GM: what “free and open” really means

### The path

The official ZenGM timeline records version 0.1 in 2008, work on the browser rewrite in 2012, the
web launch and first meaningful Reddit-driven growth in 2013, a 10× simulation-performance rewrite
in 2017, Football GM in 2019, real and historical rosters in 2020, and the founder leaving his day
job in 2021. Hockey and baseball then reused the shared codebase. The site still describes all four
games as made by one person. Sources: [ZenGM history](https://zengm.com/about/) and
[ZenGM contact](https://zengm.com/contact/).

This matters commercially: “free browser game supports a full-time developer” was not the starting
model. It was the result of roughly thirteen years of product accumulation, community growth and,
eventually, a multi-game portfolio.

### The business model

Basketball GM is free to play without an account and has no gameplay purchases. Banner advertising
is sold through Freestar. Basketball GM Gold launched in 2015 at $5/month: it removed ads but added
no competitive advantage or game feature. An account currently exists mainly for cloud-stored
achievements and Gold, not league synchronization. Sources:
[Gold launch](https://zengm.com/blog/2015/03/introducing-basketball-gm-gold-no-its-not-evil/),
[advertising contact](https://zengm.com/contact/), and
[account behavior](https://baseball.zengm.com/account/login_or_register).

The economic engine is therefore:

- a very large free funnel;
- long sessions that create ad inventory;
- a small patron-like ad-free subscription conversion;
- one codebase amortized over several sports.

It is not a donation-funded open-source project.

### Source availability and architecture

The code is public, but the project explicitly says it is **not open source**. Its custom license
allows reading, modification and private local use while prohibiting public hosting, installers and
competing distribution. That is source-available, close in commercial intent to Ties Break under
PolyForm Shield. Sources: [ZenGM repository](https://github.com/zengm-games/zengm) and
[ZenGM license](https://github.com/zengm-games/zengm/blob/master/LICENSE.md).

Technically, ZenGM is unusually relevant. The repository describes a client-side single-page app,
IndexedDB persistence, and a Shared Worker/Web Worker owning the simulation while tabs run UI code.
Accounts and payments sit at the edge; league simulation remains local. This is direct evidence that
a mature free/ad-supported sports sim does not need a server-authoritative gameplay rewrite.

### Verdict for Ties Break

Copy the product principles and architectural boundary, not the early business model. Basketball GM
works because free distribution, ad inventory, a loyal community and four products accumulated over
many years. Ties Break needs revenue sooner and has a finite authored career, so premium unlock is a
better primary model. A future supporter subscription could exist only after there is a community
and a continuing content promise.

## 2. Tennis Rising Star: the anti-comparable

Google Play currently lists 100K+ downloads, ads and in-app purchases. The US App Store lists IAP
from $1.99 to $99.99 and a $14.99 “AD FREE” purchase. Version history shows a live cadence of world
rankings, mail, equipment customization, ladder tournaments, shops, accessories and energy features
after launch. Sources: [Google Play](https://play.google.com/store/apps/details?id=com.tennis.rising.star.sport)
and [US App Store](https://apps.apple.com/us/app/tennis-rising-star/id6754313770).

The monetization loop is conventional mobile F2P:

- free acquisition;
- condition/energy and reward pacing;
- rewarded ads to accelerate or continue;
- consumable currency and item packs;
- live ladders and shops creating repeat purchase occasions.

Store reviews repeatedly report that condition recovery, waiting and ad prompts feel like the game
is withholding play, and some players interpret later losses as payment pressure. Reviews do not
prove the match algorithm is manipulated, but they do prove a brand problem: players cannot tell
honest difficulty from monetized friction.

That makes Tennis Rising Star useful as positioning evidence for Ties Break. The fantasy has demand;
the dissatisfaction names a credible differentiation: no energy, no timers, no paid strength and no
commercial influence on match outcomes.

## 3. Tennis Manager: a mobile-to-PC franchise

Rebound says Tennis Manager 2021 reached 2M+ Android/iOS downloads and launched in Steam Early
Access, the first PC edition of the series. The current mobile product is free, includes online
manager competition, advertising, energy-like action pacing and token/promo packs from $0.99 to
$99.99. Sources: [Rebound studio timeline](https://www.reboundcg.com/the-studio),
[Tennis Manager Mobile](https://apps.apple.com/us/app/tennis-manager-mobile/id1296747770), and
[official token help](https://rebound-cg.helpshift.com/hc/en/3-tennis-manager-mobile/faq/65-how-can-i-buy-tokens/?l=en&p=all&s=token-purchase).

The PC line is an annual premium franchise. Tennis Manager 25 released on 15 May 2025; its Steam
page currently shows a premium purchase and 76 reviews with a Mixed rating. It sells an academy,
5,000-player world, 2,000 tournaments and a 3D match engine. Source:
[Tennis Manager 25 on Steam](https://store.steampowered.com/app/3549220/Tennis_Manager_25/).

Commercially, this is a reach-to-premium ladder: free mobile builds the brand and recurring payer
base; PC sells a deeper annual product. The cost is significant. Online competition, virtual
currency, seasonal content, support and a 3D presentation imply live operations and server services.
That is a different company shape from a solo offline premium game.

## 4. Tennis Elbow Manager 2: the closest pricing proof

Mana Games released an early website version in 2018, a beta after eight months, Steam Early Access
in June 2019, and the official Steam release in June 2021 after two years of feedback. The developer
continued fixes and cross-pollinated improvements from Tennis Elbow 4. Sources:
[Mana Games release history](https://www.managames.com/newsletter_en.html) and
[Steam release announcement](https://store.steampowered.com/news/posts/?appids=760630&enddate=1638006948&feed=steam_community_announcements).

Its direct channel still offers a free demo and a $29.95 permanent full-version key, including a
Steam key, free updates and support. Steam lists the game at $29.99 and shows 202 reviews, 91%
positive at the research date. Sources: [direct order page](https://www.managames.com/tennismanager/order_en.html)
and [Steam page](https://store.steampowered.com/app/760630/Tennis_Elbow_Manager_2/).

This is the most relevant proof for the proposed Ties Break model. A tennis management audience will
accept a substantial one-time price when the demo is generous, the simulation is deep and the full
version is permanent. It also shows the long-tail nature of the niche: good sentiment does not imply
mass-market volume.

## 5. Football Coach: College Dynasty: the premium upside comp

The game entered Steam Early Access in December 2022 and released 1.0 on 16 January 2025. Its Steam
page lists $19.99, 1,462 reviews and 95% positive, with deep recruiting, tactics, histories and
customization but fictional content. The developer described himself as solo during Early Access.
Sources: [Steam page](https://store.steampowered.com/app/2151290) and
[developer AMA](https://www.reddit.com/r/NCAAFBseries/comments/1524niv).

It is the strongest adjacent precedent for Ties Break because the economics are clean: a deep,
license-free, predominantly text/interface sports sim sold once at an indie-premium price. Its much
larger US college-football audience prevents using its volume as the base forecast, but it validates
the product and price class.

## 6. Retro Bowl: distribution before depth

Retro Bowl is free on mobile, has a $0.99 permanent Unlimited purchase and optional coaching-credit
packs, and reports no data collection in its iOS privacy label. The US App Store shows more than
900K ratings. New Star Games describes the title as a number-one US App Store success and has since
expanded the format to Switch, Apple Arcade and an NFL-licensed edition. Sources:
[App Store](https://apps.apple.com/us/app/retro-bowl/id1478902583) and
[New Star Games](https://www.newstargames.com/).

The lesson is not “price the full Ties Break career at $0.99”. Retro Bowl has a playable arcade
football loop, broad casual appeal and optional repeat currency sales. The transferable lesson is
to make the first session immediate, readable and shareable, and then let platform expansion follow
proven demand.

## 7. Parent/raising sims: the audience-expansion proof

Chinese Parents is a $9.99 premium life sim with more than 22K Steam-purchaser reviews across all
languages, generational replay and more than 100 endings. Volcano Princess is a $10.99 premium
father/daughter raising sim with thousands of English reviews, very high sentiment, multiple endings
and later mobile/console expansion. Sources: [Chinese Parents on Steam](https://store.steampowered.com/app/736190/Chinese_Parents/)
and [Volcano Princess on Steam](https://store.steampowered.com/app/1669980/Volcano_Princess/).

These are not sports-manager comps and their China/anime audiences are not automatically available
to Ties Break. They establish something the tennis-only comparisons cannot: “raise a child and live
with the outcome” is itself a premium fantasy. The systematic relationship layer, prologue and
epilogue are therefore commercial features, not decorative narrative.

## Synthesis for Ties Break

1. **Primary model:** permanent premium unlock. It matches Tennis Elbow Manager 2 and Football
   Coach, and it protects the honest-math promise.
2. **Free sample:** prologue plus a complete first season, with the same save continuing after
   purchase. This combines the direct demo proof with Retro Bowl’s low-friction discovery.
3. **Channel pricing:** test $12.99–14.99 for web/mobile unlock; position the polished Steam 1.0 at
   $17.99–19.99. A lower mobile price is a channel choice, not a cheaper or weaker simulation.
4. **Avoid:** energy, timers, consumable boosts, paid recovery, paid talent or anything that can be
   blamed for a match result.
5. **Secondary revenue after proof:** soundtrack/supporter pack and substantial new career content
   such as a men’s tour or historical era. Do not promise DLC before the base career converts.
6. **Basketball GM option:** free + ads + supporter subscription remains a possible long-run path,
   but only if free reach and repeat sessions become large enough to support it. It is not the
   launch underwriting case.

