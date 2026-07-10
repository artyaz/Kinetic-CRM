# Clean-Room Implementation Policy

Kinetic-CRM is a **clean-room reimplementation**. We study other CRMs (Twenty, HubSpot, Salesforce, Pipedrive, Attio, etc.) for feature inspiration only. We never copy their source code, database schema, design tokens, illustrations, or copy text.

## What we CAN do

- ✅ Read public documentation, blog posts, and talks about CRM features
- ✅ Study screenshots and observe visible feature behavior
- ✅ Re-implement the same feature with our own code, schema, and design
- ✅ Use industry-standard patterns (kanban boards, activity timelines, command palettes) — these are not protectable
- ✅ Use open-source dependencies with permissive licenses (MIT, Apache 2.0, BSD, ISC, OFL)
- ✅ Compare ourselves to other CRMs in marketing under nominative fair use

## What we CANNOT do

- ❌ Copy source code from any CRM (Twenty is AGPL-3.0 — copying would force us to release all of Kinetic-CRM under AGPL)
- ❌ Copy database schema DDL (specific schema designs are copyrightable expression)
- ❌ Copy design tokens, color palettes, or distinctive visual styles verbatim
- ❌ Copy illustrations, icons, logos, or other copyrighted assets
- ❌ Use competitor names ("Twenty", "Salesforce", "HubSpot") as our own brand
- ❌ Paste competitor source code into AI tools for "rewriting" — this taints the output as a derivative work
- ❌ Use GPL/AGPL/LGPL/SSPL/BUSL/ELv2-licensed dependencies

## Dependency license allowlist

| License                | Allowed? | Notes                                                       |
| ---------------------- | -------- | ----------------------------------------------------------- |
| MIT                    | ✅       | Most permissive, no copyleft                                |
| Apache 2.0             | ✅       | Permissive + explicit patent grant                          |
| BSD (2/3)              | ✅       | Permissive                                                  |
| ISC                    | ✅       | Permissive (functionally MIT)                               |
| OFL-1.1                | ✅       | For fonts only                                              |
| MPL-2.0                | ✅       | File-level copyleft — OK if we don't modify                 |
| Unlicense / 0BSD       | ✅       | Public domain                                               |
| LGPL                   | ⚠️       | Avoid — dynamic linking OK but complex                      |
| GPL                    | ❌       | Copyleft — would force Kinetic-CRM to be GPL                |
| AGPL                   | ❌       | Network copyleft — would force us to open-source everything |
| SSPL                   | ❌       | Server-side public license — too restrictive                |
| BUSL                   | ❌       | Business source license — not OSS                           |
| ELv2                   | ❌       | Elastic License 2.0 — not OSS                               |
| Commons Clause         | ❌       | Non-OSS                                                     |
| PolyForm Noncommercial | ❌       | Non-commercial only                                         |

Before adding a dependency, verify its license in `package.json`. The `npm ls --license` command (or `license-checker`) audits the full tree.

## Pre-PR checklist

Before opening any PR, verify:

- [ ] **Authorship:** Did I write this code myself? (yes)
- [ ] **No proprietary CRM source:** Did I copy from any proprietary CRM? (no)
- [ ] **No Twenty source:** Did I copy from Twenty's source code? (no)
- [ ] **No AI-rewritten competitor code:** Did I paste competitor source into an AI tool and "rewrite" it? (no)
- [ ] **Dependencies:** Are all new dependencies on the allowlist above? (yes)
- [ ] **Assets:** Are all icons (Lucide/Phosphor/Tabler — MIT), fonts (Inter/Sora/JetBrains Mono — OFL), and illustrations either original or properly licensed? (yes)
- [ ] **Trademarks:** Am I using competitor names only in nominative fair use (e.g. "migrate from HubSpot")? (yes)
- [ ] **Schema:** Did I design this schema myself, not copy from any CRM? (yes)

## License

Kinetic-CRM is licensed under **Apache-2.0** — permissive, enterprise-friendly, with an explicit patent grant. This leaves future dual-licensing open and avoids copyleft contamination.
