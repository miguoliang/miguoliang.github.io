---
title: Multi-tenant securities-backed lending (SBL 5.5) and the configuration-center rebuild
summary: "The brief on day one was clear: get SBL 5.5's architecture back under control, and get a handle on the operational mess of per-customer configuration."
order: 1
---

# Multi-tenant securities-backed lending (SBL 5.5) and the configuration-center rebuild

This is [A software engineering worldview: from chaos to delivery](/en/principles/software-worldview) landed, all the way through, in a multi-tenant financial business. The brief on day one was clear: get SBL 5.5's architecture back under control, and get a handle on the operational mess that came with each customer wanting a different configuration.

## Where the old system was stuck

It was not that one module had been written badly. The modules were not split cleanly, and the coupling was heavy. There were almost no technical rules, and the code quality was poor. Standardization was low, so each customer needed at least one independent version, and the branches piled up past the point of being maintainable. Configuration parameters were huge in number and tangled together, with no real plan or logic. Configuring once was already hard, and it was still growing. Permission design was too simple to meet what financial customers needed for fine-grained control.

Filling variables into external documents (PDFs, for example) still meant a person going through the file with a PDF tool, marking one point at a time. A small change on the customer side meant marking the points again. Variable-length forms were especially painful. If applicants grew from 5 to 10, it often meant weeks of rework. On the front end, forms and tables were heavily hardcoded, expensive to maintain, and hard to keep up with each customer's different display needs.

These things stacked. Patching the old structure would only make it harder to move later.

## Rebuilding from the trunk

So I did not go around filling holes. I set the rules first, set the boundaries, governed each part on its own, and kept entropy inside the module. Different modules gain entropy at different speeds anyway; you cannot force the same split on all of them.

The first step was to stand up the trunk. I gathered the core business flow that every customer shared into one stable line: application → application approval → drawdown → repayment, with risk control running through the middle. Once the trunk was steady, customer differences had somewhere to hang. They did not grow into the trunk itself.

Then I drew the front-end / back-end boundary clearly: the front end owns interaction, the back end owns the data. Before, if the front end said an approval had passed, the back end just let it through. After the change, the front end only sends an intent. The back end has to complete the business checks and the risk checks itself. The front end can change the display for a customer as much as it wants. It cannot take the business judgment with it.

For high-frequency business differences, I chose to turn them into data with a rules engine, instead of writing them into the code. The point was specific: get rid of hardcoding and "one customer, one branch," so that every new requirement did not mean changing code, introducing bugs, and running another round of regression. The team disagreed at the selection. The other side thought a rules engine should be able to do anything — even call into the JVM, or call methods on objects passed in. I turned that down. It had no sense of a boundary. I stuck to a pure data contract: the engine only takes context parameters, only returns data, and never directly controls program flow or produces side effects.

Permissions I split into two orthogonal dimensions. Permission answers what you can do — function or operation rights. Access answers what you can see — the visible range of the data. The fine-grained control financial customers wanted had been those two things mashed together.

On documents, I redesigned the template-generation rules, defined an engine spec, and used FreeMarker to maintain templates dynamically, instead of marking PDF points by hand. Variable-count forms and a quick change of layout became things the template could do, not weeks of manual rework.

The front end moved to a dual-schema drive: JSON Schema for data structure and constraints, UI Schema for interaction and presentation, in place of the old hardcoding. Forms and tables across the product therefore looked the same underneath. Changing those two schemas was enough to control how the front end behaved. Development and maintenance got cheaper, and the flexibility was still there.

The domain model got a merge and a decoupling. `term` and `document`, which had been split apart, became one `document`. At the same time I unhooked `document` from the actual content `template`, and kept only the association. That way a `template` can be reused across components — `email` and `document` sharing one `template`, for example. Change it once and it takes effect everywhere, instead of being missed in a copy of the config.

Internationalization did not reverse-engineer `key`s from display text. I defined a `key` as a coordinate of a place on the screen, or a place in the meaning — one place, one unique coordinate, for example a field title on a form named `frmXxx_yyy_title`. Copy can change without spawning new keys, and the key space stays under control.

Configuration used a three-layer override in place of the old tangle of flat parameters:

1. **The standard data pack**: when a new customer comes on for testing, generate data from the standard pack and get the whole flow running first.
2. **Tenant / customer-level config**: override in the customer's global terms, isolated from everyone else. If the standard label is "loan amount" and a customer wants "borrowing amount," you change it once and it takes effect for that customer everywhere.
3. **Scene-level config**: pin an override to one page, one table, one special case — on this page, in this table, call it "amount." The whole thing stays in order. It does not turn into a stew.

## After the configuration center went out

The configuration center has been delivered in full. It owns configuration for every customer environment. Changes move strictly QA (automated smoke) → PreUAT (manual smoke) → UAT (customer acceptance) → production (manual review and release). No skipping a step.

The three override layers are fully computed on the configuration side. What gets pushed to runtime is a final result you can use as-is. There is no performance cost of merging layers in production. Historical config packs are kept in full. If production misbehaves, you can resend an old pack and roll back, and cut the time to recover as far as it will go.

On the old-customer side, historical data and config structure differ so much that migration is still hard. But the new system had the core config mapping in place from early design, so a migration program can process it in batch later.
