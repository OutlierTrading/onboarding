# Membership maintenance

Relaunch source prepared: November 25, 2026. Effective on release, not during staging.

The canonical public membership comparison is https://www.outliertrading.io/pro.
Earlier plans/specifications under docs/superpowers describe historical designs;
their /tier-comparison URLs and conflicting benefits are superseded by this reference.

## Approved membership facts

- Active presentation: Free, flagship Outlier Pro (24436187, $89/month standard), and Coaching (25824765).
- Ask Erik Q&A and one interactive workshop each month are included in Pro and Coaching.
- Membership pillars: Market Intelligence, Applied Research, Trader Development and Community.
- OTAP is a weekly brief about simulated portfolios. Its results are hypothetical, not alerts or guaranteed performance.
- Coaching: one private 60-minute call monthly, roadmap, collaboration folder, direct email.
- Legacy IDs remain recognized for sync and historical support, not for public enrollment.
- Do not advertise discounts, annual incentives or individual billing arrangements on Wix.
- Free onboarding remains available. Paid members verify in Discord and connect the
  same Discord account through Patreon; free members only need server verification.

## Updating membership

Patreon controls billing and membership access. Wix owns public membership copy and
the displayed Pro standard rate. A recent, matching USD Patreon snapshot is required
for direct checkout; it cannot override public copy or price. No Coaching dollar
amount is advertised on Wix. A description-change review flag does not update onboarding.
The public Battle Rhythm calendar carries dates; member Patreon posts carry Zoom links.

For any membership change, review both repositories together:

1. Wix: src/public/tierComparisonConfig.js and src/public/pageDefinitions/tierComparison.js.
2. Onboarding: index.html table, tier details, FAQ, and access instructions.
3. Update membership-facts.json identically in both repositories and this reference.
4. Run node --test tests/membership-contract.test.cjs in each repository. Set
   MEMBERSHIP_PEER_ROOT to the other checkout to compare the two manifests.
5. Run the Wix validation suite. Check rendered desktop/mobile pages before publishing.
6. Review Patreon/Discord links and record the actual review date in onboarding README.

Keep marketing copy, onboarding detail, fonts, colors, and layout independent.
Do not replace billing-management or gated-resource links with the public comparison URL.
Do not bulk-rewrite historical plans or intentionally invalid URL test cases.
After publishing, verify the old /tier-comparison path redirects to /pro in Wix.
