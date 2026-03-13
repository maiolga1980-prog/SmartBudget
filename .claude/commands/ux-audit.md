Perform a detailed UX audit of the specified SmartBudget page or component.

## How to run this audit

1. Read the specified file(s) from `client/src/pages/` or `client/src/components/`
2. Examine the component structure, data flow, and rendered UI logic
3. Evaluate against the criteria below
4. Produce a prioritized list of UX issues with specific fixes

## Page or component to audit
$ARGUMENTS

If no specific page is given, audit the Dashboard (`client/src/pages/dashboard.tsx`) as the highest-traffic page.

## Audit Criteria

### Conversion & Business Impact
- [ ] Does the page have a clear primary action?
- [ ] Are free-tier limits communicated before the user hits them (not after)?
- [ ] Is the upgrade CTA visible and compelling, or buried?
- [ ] Does an empty state guide the user to take their first valuable action?
- [ ] Are premium features discoverable but clearly gated (not hidden)?

### Usability
- [ ] Is the information hierarchy clear? (Most important info has visual priority)
- [ ] Are all interactive elements obviously clickable?
- [ ] Is feedback immediate for every user action? (Loading states, success, errors)
- [ ] Are error messages specific and actionable (not just "Something went wrong")?
- [ ] Are forms validated inline (not on submit with a page-level error)?
- [ ] Is the page scannable? (Headers, visual grouping, not walls of text)

### Mobile Experience
- [ ] Does the layout work at 375px width without horizontal scroll?
- [ ] Are tap targets at least 44×44px?
- [ ] Does the bottom tab bar overlap content?
- [ ] Are modals/dialogs scrollable if content is long?

### Accessibility
- [ ] All images have meaningful alt text (or `alt=""` if decorative)
- [ ] All form inputs have associated labels
- [ ] Focus order is logical when tabbing through the page
- [ ] Color is not the only indicator of status (colorblind users)
- [ ] Modals trap focus when open

### Performance Perception
- [ ] Are loading states present for async data? (Skeleton screens preferred over spinners)
- [ ] Is the page usable immediately, or does it wait for all data before rendering?
- [ ] Are optimistic updates used for quick interactions (toggle, delete)?

### Internationalization
- [ ] Does the layout hold up with longer Hebrew/Russian text?
- [ ] Does RTL layout (Hebrew) work correctly — no broken alignment?
- [ ] Are dates and numbers formatted correctly per locale?

## Output Format

```
## UX Audit: [Page Name]

### Critical Issues (fix immediately)
**[Issue title]**
- Location: [component:lineNumber or section description]
- Problem: ...
- User impact: ...
- Fix: [specific code change or design recommendation]

### High Priority Issues
[same format]

### Medium Priority Issues
[same format]

### Quick Wins (low effort, good impact)
[same format]

### What's Working Well
[acknowledge good patterns to preserve]

### Priority Matrix
| Issue | Impact | Effort | Priority |
|-------|--------|--------|----------|
```
