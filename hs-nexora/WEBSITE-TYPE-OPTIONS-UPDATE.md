# Website / Experience Type options

Removed E-commerce and Blog / Editorial from the existing customer order form dropdown. Remaining choices: Business Website, Portfolio, Landing Page, Personal Website, Other. The initial Choose an option placeholder remains blank.

Only the shared dropdown list was changed in runtime source. No server, Supabase, database records, other options, portfolio content or styling changed. The separate Editorial Layout design preference is not a website type and remains intact.

Verified: Node 22 production build; 65 Node tests; 20 existing order browser tests plus one new exact dropdown regression; rebuilt standalone HTML dropdown tested from disk. Existing single project ZIP refreshed, with no duplicate ZIP created to preserve storage headroom.

## Visibility correction

The complete three-field website details block is now also visible before a service is selected, matching the owner's expected blank-form screenshot. No service or dropdown answer is preselected and progress remains 0/7. It remains visible for Website Development and UI/UX Design and switches to the relevant questions for non-website services. Only E-commerce and Blog / Editorial are excluded from website types. No layout, CSS, Supabase or backend changes.

Verified production build, 65 Node tests and 26 order/blank-form browser tests, plus the blank-form block in the rebuilt standalone HTML.
