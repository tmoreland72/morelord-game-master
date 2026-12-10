# Morelord Game Master 0.6.2

## What Changed

### Fixed

- Include the required Situation editor template in the release package, fixing the missing-template error when opening New Situation or Edit.
- Check all runtime Handlebars template references against required release paths to prevent omitted templates in future packages.
- Retain the immediate Situation list refresh fix from 0.6.1 and preserve existing saved Situations and reward history.

## Compatibility

- Retain the previously verified Foundry build 14.371, supported Foundry/D&D5e bounds, and required dependencies. This is a packaging correction; runtime behavior is unchanged from 0.6.1.

## Verification

- The missing-template regression fails against the previous packaging configuration and passes with templates required.
- Inspect the published archive for templates/situations.hbs before completing this release. The previously waived post-fix live Situation save/edit/delete check remains outstanding.
